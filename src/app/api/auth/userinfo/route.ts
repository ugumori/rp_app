import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { SERVER_OAUTH_CONFIG } from '@/lib/config/server';

export async function GET(request: NextRequest) {
  try {
    // クッキーからアクセストークンを取得
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('access_token')?.value;

    if (!accessToken) {
      return NextResponse.json(
        { error: 'No access token found. Please login first.' },
        { status: 401 }
      );
    }

    // UserInfoエンドポイントのURL構築
    const userInfoUrl = `${SERVER_OAUTH_CONFIG.BASE_URL}/api/corporates/${SERVER_OAUTH_CONFIG.CORPORATE_CODE}/tenants/${SERVER_OAUTH_CONFIG.TENANT_CODE}/userinfo`;

    console.log('Fetching UserInfo from:', userInfoUrl);

    // UserInfoエンドポイントを呼び出し
    const response = await fetch(userInfoUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('UserInfo fetch failed:', response.status, errorData);
      return NextResponse.json(
        {
          error: 'Failed to fetch user info',
          status: response.status,
          details: errorData
        },
        { status: response.status }
      );
    }

    const userInfo = await response.json();

    console.log('UserInfo:', userInfo);

    return NextResponse.json(userInfo);

  } catch (error) {
    console.error('UserInfo endpoint error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
