-- Sondes 20261113432920 v2 (D3 koord T1, porte C15 e18_01, train 39) — A.mig, 13.11.2026. Lecture seule, une fois, par M4 à la pose.
-- md5(prosrc) c15_e18_garde : AVANT = 20261031160200 (9de3403b), APRÈS = 432920 v2 (b392e81d) ; koord_t1_urteil : ea1f7b6a.
select 'GARDES_432920' as sonde,
  (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.c15_e18_garde()')) = '9de3403b17c58133d1317ebba924ff50' as corps_est_160200,
  to_regprocedure('public.koord_t1_urteil(text,text,text,text)') is null as urteil_absent,
  to_regprocedure('public.c15_tuer_zu(text)') is not null as c15_tuer_zu_la,
  not exists (select 1 from public.app_state_c15_schalter where tuer = 'e18_01') as porte_absente,
  not exists (select 1 from supabase_migrations.schema_migrations where version = '20261113432920') as v432920_absente;
select 'APRES_432920' as sonde,
  (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.c15_e18_garde()')) = 'b392e81d52d9adf1679dcaa7d18950bb' as corps_v2,
  (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.koord_t1_urteil(text,text,text,text)')) = 'ea1f7b6ac1f0fdcefe593b49192a3f6e' as urteil_corps,
  coalesce((select prosecdef from pg_proc where oid = to_regprocedure('public.koord_t1_urteil(text,text,text,text)')), false) as security_definer,
  to_regprocedure('public.koord_t1_urteil(text,text,text,text)') is not null and not has_function_privilege('anon', to_regprocedure('public.koord_t1_urteil(text,text,text,text)'), 'execute') and not has_function_privilege('authenticated', to_regprocedure('public.koord_t1_urteil(text,text,text,text)'), 'execute') as urteil_ferme,
  exists (select 1 from public.app_state_c15_schalter where tuer = 'e18_01' and scharf = false) as porte_aus,
  exists (select 1 from supabase_migrations.schema_migrations where version = '20261113432920') as v432920_posee;
