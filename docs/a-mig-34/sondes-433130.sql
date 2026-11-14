-- =============================================================================
-- sondes-433130.sql v1 — A.mig, 14.11.2026 (md5 sans chr(13)). R2 purge (t38r16), 20261113433130 = ex 432790 / ex 432380,
-- corps md5 cbbaebe6 (m3/r2-purge-38-1113, git mv à venir). TRAIN 39. Aucun objet commun avec 433070–433120.
-- LECTURE SEULE. Staging puis prod, M4 seul. Testées sur copie prod post-n°9 + les 8 du 39 (a/train39b-1113 @536a7f2678) : pose ×2 OK.
-- =============================================================================
-- GARDES (attendu : t|789acf8afd7708a0d1f94800f4d18b4b|b5aef54f908bfc5d2b968e093b4de677|ab763235f28e00805d6f85d608246863|t|t|f)
--   BLOQUANT : les 3 md5 de départ (180320 / 432340), fonctions neuves absentes, art 'purge' absent.
select 'GARDES_433130' as sonde,
  (select count(*) from supabase_migrations.schema_migrations where version in ('20261113433130', '20261113432790', '20261113432380')) = 0 as pas_encore_posee,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.s2_aufbewahrung_purgen(boolean,timestamptz)')) as md5_s2,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.audit_kette_pruefen()')) as md5_pruefen,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.audit_kette_reprise_inhalt(uuid,bigint)')) as md5_reprise,
  to_regprocedure('public.audit_kette_siegel_inhalt(text,bigint,bigint)') is null as siegel_absente,
  to_regprocedure('public.audit_kette_purge_kopf(timestamptz)') is null as kopf_absente,
  (select pg_get_constraintdef(oid) like '%purge%' from pg_constraint where conname = 'audit_kette_art_check') as purge_deja;
-- APRÈS (attendu : 775519707e8638e029d179724bcd4d0c|a5a3b4fbe556fe10504270514f71bbf1|bbac75b3d50f3181c9edc38186b1f7ed|30dc8d7789af0c55a5a7f8d2cbbd4800|9ccfac9ff0b88b8abd8b0aeba7a62bb8|t|f|f|f|f|f|f|t|t|N)
--   N = nombre de maillons audit_kette : INCHANGÉ (la migration n'écrit aucune ligne).
select 'APRES_433130' as sonde,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.s2_aufbewahrung_purgen(boolean,timestamptz)')) as md5_s2,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.audit_kette_pruefen()')) as md5_pruefen,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.audit_kette_reprise_inhalt(uuid,bigint)')) as md5_reprise,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.audit_kette_siegel_inhalt(text,bigint,bigint)')) as md5_siegel,
  (select md5(replace(prosrc, chr(13), '')) from pg_proc where oid = to_regprocedure('public.audit_kette_purge_kopf(timestamptz)')) as md5_kopf,
  (select pg_get_constraintdef(oid) like '%purge%' from pg_constraint where conname = 'audit_kette_art_check') as purge_la,
  has_function_privilege('anon', to_regprocedure('public.audit_kette_siegel_inhalt(text,bigint,bigint)'), 'execute') as anon_siegel,
  has_function_privilege('authenticated', to_regprocedure('public.audit_kette_siegel_inhalt(text,bigint,bigint)'), 'execute') as auth_siegel,
  has_function_privilege('anon', to_regprocedure('public.audit_kette_purge_kopf(timestamptz)'), 'execute') as anon_kopf,
  has_function_privilege('authenticated', to_regprocedure('public.audit_kette_purge_kopf(timestamptz)'), 'execute') as auth_kopf,
  has_function_privilege('anon', to_regprocedure('public.s2_aufbewahrung_purgen(boolean,timestamptz)'), 'execute') as anon_s2,
  has_function_privilege('authenticated', to_regprocedure('public.s2_aufbewahrung_purgen(boolean,timestamptz)'), 'execute') as auth_s2,
  has_function_privilege('authenticated', to_regprocedure('public.audit_kette_pruefen()'), 'execute') as auth_pruefen_garde,
  (select count(*) = 0 from public.audit_kette where art = 'purge') as aucun_maillon_purge,
  (select count(*) from public.audit_kette) as maillons;
