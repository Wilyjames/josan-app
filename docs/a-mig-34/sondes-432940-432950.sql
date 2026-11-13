-- Sondes 20261113432940 + 20261113432950 (D5 wa_ohne, train 39) — A.mig, 13.11.2026. Lecture seule, une fois, par M4 à la pose. Ordre : 432940 puis 432950.
-- md5(prosrc) mitarbeiter_umbenennen : AVANT = 20261112418520 (db6685ab), APRÈS = 432950 (c2fd92bc) ; wa_ohne_umbenennen_karte : 4151c40e.
select 'GARDES_432940_50' as sonde,
  (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.mitarbeiter_umbenennen(text,text,text)')) = 'db6685ab5a03b520545da3ba6cdd6acd' as corps_est_418520,
  to_regprocedure('public.wa_ohne_umbenennen_karte(jsonb,text,text,text)') is null as karte_absente,
  to_regprocedure('public.r33_umbenennen_karte(jsonb,text,text,text)') is not null
    and to_regprocedure('public.namens_schluessel(text)') is not null
    and to_regprocedure('public.app_state_schalter_an(text)') is not null as dependances_la,
  coalesce((select value ->> 'mae:client' from public.app_config where key = 'read_from'), '') <> 'an' as mae_client_pas_an,
  not exists (select 1 from supabase_migrations.schema_migrations where version in ('20261113432940','20261113432950','20261106150500','20261106150700')) as jamais_posees;
select 'AVANT_432940_LIGNE' as sonde,
  (select count(*) from public.app_state_schreibmatrix_ergaenzung where muster = 'state:wa_ohne') as wa_ohne,
  (select recht from public.app_state_schreibmatrix_ergaenzung where muster = 'state:wa') as recht_wa;
select 'APRES_432940_50' as sonde,
  (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.mitarbeiter_umbenennen(text,text,text)')) = 'c2fd92bcac7b10d7bc0eb949e8e29838' as corps_est_432950,
  (select md5(prosrc) = '4151c40e0170611eff4fa7fbc650689f' from pg_proc where oid = to_regprocedure('public.wa_ohne_umbenennen_karte(jsonb,text,text,text)')) as karte_corps,
  to_regprocedure('public.wa_ohne_umbenennen_karte(jsonb,text,text,text)') is not null and not has_function_privilege('anon', to_regprocedure('public.wa_ohne_umbenennen_karte(jsonb,text,text,text)'), 'execute') and not has_function_privilege('authenticated', to_regprocedure('public.wa_ohne_umbenennen_karte(jsonb,text,text,text)'), 'execute') as karte_fermee,
  not has_function_privilege('anon', 'public.mitarbeiter_umbenennen(text,text,text)', 'execute')
    and has_function_privilege('authenticated', 'public.mitarbeiter_umbenennen(text,text,text)', 'execute') as droits_umbenennen_418520,
  exists (select 1 from public.app_state_schreibmatrix_ergaenzung e where e.muster = 'state:wa_ohne'
            and e.recht is not distinct from coalesce((select w.recht from public.app_state_schreibmatrix_ergaenzung w where w.muster = 'state:wa'), e.recht)) as ligne_wa_ohne_meme_droit_que_wa,
  coalesce((select value ->> 'mae:client' from public.app_config where key = 'read_from'), '') <> 'an' as reste_aus,
  (select count(*) from supabase_migrations.schema_migrations where version in ('20261113432940','20261113432950')) = 2 as deux_posees;
