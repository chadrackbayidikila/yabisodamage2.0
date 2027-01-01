create or replace function public.dashboard_stats_history()
returns table(year integer, kind text, total bigint)
language sql
stable
set search_path = ''
as $$
  with yearly as (
    select extract(year from s.day)::integer as year,
      s.kind,
      count(distinct case when s.kind = 'order' then s.id::text else s.visitor::text end) as total
    from public.site_events s
    where s.kind in ('order', 'visit', 'install')
    group by extract(year from s.day)::integer, s.kind
  ),
  all_time as (
    select 0::integer as year, s.kind,
      count(distinct case when s.kind = 'order' then s.id::text else s.visitor::text end) as total
    from public.site_events s
    where s.kind in ('order', 'visit', 'install')
    group by s.kind
  )
  select * from yearly
  union all
  select * from all_time;
$$;
revoke all on function public.dashboard_stats_history() from public, anon;
grant execute on function public.dashboard_stats_history() to authenticated;