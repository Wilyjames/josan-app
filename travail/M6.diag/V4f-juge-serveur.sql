-- =============================================================================
--  V4.f (16.11.2026, DIAG) — JUGES SERVEUR de la vague paie V4 (33 clés read_from).
--  À jouer au STAGING, APRÈS la pose de V4 (posée 16:44:26Z), par le coordinateur.
--  LECTURE SEULE : des SELECT ; les juges de session sont dans une transaction
--  ANNULÉE (begin … rollback). Rien n'est écrit, la carte n'est pas touchée.
--  Source : code 8b2c35a640, banc m6/diag-v4f-1116 (src/__tests__/v4f/).
--  Les <UUID_…> sont des comptes de TEST qui EXISTENT au staging, à remplacer
--  (un UUID non remplacé fait échouer la requête : c'est voulu).
--
--  RÉPARTITION : les 33 clés (31 « lohn: », 2 « zeitbefund: ») ne sont lues par
--  AUCUN objet SQL au code 8b2c35a640 (aucune fonction, policy, vue, trigger).
--  Le juge central est donc J2 : la même preuve, sur la base RÉELLE du staging.
--  Edge : ks-schaetz-waechter lit la carte en base, mais sa règle n'appelle aucun
--  calcul de paie (épinglé par le banc client ④) ; C, A et ⑦ y restent AUS.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- J0 · EXISTENCE. Attendu : 3 lignes « ok ».
-- -----------------------------------------------------------------------------
select f.sig, case when to_regprocedure(f.sig) is null then 'fehlt' else 'ok' end as stand
  from (values ('public.app_state_lesbar(text)'), ('public.app_state_schreibbar(text)'),
               ('public.app_state_dispo_schreib_urteil(text)')) f(sig);

-- -----------------------------------------------------------------------------
-- J1 · LA CARTE. Attendu : 0 ligne (les 33 clés valent « an »), puis 650 clés.
-- -----------------------------------------------------------------------------
with v4(k) as (values
    ('lohn:abzug_verfuegbar_altformat'),
    ('lohn:azk_vormonat_monat_zu'),
    ('lohn:buero_fixgehalt_unbezahlt'),
    ('lohn:buero_kondition_datiert'),
    ('lohn:entscheide_1111_azk_konto'),
    ('lohn:entscheide_1111_beginn_ende'),
    ('lohn:entscheide_1111_lohngruppe_vertrag'),
    ('lohn:entscheide_1111_nz6h'),
    ('lohn:entscheide_1111_uhrzeit'),
    ('lohn:entscheide_1111_vma999_okt'),
    ('lohn:entscheide_1111_werkstudent_okt'),
    ('lohn:glocken_nur_lohn'),
    ('lohn:grundlohn_je_satz'),
    ('lohn:lnw_bis_2400'),
    ('lohn:lnw_zuschlaege_wie_paie'),
    ('lohn:minuten_seit_basis_berlin'),
    ('lohn:nachweis_feiertag_unbezahlte_schicht'),
    ('lohn:nachweis_feiertag_vertrag_am'),
    ('lohn:nachweis_pause_gelebt'),
    ('lohn:nachweis_pdf_azk_folgemonat'),
    ('lohn:nachweis_verlauf_feiertage_berechnet'),
    ('lohn:nachweis_zuschlag_vertrag_tag'),
    ('lohn:netminutes_24h_null'),
    ('lohn:pruefassistent_mineurs'),
    ('lohn:rentabilitaet_wie_paie'),
    ('lohn:uez_je_tag'),
    ('lohn:urlaubsentgelt_nur_bezahlt'),
    ('lohn:vertrag_verlauf_nachtrag'),
    ('lohn:vertragwechsel_rueckwirkend'),
    ('lohn:wartezeit_krank_baustelle'),
    ('lohn:wochenstunden_vertrag_am'),
    ('zeitbefund:abrechnung_ohne_sid'),
    ('zeitbefund:ist_folgt_person')
)
select v4.k, c.value -> v4.k as wert
  from v4 cross join (select value from public.app_config where key = 'read_from') c
 where (c.value ->> v4.k) is distinct from 'an';
select count(*) as schluessel from public.app_config c, jsonb_object_keys(c.value) where c.key = 'read_from';   -- attendu 650

-- -----------------------------------------------------------------------------
-- J2 · AUCUN OBJET SQL NE LIT UNE DES 33 CLÉS. Attendu : 0 ligne.
--      (fonctions de tous les schémas non système, policies, vues, triggers)
-- -----------------------------------------------------------------------------
with v4(k) as (values
    ('lohn:abzug_verfuegbar_altformat'),
    ('lohn:azk_vormonat_monat_zu'),
    ('lohn:buero_fixgehalt_unbezahlt'),
    ('lohn:buero_kondition_datiert'),
    ('lohn:entscheide_1111_azk_konto'),
    ('lohn:entscheide_1111_beginn_ende'),
    ('lohn:entscheide_1111_lohngruppe_vertrag'),
    ('lohn:entscheide_1111_nz6h'),
    ('lohn:entscheide_1111_uhrzeit'),
    ('lohn:entscheide_1111_vma999_okt'),
    ('lohn:entscheide_1111_werkstudent_okt'),
    ('lohn:glocken_nur_lohn'),
    ('lohn:grundlohn_je_satz'),
    ('lohn:lnw_bis_2400'),
    ('lohn:lnw_zuschlaege_wie_paie'),
    ('lohn:minuten_seit_basis_berlin'),
    ('lohn:nachweis_feiertag_unbezahlte_schicht'),
    ('lohn:nachweis_feiertag_vertrag_am'),
    ('lohn:nachweis_pause_gelebt'),
    ('lohn:nachweis_pdf_azk_folgemonat'),
    ('lohn:nachweis_verlauf_feiertage_berechnet'),
    ('lohn:nachweis_zuschlag_vertrag_tag'),
    ('lohn:netminutes_24h_null'),
    ('lohn:pruefassistent_mineurs'),
    ('lohn:rentabilitaet_wie_paie'),
    ('lohn:uez_je_tag'),
    ('lohn:urlaubsentgelt_nur_bezahlt'),
    ('lohn:vertrag_verlauf_nachtrag'),
    ('lohn:vertragwechsel_rueckwirkend'),
    ('lohn:wartezeit_krank_baustelle'),
    ('lohn:wochenstunden_vertrag_am'),
    ('zeitbefund:abrechnung_ohne_sid'),
    ('zeitbefund:ist_folgt_person')
)
select v4.k, x.objet
  from v4 cross join lateral (
    select 'fn ' || p.oid::regprocedure::text as objet
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname not in ('pg_catalog', 'information_schema') and p.prosrc like '%' || v4.k || '%'
    union all
    select 'policy ' || pol.polname || ' on ' || pol.polrelid::regclass::text
      from pg_policy pol
     where coalesce(pg_get_expr(pol.polqual, pol.polrelid), '') || coalesce(pg_get_expr(pol.polwithcheck, pol.polrelid), '') like '%' || v4.k || '%'
    union all
    select 'view ' || schemaname || '.' || viewname from pg_views
     where schemaname not in ('pg_catalog', 'information_schema') and definition like '%' || v4.k || '%'
    union all
    select 'trigger ' || t.tgname || ' on ' || t.tgrelid::regclass::text
      from pg_trigger t where not t.tgisinternal and pg_get_triggerdef(t.oid) like '%' || v4.k || '%'
  ) x;

-- -----------------------------------------------------------------------------
-- J3 · TÉMOIN : la même recherche TROUVE une clé que le serveur lit vraiment.
--      Attendu : n > 0 (sinon J2 ne prouve rien).
-- -----------------------------------------------------------------------------
select count(*) as n from pg_proc where prosrc like '%stunden_ohne_plan_write%';

-- -----------------------------------------------------------------------------
-- J4 · DE SESSION, sous la carte posée — chaque profil dans UNE transaction annulée.
--      Attendu : aucune ERREUR ; les verdicts sont ceux d'avant la pose (J2 dit
--      qu'aucun d'eux ne lit une clé V4). À garder comme photo pour V4.g (prod).
--      Rôles : material, lnb, einsatzleiter, teamleiter, lohn, verwaltung, chefin, master.
-- -----------------------------------------------------------------------------
begin;
select set_config('request.jwt.claims', json_build_object('sub', '<UUID_material>', 'role', 'authenticated')::text, true);
set local role authenticated;
select 'material' as profil, k.key, public.app_state_lesbar(k.key) as lesbar, public.app_state_schreibbar(k.key) as schreibbar
  from (values ('state:lohn'), ('state:lohnabzuege'), ('state:zeitbefunde'), ('state:abschluss'), ('state:buero'),
               ('state:antraege'), ('state:ist'), ('state:lohnklaerung'), ('app:stammdaten'), ('state:wa_ohne')) k(key);
