'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { PageTitle } from '@/components/admin/nexus-layout/PageTitle';

interface Setup {
  id: string;
  qr: string;
  secret: string;
}

export default function SecurityPage() {
  const [factors, setFactors] = useState<{ id: string; created_at: string }[]>();
  const [setup, setSetup] = useState<Setup | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    const { data, error: e } = await createClient().auth.mfa.listFactors();
    if (e) setError('讀取失敗，請重新整理');
    else setFactors(data.totp);
  }, []);
  useEffect(() => {
    void refresh();
  }, [refresh]);

  const start = async () => {
    setBusy(true);
    setError(null);
    const { mfa } = createClient().auth;
    // 上次掃到一半沒完成的先清掉,不然會說名稱重複
    const { data: old } = await mfa.listFactors();
    await Promise.all(
      (old?.all ?? [])
        .filter((f) => f.status === 'unverified')
        .map((f) => mfa.unenroll({ factorId: f.id }))
    );
    const { data, error: e } = await mfa.enroll({
      factorType: 'totp',
      issuer: '永安茶園後台',
      friendlyName: `後台 ${new Date().toISOString().slice(0, 19)}`,
    });
    setBusy(false);
    if (e) setError(e.message);
    else setSetup({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  };

  const confirm = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!setup) return;
    setBusy(true);
    setError(null);
    const { error: e } = await createClient().auth.mfa.challengeAndVerify({
      factorId: setup.id,
      code: code.trim(),
    });
    setBusy(false);
    if (e) {
      setError('驗證碼不對，請再試一次');
      return;
    }
    setSetup(null);
    setCode('');
    void refresh();
  };

  const remove = async (id: string) => {
    if (!window.confirm('移除後，登入後台只需要密碼。確定要移除嗎？')) return;
    setBusy(true);
    const { error: e } = await createClient().auth.mfa.unenroll({ factorId: id });
    setBusy(false);
    if (e) setError(e.message);
    void refresh();
  };

  return (
    <div className="mx-auto max-w-md">
      <PageTitle title="兩步驟驗證" />
      <div className="card card-border bg-base-100">
        <div className="card-body space-y-3">
          <p className="text-sm">
            開啟後，登入後台除了密碼，還要輸入手機驗證器 App 的 6 位數字。
          </p>
          {error && <p className="text-error text-sm">{error}</p>}
          {factors?.map((f) => (
            <div key={f.id} className="flex items-center justify-between">
              <span className="text-success text-sm">
                已開啟（{f.created_at.slice(0, 10)}）
              </span>
              <button
                type="button"
                className="btn btn-sm"
                disabled={busy}
                onClick={() => remove(f.id)}
              >
                移除
              </button>
            </div>
          ))}
          {factors && !setup && (
            <button
              type="button"
              className="btn btn-primary w-full"
              disabled={busy}
              onClick={start}
            >
              {factors.length ? '再加一支備用手機' : '開始設定'}
            </button>
          )}
          {setup && (
            <form onSubmit={confirm} className="space-y-3">
              <p className="text-sm">1. 用驗證器 App 掃描，或手動輸入金鑰</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={setup.qr}
                alt="兩步驟驗證 QR code"
                className="mx-auto w-48 bg-white p-2"
              />
              <p className="break-all text-center font-mono text-xs">
                {setup.secret}
              </p>
              <label className="block text-sm" htmlFor="totp">
                2. 輸入 App 顯示的 6 位數字
              </label>
              <input
                id="totp"
                className="input w-full"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={busy}
              >
                確認開啟
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
