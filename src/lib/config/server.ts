// サーバーサイド専用の設定
// このファイルはクライアント側のコードからimportしないこと！

function getEnvVar(key: string, defaultValue?: string): string {
  const value = process.env[key] || defaultValue;
  if (!value) {
    throw new Error(`環境変数 ${key} が設定されていません`);
  }
  return value;
}

export const SERVER_OAUTH_CONFIG = {
  CORPORATE_CODE: getEnvVar('OAUTH_CORPORATE_CODE'),
  TENANT_CODE: getEnvVar('OAUTH_TENANT_CODE'),
  CLIENT_ID: getEnvVar('OAUTH_CLIENT_ID'),
  CLIENT_SECRET: getEnvVar('OAUTH_CLIENT_SECRET'), // サーバー専用！
  REDIRECT_URI: getEnvVar('OAUTH_REDIRECT_URI'),
  SCOPE: getEnvVar('OAUTH_SCOPE'),
  RESPONSE_TYPE: 'code',
  BASE_URL: getEnvVar('OAUTH_BASE_URL'),
  AUTHORIZE_ENDPOINT: '/oauth/authorize',
  TOKEN_ENDPOINT: '/oauth/token',
  JWKS_ENDPOINT: '/jwk', // 公開鍵セットのエンドポイント
  SESSION_SECRET: getEnvVar('SESSION_SECRET'),
} as const;

// バックエンドAPI呼び出し用のクライアント設定（Client Credentials Grant）
export const BACKEND_API_CONFIG = {
  CLIENT_ID: getEnvVar('BACKEND_CLIENT_ID'),
  CLIENT_SECRET: getEnvVar('BACKEND_CLIENT_SECRET'),
} as const;

const baseApiPath = () =>
  `${SERVER_OAUTH_CONFIG.BASE_URL}/api/corporates/${SERVER_OAUTH_CONFIG.CORPORATE_CODE}/tenants/${SERVER_OAUTH_CONFIG.TENANT_CODE}`;

export const getTokenEndpoint = () =>
  `${baseApiPath()}${SERVER_OAUTH_CONFIG.TOKEN_ENDPOINT}`;

export const getJwksEndpoint = () =>
  `${SERVER_OAUTH_CONFIG.BASE_URL}${SERVER_OAUTH_CONFIG.JWKS_ENDPOINT}`;

export const getSendMailForExternalConfirmationEndpoint = () =>
  `${baseApiPath()}/mail/_send-for-external-confirmation`;

export const getVerifyExternalConfirmationEndpoint = (externalConfirmationCode: string) =>
  `${baseApiPath()}/external-confirmations/${externalConfirmationCode}/_verify`;
