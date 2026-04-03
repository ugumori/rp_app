import { NextRequest, NextResponse } from 'next/server';
import { SERVER_OAUTH_CONFIG } from '@/lib/config/server';
import { AuthorizeParams } from '@/types/oauth';
import { generateCodeVerifier, generateCodeChallenge } from '@/lib/auth/pkce';
import crypto from 'crypto';

function generateRandomString(length: number = 32): string {
  return crypto.randomBytes(length).toString('hex');
}

export async function GET(request: NextRequest) {
  // state、nonce、PKCEパラメータを生成
  const state = generateRandomString();
  const nonce = generateRandomString();

  // PKCE: code_verifierを生成し、そのハッシュをcode_challengeとして使用
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = generateCodeChallenge(codeVerifier);

  const params: AuthorizeParams = {
    response_type: SERVER_OAUTH_CONFIG.RESPONSE_TYPE,
    client_id: SERVER_OAUTH_CONFIG.CLIENT_ID,
    redirect_uri: SERVER_OAUTH_CONFIG.REDIRECT_URI,
    scope: SERVER_OAUTH_CONFIG.SCOPE,
    state,
    nonce,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  };

  const authorizeUrl = new URL(
    SERVER_OAUTH_CONFIG.AUTHORIZE_ENDPOINT,
    SERVER_OAUTH_CONFIG.BASE_URL
  );

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      authorizeUrl.searchParams.set(key, value);
    }
  });

  // stateとnonceをHTTPOnlyクッキーに保存
  const response = NextResponse.redirect(authorizeUrl.toString());

  response.cookies.set('oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 600, // 10分間有効
    path: '/',
  });

  response.cookies.set('oauth_nonce', nonce, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 600, // 10分間有効
    path: '/',
  });

  // PKCE: code_verifierをクッキーに保存（トークン交換時に使用）
  response.cookies.set('oauth_code_verifier', codeVerifier, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 600, // 10分間有効
    path: '/',
  });

  return response;
}
