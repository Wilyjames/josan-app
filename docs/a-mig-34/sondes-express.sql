-- =============================================================================
-- sondes-express.sql v1 — A.mig (jumelle M2.mig-a), 12.11.2026 17:35Z. LECTURE SEULE.
-- EXPRESS après le 35 (décision M2 17:26Z) : 20261112431340  (431350 pas encore rendue :
-- cette sonde sera RÉGÉNÉRÉE quand elle aura son OUI ; ne pas l'éditer à la main).
-- Base : prod = 34 + 431220 + le 35 COMPLET (FILE-35 v3, 52). Attendus calculés sur PG16 (prod fidèle p34d).
-- 2 objets : F = fonction (md5(prosrc) + proacl), T = déclencheur, R = table, P = policy (qual|with_check + rôles).
-- AVANT la pose : AVANT → ecarts 0. APRÈS : APRES → ecarts 0, registre 1/1, app_state = 97 (aucun déclencheur).
-- Pose de 431340 SEULE : seule la requête APRES s'applique ; l'interrupteur dokumente:ketten_filter_vorher reste AUS.
-- =============================================================================
-- AVANT (après le 35)
with soll(k, o, m, acl) as (values
  ('F', 'dokumente_ketten_der_ids(text[])', '8d31f670f719c7a956a6f3bdc8cbbe75', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'dokumente_ketten_filter_vorher_an()', null, null)
), ist as (
  select 'F'::text k, p.oid::regprocedure::text o, md5(p.prosrc) m, coalesce(array_to_string(p.proacl, ','), '') acl
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'
  union all
  select 'T', c.relname || '.' || t.tgname, md5(pg_get_triggerdef(t.oid)), ''
    from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and not t.tgisinternal
  union all
  select 'R', c.relname, c.relrowsecurity::text, coalesce(array_to_string(c.relacl, ','), '')
    from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r'
  union all
  select 'P', c.relname || '.' || pol.polname,
         md5(coalesce(pg_get_expr(pol.polqual, pol.polrelid), '') || '|' || coalesce(pg_get_expr(pol.polwithcheck, pol.polrelid), '')),
         pol.polroles::text
    from pg_policy pol join pg_class c on c.oid = pol.polrelid
)
select 'AVANT' as sonde,
       count(*) filter (where s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) as ok,
       count(*) filter (where not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl))) as ecarts,
       string_agg(case when not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) then s.k || ':' || s.o end, ' ; ') as liste
  from soll s left join ist i on i.k = s.k and i.o = s.o;

-- APRES (après l express)
with soll(k, o, m, acl) as (values
  ('F', 'dokumente_ketten_der_ids(text[])', '8804b246a8fcbb7ee92d519599878d9f', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'dokumente_ketten_filter_vorher_an()', '6ad653d77023d6eef057aa6a9d8c8b66', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres')
), ist as (
  select 'F'::text k, p.oid::regprocedure::text o, md5(p.prosrc) m, coalesce(array_to_string(p.proacl, ','), '') acl
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'
  union all
  select 'T', c.relname || '.' || t.tgname, md5(pg_get_triggerdef(t.oid)), ''
    from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and not t.tgisinternal
  union all
  select 'R', c.relname, c.relrowsecurity::text, coalesce(array_to_string(c.relacl, ','), '')
    from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r'
  union all
  select 'P', c.relname || '.' || pol.polname,
         md5(coalesce(pg_get_expr(pol.polqual, pol.polrelid), '') || '|' || coalesce(pg_get_expr(pol.polwithcheck, pol.polrelid), '')),
         pol.polroles::text
    from pg_policy pol join pg_class c on c.oid = pol.polrelid
)
select 'APRES' as sonde,
       count(*) filter (where s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) as ok,
       count(*) filter (where not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl))) as ecarts,
       string_agg(case when not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) then s.k || ':' || s.o end, ' ; ') as liste
  from soll s left join ist i on i.k = s.k and i.o = s.o;

-- registre
select 'REGISTRE' as sonde, count(*) as inscrites, 1 as attendues
  from supabase_migrations.schema_migrations where version in ('20261112431340');
select 'APP_STATE_TRIGGER' as sonde, count(*) as n
  from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal;
-- interrupteur : doit rester absent (AUS) après la pose
select 'INTERRUPTEUR' as sonde, (select c.value ->> 'dokumente:ketten_filter_vorher' from public.app_config c where c.key = 'read_from') as valeur;
