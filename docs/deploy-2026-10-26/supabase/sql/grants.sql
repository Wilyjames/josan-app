select p.proname, pg_get_function_identity_arguments(p.oid) args, p.prosecdef secdef,
 (p.prorettype='trigger'::regtype) trg, p.prorettype::regtype::text ret, l.lanname lang,
 has_function_privilege('anon',p.oid,'EXECUTE') anon,
 has_function_privilege('authenticated',p.oid,'EXECUTE') auth,
 exists(select 1 from aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) a where a.grantee=0 and a.privilege_type='EXECUTE') pub,
 pg_get_userbyid(p.proowner) owner
from pg_proc p join pg_namespace n on n.oid=p.pronamespace join pg_language l on l.oid=p.prolang
where n.nspname='public' and p.prokind='f' order by 1,2;
