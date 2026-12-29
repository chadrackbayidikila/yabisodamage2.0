-- Programme de commissions YA BISO DAMAGE : cinq générations.
-- Les commissions historiques directes restent calculées selon l'ancien barème
-- jusqu'à legacy_cutoff. Les nouvelles commandes passent par le registre idempotent.

create table if not exists public.referral_program_settings (
  id smallint primary key default 1 check (id = 1),
  legacy_cutoff timestamptz not null default now()
);
insert into public.referral_program_settings (id, legacy_cutoff)
values (1, now()) on conflict (id) do nothing;

create table if not exists public.referral_commissions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.order_requests(id) on delete restrict,
  item_index integer not null check (item_index > 0),
  product_id integer not null,
  beneficiary_id uuid not null references auth.users(id) on delete restrict,
  generation smallint not null check (generation between 1 and 5),
  quantity integer not null check (quantity > 0),
  unit_rate_xaf integer not null check (unit_rate_xaf > 0),
  amount integer not null check (amount > 0),
  status text not null default 'available' check (status in ('available','reversed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (order_id, item_index, beneficiary_id, generation)
);
create index if not exists referral_commissions_beneficiary_status_idx
  on public.referral_commissions (beneficiary_id, status);
create index if not exists referral_commissions_order_idx
  on public.referral_commissions (order_id);

alter table public.referral_program_settings enable row level security;
alter table public.referral_commissions enable row level security;
revoke all on public.referral_program_settings from anon, authenticated;
revoke all on public.referral_commissions from anon, authenticated;

create or replace function public.sync_order_referral_commissions()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare cutoff timestamptz;
begin
  if new.status <> 'delivered' or new.payment_status <> 'paid' then
    update public.referral_commissions set status='reversed',updated_at=now()
     where order_id=new.id and status='available';
    return new;
  end if;
  select legacy_cutoff into cutoff from public.referral_program_settings where id=1;
  if cutoff is not null and new.created_at < cutoff then return new; end if;

  with recursive line_items as (
    select new.id order_id,li.ordinality::integer item_index,
           (li.item->>'product_id')::integer product_id,
           greatest(1,coalesce((li.item->>'quantity')::integer,1)) quantity,
           (li.item->>'unit_price_xaf')::integer unit_price_xaf
      from jsonb_array_elements(new.items) with ordinality as li(item,ordinality)
     where coalesce(li.item->>'product_id','') ~ '^[0-9]+$'
       and coalesce(li.item->>'unit_price_xaf','') ~ '^[0-9]+$'
       and ((li.item->>'unit_price_xaf')::integer=500 or (li.item->>'unit_price_xaf')::integer>1000)
  ), tree as (
    select li.order_id,li.item_index,li.product_id,li.quantity,li.unit_price_xaf,
           r.referrer_id beneficiary_id,1::smallint generation,array[r.referrer_id]::uuid[] path
      from line_items li
      join lateral (
        select sponsor.user_id referrer_id from public.client_profiles sponsor
         where sponsor.code=upper(trim(coalesce(new.referral_code,''))) and coalesce(new.referral_code,'')<>''
        union all
        select rr.referrer_id from public.referrals rr
         where rr.phone_key=right(regexp_replace(coalesce(new.customer_phone,''),'[^0-9]','','g'),9)
           and rr.created_at<=new.created_at and coalesce(new.referral_code,'')=''
        order by 1 limit 1
      ) r on true
    union all
    select t.order_id,t.item_index,t.product_id,t.quantity,t.unit_price_xaf,
           parent_ref.referrer_id,(t.generation+1)::smallint,t.path||parent_ref.referrer_id
      from tree t
      join public.client_profiles cp on cp.user_id=t.beneficiary_id
      join lateral (
        select rr.referrer_id from public.referrals rr
         where rr.phone_key=cp.phone_key and rr.created_at<=new.created_at
         order by rr.created_at asc limit 1
      ) parent_ref on true
     where t.generation<5 and not (parent_ref.referrer_id=any(t.path))
  )
  insert into public.referral_commissions
    (order_id,item_index,product_id,beneficiary_id,generation,quantity,unit_rate_xaf,amount)
  select order_id,item_index,product_id,beneficiary_id,generation,quantity,
         case when unit_price_xaf=500
           then case generation when 1 then 25 when 2 then 4 when 3 then 3 when 4 then 2 else 1 end
           else case generation when 1 then 200 when 2 then 30 when 3 then 20 when 4 then 15 else 10 end
         end,
         quantity*case when unit_price_xaf=500
           then case generation when 1 then 25 when 2 then 4 when 3 then 3 when 4 then 2 else 1 end
           else case generation when 1 then 200 when 2 then 30 when 3 then 20 when 4 then 15 else 10 end
         end
    from tree
  on conflict(order_id,item_index,beneficiary_id,generation) do nothing;
  return new;
end
$function$;

drop trigger if exists order_referral_commissions_sync on public.order_requests;
create trigger order_referral_commissions_sync
after insert or update of status,payment_status,items,customer_phone
on public.order_requests for each row
execute function public.sync_order_referral_commissions();

create or replace function public.referral_stats(uid uuid)
returns json language plpgsql stable security definer set search_path = ''
as $function$
declare result json;
begin
  if auth.uid() is distinct from uid
     and coalesce(auth.jwt()->>'email','') <> 'chadrackbayidikila150@gmail.com' then
    raise exception 'Accès refusé';
  end if;

  with legacy as (
    select coalesce(sum(greatest(0,(i->>'quantity')::int)),0)::int units
      from public.referrals r
      join public.order_requests o
        on right(regexp_replace(coalesce(o.customer_phone,''),'[^0-9]','','g'),9)=r.phone_key
       and o.created_at >= r.created_at
      cross join lateral jsonb_array_elements(o.items) i
      cross join public.referral_program_settings cfg
     where r.referrer_id=uid and o.created_at < cfg.legacy_cutoff
       and o.status='delivered' and o.payment_status='paid'
       and coalesce(i->>'product_id','') ~ '^[0-9]+$'
       and (i->>'product_id')::int in (select product_id from public.referral_products)
  ), ledger as (
    select coalesce(sum(amount) filter(where status='available'),0)::int earned,
           coalesce(sum(quantity) filter(where status='available' and generation=1),0)::int units,
           coalesce((select json_object_agg(x.generation::text,x.total)
             from (select generation,sum(amount)::int total
                     from public.referral_commissions
                    where beneficiary_id=uid and status='available'
                    group by generation) x),'{}'::json) by_generation
      from public.referral_commissions where beneficiary_id=uid
  ), w as (
    select coalesce(sum(amount) filter(where status<>'rejected'),0)::int used,
           coalesce(sum(amount) filter(where status='paid'),0)::int paid,
           coalesce(sum(amount) filter(where status='pending'),0)::int pending
      from public.withdrawals where user_id=uid
  ), personal as (
    select count(distinct o.id)::int orders
      from public.order_requests o
      join public.client_profiles member on member.user_id=uid
     where o.status='delivered' and o.payment_status='paid'
       and (
         upper(coalesce(o.referral_code,'')) = upper(member.code)
         or exists (
           select 1 from public.referrals r
            where r.referrer_id=uid
              and r.phone_key=right(regexp_replace(coalesce(o.customer_phone,''),'[^0-9]','','g'),9)
              and r.created_at <= o.created_at
         )
       )
       and (o.created_at at time zone 'Africa/Brazzaville') >= date_trunc('month',now() at time zone 'Africa/Brazzaville')
       and (o.created_at at time zone 'Africa/Brazzaville') < date_trunc('month',now() at time zone 'Africa/Brazzaville') + interval '1 month'
  )
  select json_build_object(
    'dishes',legacy.units+ledger.units,
    'earned',legacy.units*200+ledger.earned,
    'balance',legacy.units*200+ledger.earned-w.used,
    'paid',w.paid,'pending',w.pending,
    'referred',(select count(*) from public.referrals where referrer_id=uid),
    'personal_orders_month',personal.orders,
    'grade',case when personal.orders>=150 then 'Ambassadeur'
      when personal.orders>=75 then 'Diamant' when personal.orders>=30 then 'Platinum'
      when personal.orders>=10 then 'Silver' else 'Starter' end,
    'next_grade_target',case when personal.orders>=150 then 150
      when personal.orders>=75 then 150 when personal.orders>=30 then 75
      when personal.orders>=10 then 30 else 10 end,
    'commissions_by_generation',
      coalesce(ledger.by_generation::jsonb,'{}'::jsonb)
      || jsonb_build_object('1',coalesce((ledger.by_generation->>'1')::int,0)+legacy.units*200)
  ) into result from legacy,ledger,w,personal;
  return result;
end
$function$;

revoke all on function public.referral_stats(uuid) from public,anon;
grant execute on function public.referral_stats(uuid) to authenticated;
revoke all on function public.sync_order_referral_commissions() from public,anon,authenticated;


-- Attache le compte au premier parrain connu depuis le lien partagé.
create or replace function public.attach_referral_code(p_code text)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare
  uid uuid := auth.uid();
  phone text;
  sponsor uuid;
  inserted integer := 0;
  v_code text := upper(regexp_replace(coalesce(p_code,''),'[^A-Z0-9]','','g'));
begin
  if uid is null then raise exception 'Connexion requise'; end if;
  if length(v_code) < 6 or length(v_code) > 8 then raise exception 'Code de parrainage invalide'; end if;
  select cp.phone_key into phone from public.client_profiles cp where cp.user_id = uid;
  if phone is null then raise exception 'Compte client introuvable'; end if;
  select cp.user_id into sponsor from public.client_profiles cp where upper(cp.code) = v_code limit 1;
  if sponsor is null then raise exception 'Code de parrainage introuvable'; end if;
  if sponsor = uid then raise exception 'Vous ne pouvez pas vous parrainer vous-même'; end if;
  insert into public.referrals(phone_key,referrer_id) values (phone,sponsor)
  on conflict (phone_key) do nothing;
  get diagnostics inserted = row_count;
  return inserted = 1;
end
$function$;
revoke all on function public.attach_referral_code(text) from public,anon;
grant execute on function public.attach_referral_code(text) to authenticated;
