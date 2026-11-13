-- Sondes 20261113433010 (E7 k1 : app_state_ma_sitzung + rechte_setzen sous ma:schutz_kontoart, train 39) — A.mig, 13.11.2026. Lecture seule, une fois, par M4.
-- md5(prosrc) AVANT : ma_sitzung = 20261103120000 (4c4065c1), rechte_setzen = 20261028030000 (22e9e4a2) ; APRÈS : 17f17522 / 2e2cdbb6.
select 'GARDES_433010' as sonde,
  (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.app_state_ma_sitzung()')) = '4c4065c15fcadc560c6e2861dbffc03b' as ma_sitzung_est_120000,
  (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.rechte_setzen(jsonb)')) = '22e9e4a2d586932686cc9410647b6dab' as rechte_setzen_est_030000,
  to_regprocedure('public.aktuelle_rollen_enum()') is not null as aktuelle_rollen_enum_la,
  coalesce((select value ->> 'ma:schutz_kontoart' from public.app_config where key = 'read_from'), '') <> 'an' as interrupteur_pas_an,
  not exists (select 1 from supabase_migrations.schema_migrations where version = '20261113433010') as v433010_absente;
select 'APRES_433010' as sonde,
  (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.app_state_ma_sitzung()')) = '17f175227b01b3cc2353a82af6d98ae8' as ma_sitzung_433010,
  (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.rechte_setzen(jsonb)')) = '2e2cdbb6c03e996b4e0ae4d50deebaa7' as rechte_setzen_433010,
  coalesce((select prosecdef from pg_proc where oid = to_regprocedure('public.app_state_ma_sitzung()')), false) and coalesce((select prosecdef from pg_proc where oid = to_regprocedure('public.rechte_setzen(jsonb)')), false) as security_definer,
  not has_function_privilege('anon', to_regprocedure('public.app_state_ma_sitzung()'), 'execute') and not has_function_privilege('authenticated', to_regprocedure('public.app_state_ma_sitzung()'), 'execute')
    and not has_function_privilege('anon', to_regprocedure('public.rechte_setzen(jsonb)'), 'execute') and has_function_privilege('authenticated', to_regprocedure('public.rechte_setzen(jsonb)'), 'execute') as droits_comme_avant,
  coalesce((select value ->> 'ma:schutz_kontoart' from public.app_config where key = 'read_from'), '') <> 'an' as reste_aus,
  exists (select 1 from supabase_migrations.schema_migrations where version = '20261113433010') as v433010_posee;