rollback;
begin;
select set_config('request.jwt.claims', json_build_object('sub', '<UUID_lnb>', 'role', 'authenticated')::text, true);
set local role authenticated;
select 'lnb' as profil, k.key, public.app_state_lesbar(k.key) as lesbar, public.app_state_schreibbar(k.key) as schreibbar
  from (values ('state:lohn'), ('state:lohnabzuege'), ('state:zeitbefunde'), ('state:abschluss'), ('state:buero'),
               ('state:antraege'), ('state:ist'), ('state:lohnklaerung'), ('app:stammdaten'), ('state:wa_ohne')) k(key);
rollback;
begin;
select set_config('request.jwt.claims', json_build_object('sub', '<UUID_einsatzleiter>', 'role', 'authenticated')::text, true);
set local role authenticated;
select 'einsatzleiter' as profil, k.key, public.app_state_lesbar(k.key) as lesbar, public.app_state_schreibbar(k.key) as schreibbar
  from (values ('state:lohn'), ('state:lohnabzuege'), ('state:zeitbefunde'), ('state:abschluss'), ('state:buero'),
               ('state:antraege'), ('state:ist'), ('state:lohnklaerung'), ('app:stammdaten'), ('state:wa_ohne')) k(key);
rollback;
begin;
select set_config('request.jwt.claims', json_build_object('sub', '<UUID_teamleiter>', 'role', 'authenticated')::text, true);
set local role authenticated;
select 'teamleiter' as profil, k.key, public.app_state_lesbar(k.key) as lesbar, public.app_state_schreibbar(k.key) as schreibbar
  from (values ('state:lohn'), ('state:lohnabzuege'), ('state:zeitbefunde'), ('state:abschluss'), ('state:buero'),
               ('state:antraege'), ('state:ist'), ('state:lohnklaerung'), ('app:stammdaten'), ('state:wa_ohne')) k(key);
