begin;
do $qa$
declare
  uid1 uuid := gen_random_uuid();
  uid2 uuid := gen_random_uuid();
  doc jsonb := '{"words":[],"progress":{},"custom":[],"removed":{}}'::jsonb;
  rev bigint;
begin
  insert into auth.users(id) values(uid1),(uid2);
  perform set_config('request.jwt.claim.sub',uid1::text,true);
  set local role authenticated;
  select public.ielts_save_v4(0,doc) into rev;
  if rev<>1 then raise exception 'First save failed';end if;
  if public.ielts_save_v4(1,doc)<>2 then raise exception 'Revision failed';end if;
  if public.ielts_save_v4(1,doc)<>0 then raise exception 'Stale write was accepted';end if;
  perform set_config('request.jwt.claim.sub',uid2::text,true);
  if exists(select 1 from public.ielts_library_v4 where user_id=uid1) then raise exception 'Isolation failed';end if;
  if public.ielts_save_v4(2,doc)<>0 then raise exception 'A second user can overwrite the first';end if;
  if public.ielts_save_v4(0,doc)<>1 then raise exception 'Second library could not be created';end if;
  reset role;
end $qa$;
select 'CAS + RLS passed, rolling back' as test;
rollback;
