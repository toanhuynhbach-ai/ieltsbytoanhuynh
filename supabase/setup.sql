-- IELTS by Toan v4.0 · Chạy một lần trong SQL Editor của dự án.
-- Mỗi tài khoản giữ một bản có số phiên bản. Ghi sai phiên bản bị từ chối.
create table if not exists public.ielts_library_v4 (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 1 check (revision >= 1),
  payload jsonb not null check (
    jsonb_typeof(payload) = 'object' and payload ? 'words'
    and jsonb_typeof(payload->'words') = 'array'
    and payload ? 'progress' and jsonb_typeof(payload->'progress') = 'object'
    and octet_length(payload::text) <= 8388608
  ),
  changed_at timestamptz not null default now()
);
alter table public.ielts_library_v4 enable row level security;
revoke all on public.ielts_library_v4 from public, anon, authenticated;
grant select, insert, update on public.ielts_library_v4 to authenticated;
do $block$
begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='ielts_library_v4' and policyname='ielts_select_own_v4') then
    create policy ielts_select_own_v4 on public.ielts_library_v4 for select to authenticated
      using ((select auth.uid())=user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='ielts_library_v4' and policyname='ielts_insert_own_v4') then
    create policy ielts_insert_own_v4 on public.ielts_library_v4 for insert to authenticated
      with check ((select auth.uid())=user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='ielts_library_v4' and policyname='ielts_update_own_v4') then
    create policy ielts_update_own_v4 on public.ielts_library_v4 for update to authenticated
      using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
  end if;
end
$block$;

create or replace function public.ielts_save_v4(expected_revision bigint, document jsonb)
returns bigint language plpgsql security invoker set search_path = '' as $fn$
declare
  owner_id uuid := auth.uid();
  result bigint;
begin
  if owner_id is null then raise exception 'Authentication required' using errcode='42501'; end if;
  if expected_revision=0 then
    insert into public.ielts_library_v4 (user_id, payload) values(owner_id, document)
      on conflict (user_id) do nothing returning revision into result;
  else
    update public.ielts_library_v4 set payload=document, revision=revision+1, changed_at=now()
      where user_id=owner_id and revision=expected_revision returning revision into result;
  end if;
  return coalesce(result,0);
end;
$fn$;
revoke all on function public.ielts_save_v4(bigint,jsonb) from public,anon,authenticated;
grant execute on function public.ielts_save_v4(bigint,jsonb) to authenticated;
notify pgrst,'reload schema';
