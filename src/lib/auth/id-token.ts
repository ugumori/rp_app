// サーバーサイド専用: ID Token検証ユーティリティ
import { jwtVerify, createRemoteJWKSet } from 'jose';
import { SERVER_OAUTH_CONFIG, getJwksEndpoint } from '@/lib/config/server';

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

// JWKS（公開鍵セット）を取得する関数
// createRemoteJWKSetは自動的に公開鍵をキャッシュするため、
// 同じインスタンスを再利用することで効率的に検証できる
const JWKS = createRemoteJWKSet(new URL(getJwksEndpoint()));

/**
 * ID Tokenをデコードして検証する
 *
 * @param idToken - 検証するID Token
 * @param expectedNonce - 期待されるnonce値
 * @returns デコードされたクレーム
 * @throws IdTokenValidationError - 検証に失敗した場合
 */
export async function validateIdToken(
  idToken: string,
  expectedNonce: string
): Promise<IdTokenClaims> {
  try {
    // 1. 署名検証とクレームの基本検証を同時に実行
    // jwtVerifyは以下を自動的に検証します:
    // - JWT署名の検証
    // - 有効期限（exp）
    // - 発行者（iss）
    // - 対象者（aud）
    const { payload } = await jwtVerify(idToken, JWKS, {
      issuer: SERVER_OAUTH_CONFIG.BASE_URL,
      audience: SERVER_OAUTH_CONFIG.CLIENT_ID,
    });

    const claims = payload as IdTokenClaims;

    // 2. nonce の検証 (リプレイ攻撃対策)
    // nonceはOpenID Connect固有の検証項目なので手動で行う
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
  } catch (error) {
    // jwtVerifyのエラーを分かりやすいメッセージに変換
    if (error instanceof IdTokenValidationError) {
      throw error;
    }

    throw new IdTokenValidationError(
      `ID Token validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}
