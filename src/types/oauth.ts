export interface OAuthTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  scope?: string;
  id_token?: string;
}

export interface OAuthErrorResponse {
  error: string;
  error_description?: string;
  error_uri?: string;
}

export interface AuthorizeParams {
  response_type: string;
  client_id: string;
  redirect_uri: string;
  scope: string;
  state: string;
  nonce?: string;
  code_challenge?: string;          // PKCE: code_verifierのハッシュ
  code_challenge_method?: 'S256';   // PKCE: ハッシュ方式（S256のみ推奨）
}

export interface TokenRequestParams {
  grant_type: 'authorization_code';
  code: string;
  redirect_uri: string;
  client_id: string;
  client_secret: string;
  code_verifier?: string;  // PKCE: 認可リクエスト時に生成した検証キー
}

export interface CallbackParams {
  code?: string;
  state?: string;
  error?: string;
  error_description?: string;
}

export interface UserInfo {
  sub: string;              // Subject (ユーザー識別子)
  email?: string;           // メールアドレス
  email_verified?: boolean; // メールアドレス検証済みか
  name?: string;            // 表示名
  given_name?: string;      // 名
  family_name?: string;     // 姓
  picture?: string;         // プロフィール画像URL
  locale?: string;          // ロケール
  [key: string]: any;       // その他のクレーム
}