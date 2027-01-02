'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { createClient } from '@/lib/supabase/client';
import { Turnstile, captchaOn } from '@/components/Turnstile';

const loginSchema = z.object({
  email: z.string().email('請輸入有效的電子郵件'),
  password: z.string().min(6, '密碼至少需要 6 個字元'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function AdminLoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [captchaToken, setCaptchaToken] = useState<string>();
  const [captchaRound, setCaptchaRound] = useState(0);
  // 有設定兩步驟驗證的人,密碼對了之後還要輸入驗證碼
  const [factors, setFactors] = useState<string[]>([]);
  const [code, setCode] = useState('');

  const askCode = async () => {
    const { mfa } = createClient().auth;
    const { data: level } = await mfa.getAuthenticatorAssuranceLevel();
    if (level?.nextLevel !== 'aal2' || level.currentLevel === 'aal2') return false;
    const { data } = await mfa.listFactors();
    if (!data?.totp.length) return false;
    setFactors(data.totp.map((f) => f.id));
    return true;
  };
  // 從別的地方登入(例如 LINE)再進後台,會被帶來這裡補驗證碼
  useEffect(() => {
    void askCode();
  }, []);

  const verifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { mfa } = createClient().auth;
    for (const factorId of factors) {
      // 有備用手機時不知道是哪一支,逐一試
      // eslint-disable-next-line no-await-in-loop
      const { error: codeError } = await mfa.challengeAndVerify({ factorId, code: code.trim() });
      if (!codeError) {
        window.location.href = '/admin';
        return;
      }
    }
    setError('驗證碼不對，請再試一次');
    setLoading(false);
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
      options: { captchaToken: captchaToken || undefined },
    });
    setCaptchaRound((n) => n + 1);

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    if (await askCode()) {
      setLoading(false);
      return;
    }

    // 使用整頁重新載入確保 session cookie 正確送出
    window.location.href = '/admin';
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
        <h1 className="mb-6 text-center text-2xl font-semibold text-gray-900">
          後台登入
        </h1>

        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {factors.length > 0 ? (
        <form onSubmit={verifyCode} className="space-y-4">
          <label htmlFor="code" className="block text-sm font-medium text-gray-700">
            驗證器 App 的 6 位數字
          </label>
          <input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-center text-lg tracking-widest focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-black py-2 text-white transition-colors hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? '驗證中...' : '確認'}
          </button>
        </form>
        ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              電子郵件
            </label>
            <input
              id="email"
              type="email"
              {...register('email')}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="admin@example.com"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              密碼
            </label>
            <input
              id="password"
              type="password"
              {...register('password')}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="••••••••"
            />
            {errors.password && (
              <p className="mt-1 text-sm text-red-600">
                {errors.password.message}
              </p>
            )}
          </div>

          <Turnstile key={captchaRound} onToken={setCaptchaToken} />

          <button
            type="submit"
            disabled={loading || (captchaOn && captchaToken === undefined)}
            className="w-full rounded-md bg-black py-2 text-white transition-colors hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? '登入中...' : '登入'}
          </button>
        </form>
        )}
      </div>
    </div>
  );
}
