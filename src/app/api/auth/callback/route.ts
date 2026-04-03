import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { SERVER_OAUTH_CONFIG, getTokenEndpoint } from '@/lib/config/server';
import { TokenRequestParams, OAuthTokenResponse } from '@/types/oauth';
import { validateIdToken, IdTokenValidationError } from '@/lib/auth/id-token';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const error = searchParams.get('error');
    const errorDescription = searchParams.get('error_description');

    // エラーハンドリング
    if (error) {
      return NextResponse.redirect(
        new URL(
          `/auth/success?error=${encodeURIComponent(error)}&error_description=${encodeURIComponent(errorDescription || '')}`,
          request.url
        )
      );
    }

    // パラメータ検証
    if (!code || !state) {
      return NextResponse.redirect(
        new URL(
          '/auth/success?error=invalid_request&error_description=Missing code or state parameter',
          request.url
        )
      );
    }

    // state検証（CSRF対策）
    const cookieStore = await cookies();
    const storedState = cookieStore.get('oauth_state')?.value;
    const storedNonce = cookieStore.get('oauth_nonce')?.value;
    const storedCodeVerifier = cookieStore.get('oauth_code_verifier')?.value;

    if (!storedState || storedState !== state) {
      return NextResponse.redirect(
        new URL(
          '/auth/success?error=invalid_state&error_description=State parameter validation failed (CSRF attack possible)',
          request.url
        )
      );
    }

    if (!storedNonce) {
      return NextResponse.redirect(
        new URL(
          '/auth/success?error=invalid_nonce&error_description=Nonce not found in cookies',
          request.url
        )
      );
    }

    // PKCE: code_verifierの存在確認
    if (!storedCodeVerifier) {
      return NextResponse.redirect(
        new URL(
          '/auth/success?error=invalid_pkce&error_description=PKCE code_verifier not found in cookies',
          request.url
        )
      );
    }

    // トークン交換
    const params: TokenRequestParams = {
      grant_type: 'authorization_code',
      code,
      redirect_uri: SERVER_OAUTH_CONFIG.REDIRECT_URI,
      client_id: SERVER_OAUTH_CONFIG.CLIENT_ID,
      client_secret: SERVER_OAUTH_CONFIG.CLIENT_SECRET,
      code_verifier: storedCodeVerifier,  // PKCE: 認可リクエスト時に生成した検証キー
    };

    const credentials = Buffer.from(
      `${SERVER_OAUTH_CONFIG.CLIENT_ID}:${SERVER_OAUTH_CONFIG.CLIENT_SECRET}`
    ).toString('base64');

    const tokenResponse = await fetch(getTokenEndpoint(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${credentials}`,
      },
      body: new URLSearchParams(Object.entries(params)).toString(),
    });

    if (!tokenResponse.ok) {
      const errorData = await tokenResponse.json();
      console.error('Token exchange failed:', errorData);
      return NextResponse.redirect(
        new URL(
          `/auth/success?error=token_exchange_failed&error_description=${encodeURIComponent(JSON.stringify(errorData))}`,
          request.url
        )
      );
    }

    const tokenData: OAuthTokenResponse = await tokenResponse.json();

    console.log('Token exchange successful:', {
      token_type: tokenData.token_type,
      expires_in: tokenData.expires_in,
      has_access_token: !!tokenData.access_token,
      has_id_token: !!tokenData.id_token,
    });

    // ID Token検証（nonce検証を含む）
    if (tokenData.id_token) {
      try {
        const idTokenClaims = await validateIdToken(tokenData.id_token, storedNonce);
        console.log('ID Token validated successfully:', {
          sub: idTokenClaims.sub,
          email: idTokenClaims.email,
        });
      } catch (error) {
        if (error instanceof IdTokenValidationError) {
          console.error('ID Token validation failed:', error.message);
          return NextResponse.redirect(
            new URL(
              `/auth/success?error=id_token_validation_failed&error_description=${encodeURIComponent(error.message)}`,
              request.url
            )
          );
        }
        throw error;
      }
    } else {
      console.warn('No ID Token received from token endpoint');
    }

    // デバッグ用にトークン情報をクエリパラメータに含める（本番環境では削除推奨）
    const redirectUrl = new URL('/auth/success', request.url);
    redirectUrl.searchParams.set('success', 'true');
    redirectUrl.searchParams.set('token_type', tokenData.token_type);
    redirectUrl.searchParams.set('expires_in', String(tokenData.expires_in));
    if (tokenData.scope) {
      redirectUrl.searchParams.set('scope', tokenData.scope);
    }

    // トークンをクッキーに保存（HTTPOnly、Secure）
    const response = NextResponse.redirect(redirectUrl);

    // state、nonce、code_verifier クッキーを削除（使用済み）
    response.cookies.delete('oauth_state');
    response.cookies.delete('oauth_nonce');
    response.cookies.delete('oauth_code_verifier');

    // トークンを安全なクッキーに保存
    response.cookies.set('access_token', tokenData.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: tokenData.expires_in || 3600,
      path: '/',
    });

    if (tokenData.id_token) {
      response.cookies.set('id_token', tokenData.id_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: tokenData.expires_in || 3600,
        path: '/',
      });
    }

    console.log('Cookies set successfully');

    return response;

  } catch (err) {
    console.error('Callback processing error:', err);
    return NextResponse.redirect(
      new URL(
        `/auth/success?error=server_error&error_description=${encodeURIComponent(err instanceof Error ? err.message : 'Unknown error')}`,
        request.url
      )
    );
  }
}
