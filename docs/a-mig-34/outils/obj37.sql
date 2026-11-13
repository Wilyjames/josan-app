select 'F'::text k, p.oid::regprocedure::text o, md5(p.prosrc) m, coalesce((select string_agg(a, ',' order by a collate "C") from unnest(p.proacl::text[]) a), '') acl, p.prosecdef::text||':'||coalesce(array_to_string(p.proconfig,';'),'') x
  from pg_proc p where p.pronamespace = 'public'::regnamespace
union all
select 'T', c.relname || '.' || t.tgname, md5(pg_get_triggerdef(t.oid)), '', ''
  from pg_trigger t join pg_class c on c.oid = t.tgrelid where c.relnamespace = 'public'::regnamespace and not t.tgisinternal
union all
select 'R', c.relname, c.relrowsecurity::text, coalesce((select string_agg(a, ',' order by a collate "C") from unnest(c.relacl::text[]) a), ''), ''
  from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r','p')
union all
select 'V', c.relname, md5(pg_get_viewdef(c.oid)), coalesce((select string_agg(a, ',' order by a collate "C") from unnest(c.relacl::text[]) a), ''), ''
  from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('v','m')
union all
select 'P', pl.tablename || '.' || pl.policyname, md5(coalesce(pl.qual,'') || '|' || coalesce(pl.with_check,'') || '|' || pl.cmd || '|' || array_to_string(pl.roles,',')), '', ''
  from pg_policies pl where pl.schemaname = 'public'
