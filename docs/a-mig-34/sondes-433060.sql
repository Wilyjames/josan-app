-- =============================================================================
-- sondes-433060.sql — A.mig, 13.11.2026. B5 décision Lohnmanager, 20261113433060 v2
-- (m3/b5-entscheidung-39-1113 @8ed5d81af9, md5 fichier a2903ac531e7abe7cd28905a5f19f74b). LECTURE SEULE.
-- Staging puis prod, M4 seul. Testées sur copie locale PG16 de la prod (c46) : AVANT = c46, APRÈS = c46 + 433060 (2 passages).
-- =============================================================================
-- GARDES (attendu : t|t|t|t|t|t|t — sinon ON NE POSE PAS). cle_neuve_vide = la clé n'est écrite par personne aujourd'hui.
select 'GARDES_433060' as sonde,
  (select count(*) from public.app_state where key in ('state:urlaubkuerzung', 'demo:state:urlaubkuerzung')) = 0 as cle_neuve_vide,
  not exists (select 1 from public.rechte_katalog where recht = 'lohn.urlaubkuerzung_entscheiden')                 as droit_absent,
  not exists (select 1 from public.app_state_lesematrix where grundschluessel = 'state:urlaubkuerzung')            as lesematrix_absente,
  to_regprocedure('public.urlaubkuerzung_garde()') is null                                                         as garde_absente,
  to_regprocedure('public.hat_recht(text)') is not null and to_regprocedure('public.lohnmonat_geschlossen(text, text)') is not null as fonctions_la,
  to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null                                        as angleichen_la,
  exists (select 1 from public.role_permissions where rolle = 'lohn')                                              as role_lohn_existe;

select 'AVANT_433060' as sonde,
  (select count(*) from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal)             as triggers_app_state,
  (select count(*) from pg_trigger where tgrelid = 'public.dokumente_wache_probe'::regclass and not tgisinternal) as triggers_probe;
-- copie locale : 97 | 59

-- APRÈS (attendu : t|51025a585d55c3bf89eb771c3ab81e8e|t|f|f|f|administrator,lohn|t|t|t|t)
select 'APRES_433060' as sonde,
  exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_17_urlaubkuerzung_garde' and tgenabled = 'O') as trigger_ok,
  (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.urlaubkuerzung_garde()'))                    as md5_garde,
  (select prosecdef and proconfig @> array['search_path=public, pg_temp'] from pg_proc where oid = to_regprocedure('public.urlaubkuerzung_garde()')) as definer_path,
  has_function_privilege('anon', to_regprocedure('public.urlaubkuerzung_garde()'), 'execute')                       as anon_exec,
  has_function_privilege('authenticated', to_regprocedure('public.urlaubkuerzung_garde()'), 'execute')              as auth_exec,
  exists (select 1 from pg_proc p cross join lateral aclexplode(p.proacl) a where p.oid = to_regprocedure('public.urlaubkuerzung_garde()') and a.grantee = 0) as public_exec,
  (select string_agg(rolle::text, ',' order by rolle::text) from public.role_permissions where permission = 'lohn.urlaubkuerzung_entscheiden') as roles_droit,
  (select permission = 'lohn.urlaubkuerzung_entscheiden' and scharf from public.app_state_lesematrix where grundschluessel = 'state:urlaubkuerzung') as lesematrix_ok,
  exists (select 1 from public.app_state_schreibmatrix where grundschluessel = 'state:urlaubkuerzung' and bereich = 'lohn') as schreibmatrix_ok,
  (select unentziehbar @> array['master'] from public.rechte_katalog where recht = 'lohn.urlaubkuerzung_entscheiden') as master_inamovible,
  exists (select 1 from pg_trigger where tgrelid = 'public.dokumente_wache_probe'::regclass and tgname like '%urlaubkuerzung%') as probe_alignee;

select 'APRES_433060_CHIFFRES' as sonde,
  (select count(*) from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal)             as triggers_app_state,
  (select count(*) from pg_trigger where tgrelid = 'public.dokumente_wache_probe'::regclass and not tgisinternal) as triggers_probe;
-- ATTENDU : AVANT + 1 | AVANT + 1 (copie locale : 98 | 60).
-- Note : roles_droit peut contenir d'AUTRES rôles si le registre de rôles prod en ajoute plus tard ; à la pose : exactement administrator,lohn.
