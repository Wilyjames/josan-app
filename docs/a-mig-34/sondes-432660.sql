-- Sondes 20261113432660 (hotfix pause, arbzg_tag_befund) — A.mig, 13.11.2026. Lecture seule, à lancer par M4 au moment de la pose.
-- md5(prosrc) : AVANT = corps de 20261113432220 (b56b3da5), APRÈS = corps de 20261113432660 (f70b6369).
-- GARDES_432660 (avant la pose) : toutes vraies, sinon on ne pose pas.
select 'GARDES_432660' as sonde,
  to_regprocedure('public.arbzg_tag_befund(uuid,date)') is not null as fonction_la,
  (select md5(prosrc) = 'b56b3da597b34268f9d01aaa591772dc' from pg_proc where oid = to_regprocedure('public.arbzg_tag_befund(uuid,date)')) as corps_est_432220,
  exists (select 1 from supabase_migrations.schema_migrations where version = '20261113432220') as v432220_posee,
  not exists (select 1 from supabase_migrations.schema_migrations where version = '20261113432660') as v432660_absente,
  (select prosecdef from pg_proc where oid = to_regprocedure('public.arbzg_tag_befund(uuid,date)')) as security_definer;
-- APRES_432660 (après la pose) : toutes vraies.
select 'APRES_432660' as sonde,
  (select md5(prosrc) = 'f70b6369be52ddfb0ed50b09d3636237' from pg_proc where oid = to_regprocedure('public.arbzg_tag_befund(uuid,date)')) as corps_est_432660,
  (select prosecdef from pg_proc where oid = to_regprocedure('public.arbzg_tag_befund(uuid,date)')) as security_definer,
  not has_function_privilege('anon', 'public.arbzg_tag_befund(uuid,date)', 'execute') as anon_sans_droit,
  not has_function_privilege('authenticated', 'public.arbzg_tag_befund(uuid,date)', 'execute') as authenticated_sans_droit,
  exists (select 1 from supabase_migrations.schema_migrations where version = '20261113432660') as v432660_posee;
