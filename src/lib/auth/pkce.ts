// サーバーサイド専用: PKCE (Proof Key for Code Exchange) ユーティリティ
import crypto from 'crypto';

/**
 * code_verifierを生成する
 *
 * RFC 7636仕様:
 * - 43〜128文字の長さ
 * - 使用可能文字: [A-Z] / [a-z] / [0-9] / "-" / "." / "_" / "~"
 *
 * @returns ランダムに生成されたcode_verifier
 */
export function generateCodeVerifier(): string {
  // 32バイト = 43文字（Base64 URLエンコード後）
  // RFC 7636では43〜128文字を推奨
  const buffer = crypto.randomBytes(32);
  return base64UrlEncode(buffer);
}

/**
 * code_verifierからcode_challengeを生成する
 *
 * RFC 7636仕様:
 * - code_challenge = BASE64URL(SHA256(code_verifier))
 * - S256メソッドを使用（plainメソッドは非推奨）
 *
 * @param codeVerifier - 生成済みのcode_verifier
 * @returns SHA-256ハッシュをBase64 URLエンコードしたcode_challenge
 */
export function generateCodeChallenge(codeVerifier: string): string {
  const hash = crypto.createHash('sha256').update(codeVerifier).digest();
  return base64UrlEncode(hash);
}

/**
 * Base64 URLエンコード
 *
 * RFC 4648に準拠したURL安全なBase64エンコード:
 * - '+' → '-'
 * - '/' → '_'
 * - パディング('=')を削除
 *
 * @param buffer - エンコードするバッファ
 * @returns Base64 URLエンコードされた文字列
 */
function base64UrlEncode(buffer: Buffer): string {
  return buffer
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}
