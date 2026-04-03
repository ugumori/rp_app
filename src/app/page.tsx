import { APP_CONFIG } from '@/lib/config/client';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-12 px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {APP_CONFIG.TITLE}
          </h1>
          <p className="text-lg text-gray-600">
            {APP_CONFIG.DESCRIPTION}
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <div className="text-center">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              {APP_CONFIG.AUTH_MESSAGE}
            </h2>
            <p className="text-gray-600 mb-8">
              このアプリケーションを使用するには、Sommelierアカウントでログインしてください。
            </p>
            <Link
              href="/api/auth/authorize"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-lg text-lg transition duration-300 ease-in-out"
            >
              {APP_CONFIG.LOGIN_TEXT}
            </Link>
            <div className="mt-4">
              <Link
                href="/signup"
                className="text-blue-600 hover:underline text-sm"
              >
                ユーザー登録はこちら
              </Link>
            </div>
          </div>
        </div>

        <div className="bg-gray-100 rounded-lg p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            {APP_CONFIG.ABOUT_SECTION}
          </h3>
          <div className="text-gray-600 space-y-2">
            <p>
              このサンプルアプリケーションは、OpenID Connect の認可コードフローを
              実装したデモンストレーションです。
            </p>
            <p>
              OAuth 2.0 と OpenID Connect の仕様に基づいて、セキュアな認証フローを
              体験できます。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
