'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

function CallbackContent() {
  const searchParams = useSearchParams();
  const success = searchParams.get('success');
  const error = searchParams.get('error');
  const errorDescription = searchParams.get('error_description');
  const tokenType = searchParams.get('token_type');
  const expiresIn = searchParams.get('expires_in');
  const scope = searchParams.get('scope');

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto py-12 px-4">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h1 className="text-2xl font-bold text-red-600 mb-4">認証エラー</h1>
            <div className="space-y-4">
              <div className="bg-red-50 p-4 rounded-lg">
                <p className="text-sm font-semibold text-red-800 mb-2">エラーコード:</p>
                <p className="text-gray-700">{error}</p>
              </div>
              {errorDescription && (
                <div className="bg-red-50 p-4 rounded-lg">
                  <p className="text-sm font-semibold text-red-800 mb-2">詳細:</p>
                  <p className="text-gray-700">{errorDescription}</p>
                </div>
              )}
            </div>
            <div className="mt-6">
              <Link
                href="/"
                className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
              >
                トップページに戻る
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (success === 'true') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto py-12 px-4">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h1 className="text-3xl font-bold text-green-600 mb-6">認証成功 ✓</h1>

            <div className="space-y-6">
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-gray-700">
                  OAuth 認証が正常に完了しました。アクセストークンは安全なHTTPOnlyクッキーに保存されています。
                </p>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h2 className="text-xl font-semibold text-gray-900 mb-3">トークン情報</h2>
                <div className="space-y-2">
                  {tokenType && (
                    <div className="flex">
                      <span className="font-semibold text-gray-700 w-32">Token Type:</span>
                      <span className="text-gray-600">{tokenType}</span>
                    </div>
                  )}
                  {expiresIn && (
                    <div className="flex">
                      <span className="font-semibold text-gray-700 w-32">Expires In:</span>
                      <span className="text-gray-600">{expiresIn}秒</span>
                    </div>
                  )}
                  {scope && (
                    <div className="flex">
                      <span className="font-semibold text-gray-700 w-32">Scope:</span>
                      <span className="text-gray-600">{scope}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-blue-900 mb-2">セキュリティについて</h3>
                <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                  <li>アクセストークンはHTTPOnlyクッキーに保存されています</li>
                  <li>JavaScriptからアクセスできないため、XSS攻撃から保護されています</li>
                  <li>トークンの実際の値はブラウザには表示されません</li>
                </ul>
              </div>

              <div className="text-center">
                <Link
                  href="/"
                  className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                >
                  トップページに戻る
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">認証処理中...</p>
      </div>
    </div>
  );
}

export default function CallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">認証処理中...</p>
        </div>
      </div>
    }>
      <CallbackContent />
    </Suspense>
  );
}