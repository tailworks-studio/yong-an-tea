import type { SupabaseClient, User } from '@supabase/supabase-js';

/**
 * 這個人設了兩步驟驗證,但這次登入還沒輸入驗證碼。
 * user 要用 getUser() 拿到的:cookie 裡的 session.user 可以被本人竄改,不能拿來判斷。
 */
export async function needsMfa(
  supabase: SupabaseClient,
  user: User
): Promise<boolean> {
  if (!user.factors?.some((f) => f.status === 'verified')) return false;
  const { data } = await supabase.auth.getSession();
  const payload = data.session?.access_token.split('.')[1];
  if (!payload) return true;
  const claims = JSON.parse(
    atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
  );
  return claims.aal !== 'aal2';
}
