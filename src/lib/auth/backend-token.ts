import { BACKEND_API_CONFIG, getTokenEndpoint } from '@/lib/config/server';

let cachedToken = '';
let tokenExpiresAt = 0;

/**
 * Client Credentials Grant でバックエンドAPI用のアクセストークンを取得する。
 * トークンは有効期限内であればキャッシュから返す。
 */
export async function getBackendAccessToken(): Promise<string> {
  // 有効期限の60秒前に再取得（余裕を持たせる）
  if (cachedToken !== '' && Date.now() < tokenExpiresAt - 60_000) {
    return cachedToken;
  }

  const credentials = Buffer.from(
    `${BACKEND_API_CONFIG.CLIENT_ID}:${BACKEND_API_CONFIG.CLIENT_SECRET}`
  ).toString('base64');

  const response = await fetch(getTokenEndpoint(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${credentials}`,
    },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: BACKEND_API_CONFIG.CLIENT_ID,
      client_secret: BACKEND_API_CONFIG.CLIENT_SECRET,
    }).toString(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    console.error('Backend token fetch failed:', response.status, error);
    throw new Error('バックエンドAPIトークンの取得に失敗しました');
  }

  const data = await response.json();
  cachedToken = data.access_token;
  tokenExpiresAt = Date.now() + data.expires_in * 1000;

  return cachedToken;
}
