-- tables/vues lisibles par anon
select c.relname, c.relkind, c.relrowsecurity rls,
 has_table_privilege('anon', c.oid, 'SELECT') sel, has_table_privilege('anon', c.oid, 'INSERT') ins,
 has_table_privilege('anon', c.oid, 'UPDATE') upd, has_table_privilege('anon', c.oid, 'DELETE') del,
 (select string_agg(polname||':'||polcmd::text||':'||array_to_string(array(select rolname from pg_roles where oid=any(polroles)),','),' ; ') from pg_policy where polrelid=c.oid and (0=any(polroles) or (select oid from pg_roles where rolname='anon')=any(polroles))) anonpol
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relkind in ('r','p','v','m')
 and (has_table_privilege('anon', c.oid, 'SELECT') or has_table_privilege('anon', c.oid, 'INSERT') or has_table_privilege('anon', c.oid, 'UPDATE') or has_table_privilege('anon', c.oid, 'DELETE'))
order by 1;
