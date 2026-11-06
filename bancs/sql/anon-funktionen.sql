select p.proname, pg_get_function_identity_arguments(p.oid) args, p.prosecdef sd, p.prorettype::regtype rt,
  has_function_privilege('authenticated', p.oid,'EXECUTE') auth
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and has_function_privilege('anon', p.oid, 'EXECUTE')
order by sd desc, 1;
