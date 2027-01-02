export type SettingsRows = Record<string, any>;

const numericKeys = [
  'decimal_places',
  'products_per_page',
  'homepage_variant',
  'header_variant',
  'footer_variant',
  'mobile_grid_cols',
];
export function coerceNumbers(settings: SettingsRows) {
  for (const key of numericKeys) {
    if (settings[key] != null) settings[key] = Number(settings[key]);
  }
}

// 每個人看到的都一樣,所以同一台伺服器一分鐘只讀一次。瀏覽器之後還會再讀一次最新的
const KEEP = 60_000;
let saved: { at: number; settings: SettingsRows } | undefined;

/** 伺服器送出網頁前先讀後台設定。用公開金鑰讀,只拿得到本來就公開的。讀不到就用上一次的 */
export async function loadSiteSettings(): Promise<SettingsRows | undefined> {
  if (saved && Date.now() - saved.at < KEEP) return saved.settings;
  try {
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/site_settings?select=key,value`,
      { headers: { apikey: key }, signal: AbortSignal.timeout(3000) }
    );
    if (!res.ok) throw new Error(`site_settings ${res.status}`);
    const rows: { key: string; value: unknown }[] = await res.json();
    const settings: SettingsRows = {};
    for (const row of rows) settings[row.key] = row.value;
    coerceNumbers(settings);
    saved = { at: Date.now(), settings };
  } catch (error) {
    console.error('[settings]', error);
  }
  return saved?.settings;
}
