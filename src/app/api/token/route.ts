import { NextRequest, NextResponse } from 'next/server';
import { SERVER_OAUTH_CONFIG, getTokenEndpoint } from '@/lib/config/server';
import { TokenRequestParams } from '@/types/oauth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const params: TokenRequestParams = {
      grant_type: 'authorization_code',
      code: body.code,
      redirect_uri: SERVER_OAUTH_CONFIG.REDIRECT_URI,
      client_id: SERVER_OAUTH_CONFIG.CLIENT_ID,
      client_secret: SERVER_OAUTH_CONFIG.CLIENT_SECRET,
    };

    // Basic認証のヘッダーを作成
    const credentials = Buffer.from(`${SERVER_OAUTH_CONFIG.CLIENT_ID}:${SERVER_OAUTH_CONFIG.CLIENT_SECRET}`).toString('base64');

    const response = await fetch(getTokenEndpoint(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${credentials}`,
      },
      body: new URLSearchParams(Object.entries(params)).toString(),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Token exchange failed:', response.status, response.statusText, data);
      return NextResponse.json(
        { error: 'Token exchange failed', details: data },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Token exchange error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}