-- =============================================================================
-- sondes-432650.sql — A.mig, 13.11.2026. HOTFIX ArbZG GF, règle « au plus 4 jours de suite par personne ET PAR BAUSTELLE »
-- (propriétaire 17:11Z), 20261113432650 (md5 fichier 0fe4aab8, @d66f09b29c). 432640 RETIRÉE (jamais posée).
-- LECTURE SEULE. APRÈS 432610. Staging puis prod. Générée par gen650.py.
-- ATTENDU : GARDES toutes vraies (sinon ON NE POSE PAS). APRÈS : toutes vraies.
-- =============================================================================
select 'GARDES_432650' as sonde,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113432610') = 1 as h432610_posee,
  (select count(*) from supabase_migrations.schema_migrations where version in ('20261113432640', '20261113432650')) = 0 as h432640_432650_absentes,
  (select md5(prosrc) = 'b16dd61c6e7305b380ace2a69c5c81ca' from pg_proc where oid = 'public.arbzg_ausnahme_setzen(uuid,date,text,text)'::regprocedure) as setzen_est_402180,
  (select md5(prosrc) = '6c74a8c328d2a0a8aba6bbe88683d456' from pg_proc where oid = 'public.arbzg_ausnahme_setzen_ref(text,date,text,text)'::regprocedure) as ref_est_432610,
  (select md5(prosrc) = '0e1c964e5a3d4c450621523cb0400b53' from pg_proc where oid = 'public.arbzg_ausnahmen_tage(date,date)'::regprocedure) as tage_est_432610,
  to_regprocedure('public.arbzg_ausnahme_setzen_bs(uuid,date,text,text,text)') is null and to_regprocedure('public.arbzg_ausnahme_setzen_ref_bs(text,date,text,text,text)') is null and to_regprocedure('public.arbzg_ausnahmen_tage_bs(date,date)') is null as fonctions_bs_absentes,
  not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'arbzg_ausnahmen' and column_name = 'baustelle') as colonne_absente;

select 'DIAG_432650' as sonde, (select count(*) from public.arbzg_ausnahmen) as lignes_ausnahmen,
  (select coalesce(max(n), 0) from (select count(*) as n from (select mitarbeiter_id, datum, datum - (dense_rank() over (partition by mitarbeiter_id order by datum))::int as g
     from (select distinct mitarbeiter_id, datum from public.arbzg_ausnahmen) x) y group by mitarbeiter_id, g) z) as plus_longue_suite_sans_baustelle;

select 'APRES_432650' as sonde,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113432650') = 1 as registre,
  exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'arbzg_ausnahmen' and column_name = 'baustelle' and data_type = 'text') as colonne_baustelle,
  (select md5(prosrc) = 'f85a9c685f52d1e0e6df1fa2ad926e1e' and prosecdef and proconfig @> array['search_path=public, pg_temp'] and not has_function_privilege('anon', p.oid, 'execute') and has_function_privilege('authenticated', p.oid, 'execute') and not exists (select 1 from aclexplode(p.proacl) a where a.grantee = 0) from pg_proc p where p.oid = 'public.arbzg_ausnahme_setzen_bs(uuid,date,text,text,text)'::regprocedure) as arbzg_ausnahme_setzen_bs,
  (select md5(prosrc) = '8dd5aec8d2fdbc8aa5e04f7eb77cedda' and prosecdef and proconfig @> array['search_path=public, pg_temp'] and not has_function_privilege('anon', p.oid, 'execute') and has_function_privilege('authenticated', p.oid, 'execute') and not exists (select 1 from aclexplode(p.proacl) a where a.grantee = 0) from pg_proc p where p.oid = 'public.arbzg_ausnahme_setzen_ref_bs(text,date,text,text,text)'::regprocedure) as arbzg_ausnahme_setzen_ref_bs,
  (select md5(prosrc) = 'd3d125444de04fe9d41d228c52eaeb51' and prosecdef and proconfig @> array['search_path=public, pg_temp'] and not has_function_privilege('anon', p.oid, 'execute') and has_function_privilege('authenticated', p.oid, 'execute') and not exists (select 1 from aclexplode(p.proacl) a where a.grantee = 0) from pg_proc p where p.oid = 'public.arbzg_ausnahmen_tage_bs(date,date)'::regprocedure) as arbzg_ausnahmen_tage_bs,
  (select md5(prosrc) = '20ffccf6173049b87e20b828fff91e46' and prosecdef and proconfig @> array['search_path=public, pg_temp'] and not has_function_privilege('anon', p.oid, 'execute') and has_function_privilege('authenticated', p.oid, 'execute') and not exists (select 1 from aclexplode(p.proacl) a where a.grantee = 0) from pg_proc p where p.oid = 'public.arbzg_ausnahme_setzen(uuid,date,text,text)'::regprocedure) as arbzg_ausnahme_setzen,
  (select md5(prosrc) = '6c74a8c328d2a0a8aba6bbe88683d456' from pg_proc where oid = 'public.arbzg_ausnahme_setzen_ref(text,date,text,text)'::regprocedure) as ref_inchangee,
  (select md5(prosrc) = '0e1c964e5a3d4c450621523cb0400b53' from pg_proc where oid = 'public.arbzg_ausnahmen_tage(date,date)'::regprocedure) as tage_inchangee;

