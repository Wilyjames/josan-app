-- =============================================================================
-- sondes-432670.sql v2 — A.mig, 13.11.2026 (garde fuelreq corrigée, voir GARDES). HOTFIX Tankanfrage, 20261113432670 (md5 fichier 3c7adfea, @a86b709cc5).
-- LECTURE SEULE. Staging puis prod. M4 seul. Ordre : après 432230 (posée) ; indépendante des hotfix ArbZG.
-- ATTENDU : GARDES toutes vraies (sinon ON NE POSE PAS). APRÈS : toutes vraies,
--  ET regle_aus_md5 (APRÈS) = regle_md5 (AVANT) : la règle d'aujourd'hui est gardée MOT POUR MOT sous AUS.
-- =============================================================================
select 'GARDES_432670' as sonde,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113432230') = 1 as h432230_posee,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113432670') = 0 as pas_encore_posee,
  to_regprocedure('public.kraftstoff_schicht_neu_garde()') is null as garde_absente,
  not exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_15u_kraftstoff_schicht_neu') as trigger_absent,
  (select position('20261111429300 C1' in pg_get_functiondef(to_regprocedure('public.app_state_ma_pruefen(jsonb, jsonb, jsonb, text, text, jsonb)'))) > 0) as forme_schalter_la,
  -- v2 (13.11 22:3xZ) : l'ancienne garde « fuelreq_regle_la_sans_schalter » était FAUSSE (ma faute) : depuis 432230,
  -- teile.anfragen est DÉJÀ un schalter (kraftstoff:ma_nachtraeglich). 432670 l'emboîte mot pour mot : c'est voulu.
  -- La vraie question : la partie anfragen existe ET n'est pas encore le schalter kraftstoff:anfrage_korrektur.
  (select s.regel #> '{teile,anfragen}' is not null
          and coalesce(s.regel #>> '{teile,anfragen,schalter}', '') <> 'kraftstoff:anfrage_korrektur'
     from public.app_state_ma_schreibregel s where s.muster = 'state:fuelreq') as fuelreq_anfragen_pas_encore_korrektur,
  coalesce((select c.value ->> 'kraftstoff:anfrage_korrektur' from public.app_config c where c.key = 'read_from'), 'absente') <> 'ein' as interrupteur_pas_ein;

select 'AVANT_432670' as sonde,
  (select md5((s.regel #> '{teile,anfragen}')::text) from public.app_state_ma_schreibregel s where s.muster = 'state:fuelreq') as regle_md5,
  (select count(*) from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal) as triggers_app_state,
  (select count(*) from pg_trigger where tgrelid = 'public.dokumente_wache_probe'::regclass and not tgisinternal) as triggers_probe;

select 'APRES_432670' as sonde,
  (select count(*) from supabase_migrations.schema_migrations where version = '20261113432670') = 1 as registre,
  (select md5(prosrc) = 'ce754b03e05bd986fe2cab83db82cd6c' and prosecdef and proconfig @> array['search_path=public, pg_temp'] from pg_proc where oid = to_regprocedure('public.kraftstoff_schicht_neu_garde()')) as garde_corps_definer,
  to_regprocedure('public.kraftstoff_schicht_neu_garde()') is not null and not has_function_privilege('anon', to_regprocedure('public.kraftstoff_schicht_neu_garde()'), 'execute') and not has_function_privilege('authenticated', to_regprocedure('public.kraftstoff_schicht_neu_garde()'), 'execute')
    and not exists (select 1 from pg_proc p cross join lateral aclexplode(p.proacl) a where p.oid = to_regprocedure('public.kraftstoff_schicht_neu_garde()') and a.grantee = 0) as garde_sans_execute,
  (select tgenabled = 'O' and pg_get_triggerdef(oid) ilike '%BEFORE INSERT OR UPDATE OF value ON public.app_state%' and pg_get_triggerdef(oid) ilike '%demo:state:fuelreq%'
     from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_15u_kraftstoff_schicht_neu') as trigger_ok,
  (select s.regel #>> '{teile,anfragen,form}' = 'schalter' and s.regel #>> '{teile,anfragen,schalter}' = 'kraftstoff:anfrage_korrektur'
     and s.regel #> '{teile,anfragen,ein,regeln,0}' = s.regel #> '{teile,anfragen,aus}'
     from public.app_state_ma_schreibregel s where s.muster = 'state:fuelreq') as schalter_pose,
  exists (select 1 from pg_trigger where tgrelid = 'public.dokumente_wache_probe'::regclass and tgname = 'probe_trg_15u_kraftstoff_schicht_neu') as probe_alignee,
  coalesce((select c.value ->> 'kraftstoff:anfrage_korrektur' from public.app_config c where c.key = 'read_from'), 'absente') <> 'ein' as reste_aus;

select 'APRES_432670_CHIFFRES' as sonde,
  (select md5((s.regel #> '{teile,anfragen,aus}')::text) from public.app_state_ma_schreibregel s where s.muster = 'state:fuelreq') as regle_aus_md5,
  (select count(*) from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal) as triggers_app_state,
  (select count(*) from pg_trigger where tgrelid = 'public.dokumente_wache_probe'::regclass and not tgisinternal) as triggers_probe;
-- ATTENDU : regle_aus_md5 = regle_md5 d'AVANT ; triggers_app_state = AVANT + 1 ; triggers_probe = AVANT + 1.

-- v2 : l'EMBOÎTEMENT (lecture seule). ATTENDU APRÈS : t|t|t
--  (AUS de anfrage_korrektur = l'ancien schalter ma_nachtraeglich entier ; ein = oder[ce même schalter, correction]).
select 'APRES_432670_EMBOITE' as sonde,
  (select s.regel #>> '{teile,anfragen,aus,schalter}' = 'kraftstoff:ma_nachtraeglich' from public.app_state_ma_schreibregel s where s.muster = 'state:fuelreq') as aus_est_ma_nachtraeglich,
  (select s.regel #>> '{teile,anfragen,ein,form}' = 'oder' and jsonb_array_length(s.regel #> '{teile,anfragen,ein,regeln}') = 2 from public.app_state_ma_schreibregel s where s.muster = 'state:fuelreq') as ein_oder_2,
  (select md5((s.regel #> '{teile,anfragen,aus}')::text) = '99d21f2a0ef99179b1dacdabc417f119' from public.app_state_ma_schreibregel s where s.muster = 'state:fuelreq') as aus_md5_99d21f2a;
-- Matrice du moteur (copie locale de la prod, app_state_ma_pruefen 20261111429300 C1, récursif) — anfrage_korrektur/ma_nachtraeglich :
--   correction fahrten (offen, à soi) : aus/aus NON  aus/ein NON  ein/aus OK  ein/ein OK
--   nachtraeglich                       : aus/aus NON  aus/ein OK   ein/aus NON ein/ein OK
--   demande neuve                       : OK partout ; autre MA / genehmigt : NON partout.
--   aus/* = exactement le résultat SANS 432670 (testé avant/après sur la même base).

