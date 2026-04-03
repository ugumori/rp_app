'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

export default function SignupCompletePage() {
  return (
    <Suspense>
      <SignupCompleteContent />
    </Suspense>
  );
}

function SignupCompleteContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || '';

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <svg
              className="w-8 h-8 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">
            メールアドレス確認完了
          </h1>
          <p className="mt-2 text-gray-600">
            <span className="font-medium text-gray-800">{email}</span>
            <br />
            の確認が完了しました
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <p className="text-center text-gray-600 mb-6">
            ユーザー登録画面は現在準備中です。
            <br />
            今後、ここにプロフィール入力フォームなどが表示されます。
          </p>

          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center text-gray-400">
            <p className="text-sm">ユーザー登録フォーム</p>
            <p className="text-xs mt-1">（実装予定）</p>
          </div>

          <div className="mt-6 text-center">
            <a
              href="/"
              className="text-sm text-blue-600 hover:underline"
            >
              トップページに戻る
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
