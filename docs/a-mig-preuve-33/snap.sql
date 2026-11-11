select 'F '||n.nspname||'.'||p.proname||'('||pg_get_function_identity_arguments(p.oid)||') src='||md5(p.prosrc)||' def='||p.prosecdef||' cfg='||coalesce(array_to_string(p.proconfig,','),'')||' acl='||coalesce(p.proacl::text,'') from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in ('public','auth','storage')
union all select 'P '||schemaname||'.'||tablename||'.'||policyname||' '||cmd||' '||permissive||' '||roles::text||' q='||md5(coalesce(qual,''))||' w='||md5(coalesce(with_check,'')) from pg_policies
union all select 'T '||n.nspname||'.'||c.relname||' k='||c.relkind::text||' rls='||c.relrowsecurity||' acl='||coalesce(c.relacl::text,'') from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','storage') and c.relkind in ('r','p','v','m')
union all select 'G '||tgrelid::regclass||'.'||tgname||' '||md5(pg_get_triggerdef(t.oid)) from pg_trigger t where not tgisinternal
union all select 'R '||rolle||' '||permission from public.role_permissions
union all select 'C '||key||' '||md5(value::text) from public.app_config
union all select 'L '||grundschluessel||' '||permission||' '||scharf from public.app_state_lesematrix
union all select 'K '||tabelle||' '||klasse from public.tabellen_klassen
order by 1;
