'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useSettingsStore } from '@/store/settings/settings-slice';
import { coerceNumbers } from '@/lib/site-settings';

const CACHE_KEY = 'site_settings_cache';

// useLayoutEffect on client, useEffect on server (avoids SSR warning)
const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function SettingsProvider() {
  const hydrate = useSettingsStore((s) => s.hydrate);
  const didRun = useRef(false);

  // 伺服器已經帶了設定就不看快取,快取可能是舊的。只有伺服器讀不到時才用
  useIsomorphicLayoutEffect(() => {
    if (didRun.current) return;
    didRun.current = true;
    if (useSettingsStore.getState().loaded) return;

    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        coerceNumbers(parsed);
        hydrate(parsed);
      }
    } catch {
      // ignore
    }
  }, [hydrate]);

  // Fetch from Supabase in background to keep cache fresh
  useEffect(() => {
    const supabase = createClient();
    supabase
      .from('site_settings')
      .select('key, value')
      .then(({ data, error }) => {
        if (error || !data) return;
        const settings: Record<string, any> = {};
        for (const row of data) {
          settings[row.key] = row.value;
        }
        coerceNumbers(settings);

        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(settings));
        } catch {
          // ignore
        }

        hydrate(settings);
      });
  }, [hydrate]);

  return null;
}

export default SettingsProvider;
