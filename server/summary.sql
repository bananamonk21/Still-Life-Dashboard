begin;
create view public.still_life_dashboard_v1
with (security_invoker = true) as
select mode,
       count(*) as rounds,
       count(*) filter (where result = 'Escaped') as escapes,
       coalesce(sum(seconds) filter (where result = 'Escaped'), 0) as escape_seconds,
       count(*) filter (where result = 'Caught' and scanned = 0) as caught_0,
       count(*) filter (where result = 'Caught' and scanned = 1) as caught_1,
       count(*) filter (where result = 'Caught' and scanned = 2) as caught_2
from public.still_life_runs
where source = 'live'
group by mode;

revoke all on public.still_life_dashboard_v1 from public, anon, authenticated;
grant select on public.still_life_dashboard_v1 to service_role;
commit;
