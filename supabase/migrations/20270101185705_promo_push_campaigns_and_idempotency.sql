alter table public.promo_log
  add column if not exists locked_at timestamptz,
  add column if not exists sent_at timestamptz,
  add column if not exists sent_count integer not null default 0,
  add column if not exists title text,
  add column if not exists body text,
  add column if not exists last_error text;

alter table public.promo_subscribers enable row level security;
alter table public.promo_log enable row level security;
revoke all on public.promo_subscribers from anon, authenticated;
revoke all on public.promo_log from anon, authenticated;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.claim_promo_slot(p_day date, p_slot integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare claimed boolean;
begin
  if p_slot not in (9, 13, 19) then raise exception 'Invalid promo slot'; end if;
  insert into public.promo_log(day, slot, locked_at)
  values (p_day, p_slot, now())
  on conflict (day, slot) do update
    set locked_at = excluded.locked_at
    where public.promo_log.sent_at is null
      and (public.promo_log.locked_at is null
        or public.promo_log.locked_at < now() - interval '10 minutes')
  returning true into claimed;
  return coalesce(claimed, false);
end;
$$;
revoke all on function private.claim_promo_slot(date, integer) from public, anon, authenticated;
grant usage on schema private to service_role;
grant execute on function private.claim_promo_slot(date, integer) to service_role;