rollback;
begin;
select set_config('request.jwt.claims', json_build_object('sub', '<UUID_lohn>', 'role', 'authenticated')::text, true);
set local role authenticated;
select 'lohn' as profil, k.key, public.app_state_lesbar(k.key) as lesbar, public.app_state_schreibbar(k.key) as schreibbar
  from (values ('state:lohn'), ('state:lohnabzuege'), ('state:zeitbefunde'), ('state:abschluss'), ('state:buero'),
               ('state:antraege'), ('state:ist'), ('state:lohnklaerung'), ('app:stammdaten'), ('state:wa_ohne')) k(key);
rollback;
begin;
select set_config('request.jwt.claims', json_build_object('sub', '<UUID_verwaltung>', 'role', 'authenticated')::text, true);
set local role authenticated;
select 'verwaltung' as profil, k.key, public.app_state_lesbar(k.key) as lesbar, public.app_state_schreibbar(k.key) as schreibbar
  from (values ('state:lohn'), ('state:lohnabzuege'), ('state:zeitbefunde'), ('state:abschluss'), ('state:buero'),
               ('state:antraege'), ('state:ist'), ('state:lohnklaerung'), ('app:stammdaten'), ('state:wa_ohne')) k(key);
rollback;
begin;
select set_config('request.jwt.claims', json_build_object('sub', '<UUID_chefin>', 'role', 'authenticated')::text, true);
set local role authenticated;
select 'chefin' as profil, k.key, public.app_state_lesbar(k.key) as lesbar, public.app_state_schreibbar(k.key) as schreibbar
  from (values ('state:lohn'), ('state:lohnabzuege'), ('state:zeitbefunde'), ('state:abschluss'), ('state:buero'),
               ('state:antraege'), ('state:ist'), ('state:lohnklaerung'), ('app:stammdaten'), ('state:wa_ohne')) k(key);
rollback;
begin;
select set_config('request.jwt.claims', json_build_object('sub', '<UUID_master>', 'role', 'authenticated')::text, true);
set local role authenticated;
select 'master' as profil, k.key, public.app_state_lesbar(k.key) as lesbar, public.app_state_schreibbar(k.key) as schreibbar
  from (values ('state:lohn'), ('state:lohnabzuege'), ('state:zeitbefunde'), ('state:abschluss'), ('state:buero'),
               ('state:antraege'), ('state:ist'), ('state:lohnklaerung'), ('app:stammdaten'), ('state:wa_ohne')) k(key);
rollback;
