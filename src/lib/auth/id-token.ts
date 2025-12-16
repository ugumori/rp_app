// サーバーサイド専用: ID Token検証ユーティリティ
import { decodeJwt } from 'jose';
import { SERVER_OAUTH_CONFIG } from '@/lib/config/server';

export interface IdTokenClaims {
  iss: string;        // Issuer (発行者)
  sub: string;        // Subject (ユーザー識別子)
  aud: string;        // Audience (想定される受信者)
  exp: number;        // Expiration Time (有効期限)
  iat: number;        // Issued At (発行時刻)
  nonce?: string;     // Nonce (リプレイ攻撃対策)
  email?: string;     // ユーザーのメールアドレス
  name?: string;      // ユーザーの名前
  [key: string]: any; // その他のクレーム
}

export class IdTokenValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'IdTokenValidationError';
  }
}

/**
 * ID Tokenをデコードして検証する
 *
 * @param idToken - 検証するID Token
 * @param expectedNonce - 期待されるnonce値
 * @returns デコードされたクレーム
 * @throws IdTokenValidationError - 検証に失敗した場合
 */
export function validateIdToken(
  idToken: string,
  expectedNonce: string
): IdTokenClaims {
  let claims: IdTokenClaims;

  // 1. ID Tokenをデコード
  try {
    claims = decodeJwt(idToken) as IdTokenClaims;
  } catch (error) {
    throw new IdTokenValidationError(
      `ID Token decode failed: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }

  // 2. issuer (発行者) の検証
  const expectedIssuer = SERVER_OAUTH_CONFIG.BASE_URL;
  if (claims.iss !== expectedIssuer) {
    throw new IdTokenValidationError(
      `Invalid issuer. Expected: ${expectedIssuer}, Got: ${claims.iss}`
    );
  }

  // 3. audience (想定される受信者) の検証
  const expectedAudience = SERVER_OAUTH_CONFIG.CLIENT_ID;
  if (claims.aud !== expectedAudience) {
    throw new IdTokenValidationError(
      `Invalid audience. Expected: ${expectedAudience}, Got: ${claims.aud}`
    );
  }

  // 4. 有効期限の検証
  const now = Math.floor(Date.now() / 1000);
  if (claims.exp < now) {
    throw new IdTokenValidationError(
      `ID Token has expired. Expiration: ${new Date(claims.exp * 1000).toISOString()}, Now: ${new Date(now * 1000).toISOString()}`
    );
  }

  // 5. nonce の検証 (リプレイ攻撃対策)
  if (!claims.nonce) {
    throw new IdTokenValidationError('ID Token does not contain nonce claim');
  }

  if (claims.nonce !== expectedNonce) {
    throw new IdTokenValidationError(
      `Nonce mismatch. This could indicate a replay attack.`
    );
  }

  console.log('ID Token validation successful:', {
    sub: claims.sub,
    email: claims.email,
    iat: new Date(claims.iat * 1000).toISOString(),
    exp: new Date(claims.exp * 1000).toISOString(),
  });

  return claims;
}
