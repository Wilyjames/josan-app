select c.relname, c.relkind, c.relrowsecurity rls,
 concat_ws(',', case when has_table_privilege('authenticated', c.oid, 'SELECT') then 'S' end, case when has_table_privilege('authenticated', c.oid, 'INSERT') then 'I' end,
 case when has_table_privilege('authenticated', c.oid, 'UPDATE') then 'U' end, case when has_table_privilege('authenticated', c.oid, 'DELETE') then 'D' end) privs,
 case when c.relkind='v' then coalesce((select 'secinv' from unnest(c.reloptions) o where o like 'security_invoker=true'),'OWNER') end vmode
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relkind in ('r','p','v','m')
 and (has_table_privilege('authenticated', c.oid, 'SELECT') or has_table_privilege('authenticated', c.oid, 'INSERT') or has_table_privilege('authenticated', c.oid, 'UPDATE') or has_table_privilege('authenticated', c.oid, 'DELETE'))
 and (c.relkind<>'r' and c.relkind<>'p' or not c.relrowsecurity)
order by 1;
