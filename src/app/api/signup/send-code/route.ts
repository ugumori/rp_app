import { NextRequest, NextResponse } from 'next/server';
import { getBackendAccessToken } from '@/lib/auth/backend-token';
import { getSendMailForExternalConfirmationEndpoint } from '@/lib/config/server';
import { randomUUID } from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email || typeof email !== 'string') {
      return NextResponse.json(
        { error: 'メールアドレスを入力してください' },
        { status: 400 }
      );
    }

    const accessToken = await getBackendAccessToken();
    const externalConfirmationCode = randomUUID();

    const response = await fetch(getSendMailForExternalConfirmationEndpoint(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        externalConfirmationCode,
        mailTemplateCode: 'EXTERNAL_CONFIRMATION_FOR_SIGN_UP',
        to: email,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      console.error('Send mail failed:', response.status, error);
      return NextResponse.json(
        { error: '確認コードの送信に失敗しました', details: error },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json({
      externalConfirmationCode,
      expiredAt: data.expiredAt,
    });
  } catch (error) {
    console.error('Send code error:', error);
    return NextResponse.json(
      { error: 'サーバーエラーが発生しました' },
      { status: 500 }
    );
  }
}
