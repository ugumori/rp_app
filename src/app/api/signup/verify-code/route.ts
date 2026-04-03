import { NextRequest, NextResponse } from 'next/server';
import { getBackendAccessToken } from '@/lib/auth/backend-token';
import { getVerifyExternalConfirmationEndpoint } from '@/lib/config/server';

export async function POST(request: NextRequest) {
  try {
    const { externalConfirmationCode, verifyCode } = await request.json();

    if (!externalConfirmationCode || !verifyCode) {
      return NextResponse.json(
        { error: '確認コードを入力してください' },
        { status: 400 }
      );
    }

    const accessToken = await getBackendAccessToken();

    const response = await fetch(
      getVerifyExternalConfirmationEndpoint(externalConfirmationCode),
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ verifyCode }),
      }
    );

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      console.error('Verify code failed:', response.status, error);

      const message =
        response.status === 400
          ? '確認コードが正しくありません'
          : response.status === 404
            ? '確認コードの有効期限が切れています。もう一度送信してください'
            : '検証に失敗しました';

      return NextResponse.json(
        { error: message, details: error },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json({ result: data.result });
  } catch (error) {
    console.error('Verify code error:', error);
    return NextResponse.json(
      { error: 'サーバーエラーが発生しました' },
      { status: 500 }
    );
  }
}
