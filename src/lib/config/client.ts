// クライアント側でも使用できる公開設定
// 機密情報はここに含めないこと！

export const PUBLIC_OAUTH_CONFIG = {
  RESPONSE_TYPE: 'code',
  SCOPE: process.env.OAUTH_SCOPE || 'openid profile email',
  BASE_URL: process.env.OAUTH_BASE_URL || 'https://custom-neuhaus-web.id.dev.fannaly.net',
  AUTHORIZE_ENDPOINT: '/oauth/authorize',
} as const;

export const getAuthorizeEndpoint = () =>
  `${PUBLIC_OAUTH_CONFIG.BASE_URL}${PUBLIC_OAUTH_CONFIG.AUTHORIZE_ENDPOINT}`;

export const APP_CONFIG = {
  TITLE: 'Sommelier RP Sample',
  DESCRIPTION: 'OpenID Connect 認可コードフロー サンプルアプリケーション',
  AUTH_MESSAGE: '認証が必要です',
  LOGIN_TEXT: 'Sommelierでログイン',
  ABOUT_SECTION: 'このアプリケーションについて',
} as const;
