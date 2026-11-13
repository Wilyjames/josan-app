-- =============================================================================
-- sondes-432610.sql — A.mig, 13.11.2026. HOTFIX ArbZG GF, 20261113432610 (md5 fichier d91d829a, @636abf1f21).
-- LECTURE SEULE. Posée APRÈS la FILE-37 v11 (24). Staging puis prod. Générée par gen.py : ne pas éditer à la main.
-- ATTENDU : GARDES toutes vraies (sinon ON NE POSE PAS). APRÈS : toutes vraies.
-- md5 des corps : prosrc entre les $$ du fichier (sans CR).
-- =============================================================================
select 'GARDES_432610' as sonde,
  (select count(*) from supabase_migrations.schema_migrations where version in ('20261111109000','20261111420400','20261111421500','20261111429860','20261111429900','20261111429950','20261112418650','20261112431100','20261112431110','20261112431120','20261112431320','20261112431400','20261113432220','20261113432230','20261113432240','20261113432250','20261113432270','20261113432280','20261113432290','20261113432310','20261113432340','20261113432390','20261113432400','20261113432560')) = 24 as file37_v11_posee,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113432610') = 0 as pas_encore_posee,
  to_regprocedure('public.arbzg_ausnahme_setzen_ref(text,date,text,text)') is null and to_regprocedure('public.arbzg_ausnahmen_tage(date,date)') is null as fonctions_absentes,
  (select md5(prosrc) = 'b16dd61c6e7305b380ace2a69c5c81ca' and prosecdef from pg_proc where oid = 'public.arbzg_ausnahme_setzen(uuid,date,text,text)'::regprocedure) as appelee_402180_intacte,
  to_regprocedure('public.hat_recht(text)') is not null as hat_recht_la,
  to_regclass('public.arbzg_ausnahmen') is not null as table_ausnahmen_la,
  exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'mitarbeiter' and column_name = 'source_key') as source_key_la;

select 'APRES_432610' as sonde,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113432610') = 1 as registre,
  (select md5(prosrc) = '6c74a8c328d2a0a8aba6bbe88683d456' and prosecdef and proconfig @> array['search_path=public, pg_temp'] from pg_proc where oid = 'public.arbzg_ausnahme_setzen_ref(text,date,text,text)'::regprocedure) as ref_corps_definer,
  (select md5(prosrc) = '0e1c964e5a3d4c450621523cb0400b53' and prosecdef and provolatile = 's' and proconfig @> array['search_path=public, pg_temp'] from pg_proc where oid = 'public.arbzg_ausnahmen_tage(date,date)'::regprocedure) as tage_corps_definer,
  not has_function_privilege('anon', 'public.arbzg_ausnahme_setzen_ref(text,date,text,text)', 'execute') and not has_function_privilege('anon', 'public.arbzg_ausnahmen_tage(date,date)', 'execute') as anon_refuse,
  has_function_privilege('authenticated', 'public.arbzg_ausnahme_setzen_ref(text,date,text,text)', 'execute') and has_function_privilege('authenticated', 'public.arbzg_ausnahmen_tage(date,date)', 'execute') as authenticated_ok,
  (select bool_and(not coalesce(a.grantee = 0, false)) from pg_proc p cross join lateral aclexplode(p.proacl) a where p.oid in ('public.arbzg_ausnahme_setzen_ref(text,date,text,text)'::regprocedure, 'public.arbzg_ausnahmen_tage(date,date)'::regprocedure)) as public_refuse,
  (select md5(prosrc) = 'b16dd61c6e7305b380ace2a69c5c81ca' from pg_proc where oid = 'public.arbzg_ausnahme_setzen(uuid,date,text,text)'::regprocedure) as appelee_402180_intacte;

