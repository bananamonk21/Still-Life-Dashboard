select role_name,
       has_table_privilege(role_name, 'public.still_life_runs', 'SELECT') as raw_read,
       has_table_privilege(role_name, 'public.still_life_runs', 'INSERT') as raw_write,
       has_table_privilege(role_name, 'public.still_life_dashboard_v1', 'SELECT') as summary_read
from (values ('anon'), ('authenticated'), ('service_role')) as roles(role_name);

select * from public.still_life_dashboard_v1 order by mode;

select count(*) as rounds,
       count(*) filter (where result = 'Caught') as caught,
       count(*) filter (where result = 'Escaped') as escapes,
       round(100.0 * count(*) filter (where result = 'Escaped')
             / nullif(count(*), 0), 1) as escape_pct,
       round(avg(seconds) filter (where result = 'Escaped'), 1) as avg_escape_seconds
from public.still_life_runs
where source = 'live';
