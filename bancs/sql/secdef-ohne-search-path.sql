select p.proname, pg_get_function_identity_arguments(p.oid) args
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.prosecdef
 and not exists (select 1 from unnest(coalesce(p.proconfig,'{}')) c where c like 'search_path=%')
order by 1;
