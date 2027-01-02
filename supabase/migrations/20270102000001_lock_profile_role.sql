-- 安全修正:會員不能改自己的權限、外人不能直接呼叫訂單函式、評價不能自己通過、優惠碼不公開
begin;

-- 1. 會員只能改自己的姓名那類資料。role 和 line_user_id 只有管理員和伺服器能改
create or replace function public.guard_profile_columns()
returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user in ('anon', 'authenticated') and not public.is_admin()
     and (new.id, new.role, new.line_user_id) is distinct from (old.id, old.role, old.line_user_id) then
    raise exception '沒有權限修改這個欄位' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists guard_profile_columns on public.profiles;
create trigger guard_profile_columns before update on public.profiles
  for each row execute function public.guard_profile_columns();

-- 2. 建立訂單、補庫存只給伺服器用。用迴圈是因為改版留下了好幾個不同參數的舊版本
do $$
declare f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_proc p
    where p.pronamespace = 'public'::regnamespace and p.proname in ('create_order_with_items', 'restore_order_stock')
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;

-- 3. 新評價一定是待審核,「已購買」也要真的買過
drop policy if exists "Authenticated users can insert own review" on public.product_reviews;
create policy "Authenticated users can insert own review" on public.product_reviews for insert
  with check (auth.uid() = customer_id and status = 'pending'
    and (not is_verified_purchase or public.has_purchased_product(product_id)));

-- 4. 優惠碼不再開放所有人讀取,網站是由伺服器查
drop policy if exists "Anyone can read active coupons" on public.coupons;

commit;
