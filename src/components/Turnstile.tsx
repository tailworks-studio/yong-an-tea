'use client';

import { useEffect, useRef } from 'react';

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
/** 沒設定網站金鑰就不顯示,登入照舊。Supabase 的 CAPTCHA 要等這個上線後才能開 */
export const captchaOn = !!siteKey;

const SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

interface TurnstileApi {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
}

let loading: Promise<TurnstileApi> | undefined;
function load(): Promise<TurnstileApi> {
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = SRC;
    s.async = true;
    s.onload = () =>
      resolve((window as unknown as { turnstile: TurnstileApi }).turnstile);
    s.onerror = () => {
      loading = undefined;
      reject(new Error('turnstile'));
    };
    document.head.append(s);
  });
  return loading;
}

/** 一個 token 只能用一次,送出後換 key 讓它重新產生。
 *  undefined 是還在驗證;空字串是驗證框壞了,放行讓 Supabase 決定,不要把登入按鈕鎖死 */
export function Turnstile({
  onToken,
}: {
  onToken: (token: string | undefined) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const report = useRef(onToken);
  useEffect(() => {
    report.current = onToken;
  });
  useEffect(() => {
    if (!siteKey) return undefined;
    let id: string | undefined;
    let api: TurnstileApi | undefined;
    let gone = false;
    report.current(undefined);
    load()
      .then((t) => {
        if (gone || !box.current) return;
        api = t;
        id = t.render(box.current, {
          sitekey: siteKey,
          language: 'zh-tw',
          size: 'flexible',
          callback: (token: string) => report.current(token),
          'expired-callback': () => report.current(undefined),
          'error-callback': () => report.current(''),
        });
      })
      .catch(() => report.current(''));
    return () => {
      gone = true;
      if (id) api?.remove(id);
    };
  }, []);
  return siteKey ? <div ref={box} className="mb-[20px] min-h-[65px] w-full" /> : null;
}
