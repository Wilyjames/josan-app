-- =============================================================================
--  V3.f (16.11.2026, DIAG) — JUGES SERVEUR de la vague paie V3 (37 clés read_from).
--  À jouer au STAGING, APRÈS la pose de V3, par le coordinateur.
--  LECTURE SEULE : des SELECT ; les juges de session sont dans une transaction
--  ANNULÉE (begin … rollback). Aucune ligne n'est écrite.
--  Source : supabase/migrations au code 8b2c35a640 (branche m6/diag-v3f-1116).
--  Les <UUID_…> sont des comptes de TEST à remplacer (un UUID non remplacé fait
--  échouer la requête : c'est voulu, jamais un vert par défaut).
--
--  Répartition des 37 clés :
--    9 clés lues par le serveur (juges ci-dessous) :
--      buero:alter_monat_sperre, eigen_eintrag, eigen_zeile,
--      lohn.abschluss_journal_nur_anfuegen, lohn:abrechnung_nur_lohn,
--      lohn:buero_ueberlappung_server, stunden_ohne_plan_write,
--      verlauf:austritt_satz_maske, zeit:ist_person_zuordnen
--    28 clés lues SEULEMENT par le client (aucune fonction SQL ne les lit,
--      aucun juge serveur ; seul le contrôle de carte J1 les couvre) :
--      abwesenheit:resturlaub_spalte, antraege:gespraech_glocke,
--      buero:datev_vermerk_monat, buero:monat_uebernehmen_sammel,
--      durchfuehrung:krank_zurueck_melden, lohn:algo_okt_1114,
--      lohn:bestaetigt_ein_richter, lohn:brutto_hinweis,
--      lohn:buero_einsatz_rueckfrage_1114, lohn:buero_satz_ein_ort,
--      lohn:einstellungen, lohn:export_gesamt_csv, lohn:feiertag_stundengenau,
--      lohn:minijob_baustelle_mindest (*), lohn:monat_geteilt,
--      lohn:nachweis_eigene_zeilen_1114, lohn:segment_merken,
--      lohn:sperre_failclosed, lohn:urlaub_kuerzung_ausblenden,
--      lohn:urlaub_ohne_vertrag_unbezahlt, lohn_grundlage_ausgleich,
--      urlaub:jahreswechsel_18h, urlaub:kontojahr_anzeige, urlaub:op_id_einmal,
--      urlaub:uebertrag_verfall_waechter, zeit:ist_hinweis_strikt,
--      zeit:nachmeldung_reklamation, zeit:schicht_fahrt_nachtrag
--    (*) aucune fonction SQL, mais src/lib/schalterKarte.js dit que l'edge
--        ks-schaetz-waechter charge le graphe de la règle (dont minijobMindest) :
--        lecture possible côté edge, NON vérifiée ici.
--    lohn:einstellungen : citée seulement en COMMENTAIRE dans
--        20261113433315_p49_lohneinstellungen.sql (« interrupteur client »).
-- =============================================================================


-- -----------------------------------------------------------------------------
-- J0 · EXISTENCE — toutes les fonctions et triggers cités. Attendu : aucune ligne
--      avec « fehlt » (toutes les colonnes regproc non null).
-- -----------------------------------------------------------------------------
select f.sig, to_regprocedure(f.sig) as regproc,
       case when to_regprocedure(f.sig) is null then 'fehlt' else 'ok' end as stand
  from (values
    ('public.buero_alter_monat_sperre_an()'),
    ('public.buero_monat_offen()'),
    ('public.buero_freigabe_frei()'),
    ('public.app_state_eigen_eintrag_an(text)'),
    ('public.app_state_eigen_zeile_an(text)'),
    ('public.abschluss_journal_nur_anfuegen_an()'),
    ('public.lohn_abrechnung_nur_lohn_an()'),
    ('public.zeitbefund_abrechnung_nur_lohn_garde()'),
    ('public.app_state_buero_ueberlappung()'),
    ('public.app_state_dispo_schreib_urteil(text)'),
    ('public.app_state_stunden_fiche_eigen(text)'),
    ('public.verlauf_austritt_satz_maske_an()'),
    ('public.verlauf_details_maske(text,jsonb,boolean)'),
    ('public.ist_person_zuordnen(bigint,jsonb)')
  ) f(sig)
 order by stand, f.sig;

-- Triggers qui portent les juges non appelables. Attendu : 2 lignes, tgenabled = 'O'.
select t.tgname, t.tgenabled, p.proname
  from pg_trigger t join pg_proc p on p.oid = t.tgfoid
 where t.tgrelid = 'public.app_state'::regclass
   and t.tgname in ('trg_19b_app_state_buero_ueberlappung', 'trg_19z_zb_abrechnung_nur_lohn')
 order by t.tgname;

-- Policies restrictives de lohn.abschluss_journal_nur_anfuegen. Attendu : 2 lignes.
select schemaname, tablename, policyname, permissive, cmd
  from pg_policies
 where policyname in ('monatsabschluss_verlauf_nur_anfuegen', 'buero_abschluss_verlauf_nur_anfuegen');


-- -----------------------------------------------------------------------------
-- J1 · LA CARTE — les 37 clés posées par V3 ont leur valeur. Attendu : 0 ligne.
--      (couvre aussi les 28 clés client seulement : c'est leur seul contrôle serveur)
-- -----------------------------------------------------------------------------
select s.k, s.soll, c.value ->> s.k as ist
  from public.app_config c,
       (values
         ('abwesenheit:resturlaub_spalte','an'), ('antraege:gespraech_glocke','an'),
         ('buero:alter_monat_sperre','an'), ('buero:datev_vermerk_monat','an'),
         ('buero:monat_uebernehmen_sammel','an'), ('durchfuehrung:krank_zurueck_melden','an'),
         ('eigen_eintrag','ein'), ('eigen_zeile','ein'),
         ('lohn.abschluss_journal_nur_anfuegen','ein'), ('lohn:abrechnung_nur_lohn','an'),
         ('lohn:algo_okt_1114','an'), ('lohn:bestaetigt_ein_richter','an'),
         ('lohn:brutto_hinweis','an'), ('lohn:buero_einsatz_rueckfrage_1114','an'),
         ('lohn:buero_satz_ein_ort','an'), ('lohn:buero_ueberlappung_server','an'),
         ('lohn:einstellungen','ein'), ('lohn:export_gesamt_csv','an'),
         ('lohn:feiertag_stundengenau','an'), ('lohn:minijob_baustelle_mindest','an'),
         ('lohn:monat_geteilt','an'), ('lohn:nachweis_eigene_zeilen_1114','an'),
         ('lohn:segment_merken','an'), ('lohn:sperre_failclosed','an'),
         ('lohn:urlaub_kuerzung_ausblenden','an'), ('lohn:urlaub_ohne_vertrag_unbezahlt','an'),
         ('lohn_grundlage_ausgleich','ein'), ('stunden_ohne_plan_write','ein'),
         ('urlaub:jahreswechsel_18h','an'), ('urlaub:kontojahr_anzeige','an'),
         ('urlaub:op_id_einmal','an'), ('urlaub:uebertrag_verfall_waechter','an'),
         ('verlauf:austritt_satz_maske','an'), ('zeit:ist_hinweis_strikt','an'),
         ('zeit:ist_person_zuordnen','an'), ('zeit:nachmeldung_reklamation','an'),
         ('zeit:schicht_fahrt_nachtrag','an')
       ) s(k, soll)
 where c.key = 'read_from'
   and (c.value ->> s.k) is distinct from s.soll;


-- -----------------------------------------------------------------------------
-- J2 · SCHALTER SANS ARGUMENT (rôle de la console, sans session). Attendu : true.
-- -----------------------------------------------------------------------------
select public.buero_alter_monat_sperre_an();          -- buero:alter_monat_sperre            → true
select public.abschluss_journal_nur_anfuegen_an();    -- lohn.abschluss_journal_nur_anfuegen → true
select public.lohn_abrechnung_nur_lohn_an();          -- lohn:abrechnung_nur_lohn            → true
select public.verlauf_austritt_satz_maske_an();       -- verlauf:austritt_satz_maske         → true


-- -----------------------------------------------------------------------------
-- J3 · JUGES À ARGUMENT, SANS SESSION.
-- -----------------------------------------------------------------------------
-- eigen_zeile : toutes les clés de la Spec. Attendu : 0 ligne (toutes true).
--   Les clés SANS sous-clé « eigen_zeile.<clé> » (ex. plan:week:*) étaient false avant V3 :
--   ce sont elles que la clé globale ouvre.
select s.grundschluessel,
       public.app_state_eigen_zeile_an(replace(s.grundschluessel, '*', 'v3f')) as an
  from public.app_state_eigen_spec s
 where not coalesce(public.app_state_eigen_zeile_an(replace(s.grundschluessel, '*', 'v3f')), false);

-- eigen_eintrag : les trois clés jugées. Attendu : 3 lignes, an = true.
--   CONSTAT : les trois sous-clés « eigen_eintrag.state:… » valent déjà « ein » après V2 ;
--   ce juge était donc DÉJÀ true avant V3 (il ne départage pas AVANT/APRÈS).
select k, public.app_state_eigen_eintrag_an(k) as an
  from (values ('state:fuelreq'), ('state:antraege'), ('state:sonstige_antraege')) v(k);

-- verlauf:austritt_satz_maske : le Stundenlohn d'une sortie est masqué pour qui n'a pas les euros.
--   Données inventées. Attendu : '—' (avant V3 : '13.5' — lu dans le code, non mesuré).
select public.verlauf_details_maske('mitarbeiter_entfernt',
         '{"details":{"stundenlohn":13.5}}'::jsonb, false) ->> 'stundenlohn' as stundenlohn;

-- lohn:buero_ueberlappung_server : le juge est un TRIGGER (trg_19b, non appelable).
--   Même expression que sa 1re ligne. Attendu : true (et le trigger présent en J0).
select coalesce((select c.value ->> 'lohn:buero_ueberlappung_server' = 'an'
                   from public.app_config c where c.key = 'read_from'), false) as ueberlappung_an;

-- stunden_ohne_plan_write : même expression que app_state_dispo_schreib_urteil /
--   app_state_stunden_fiche_eigen. Attendu : true. (juges de session en J4)
select coalesce((select c.value ->> 'stunden_ohne_plan_write'
                   from public.app_config c where c.key = 'read_from'), '') = 'ein' as stunden_ohne_plan_write_an;

-- Pré-requis de J4 (sinon les juges Dispo se taisent : null / false). Attendu : scharf = true, schreiben_scharf = true.
select s.scharf, s.schreiben_scharf from public.app_state_matrix_schalter s limit 1;


-- -----------------------------------------------------------------------------
-- J4 · JUGES DE SESSION — chacun dans UNE transaction annulée.
-- -----------------------------------------------------------------------------

-- J4.a stunden_ohne_plan_write · compte Disposition de profil materialwirtschaft
--      (sans plan.anlegen) : plan.write ne compte plus sur state:ist.
--      Attendu : false (avant V3 : true — lu dans le code, non mesuré). null = matrice non armée (voir pré-requis).
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<UUID_TEST_DISPO_MATERIALWIRTSCHAFT>","role":"authenticated"}', true);
select public.app_state_dispo_schreib_urteil('state:ist');   -- attendu : false
rollback;

-- J4.b stunden_ohne_plan_write · compte LN-Manager : garde state:wa (décision n°18).
--      Attendu : true (inchangé par V3).
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<UUID_TEST_LN_MANAGER>","role":"authenticated"}', true);
select public.app_state_dispo_schreib_urteil('state:wa');    -- attendu : true
rollback;

-- J4.c stunden_ohne_plan_write · le Disposition qui est AUSSI Mitarbeiter garde ses heures.
--      app_state_stunden_fiche_eigen n'est accordée qu'à service_role (pas à authenticated) :
--      on prend donc service_role, les claims portent le compte.
--      Compte : Disposition materialwirtschaft/kraftstoff/fuhrpark, porte plan.write et une
--      fiche Mitarbeiter (profiles.mitarbeiter_id). Attendu : true (avant V3 : false — lu dans le code, non mesuré).
begin;
set local role service_role;
select set_config('request.jwt.claims', '{"sub":"<UUID_TEST_DISPO_MIT_MA_FICHE>","role":"authenticated"}', true);
select public.app_state_stunden_fiche_eigen('state:ist');    -- attendu : true
rollback;

-- J4.d zeit:ist_person_zuordnen · la porte d'écriture, appelée avec un appel INVALIDE
--      (version null, liste vide) : elle s'arrête AVANT toute écriture. Le code d'erreur dit
--      jusqu'où elle est allée. Compte : porte sonder.ist_person_zuordnen.
--      Attendu (NOTICE) : SQLSTATE 22023 « Version und 1 bis 500 Einträge nötig »
--      Avant V3 (lu dans le code, non mesuré) : 42501 « zeit:ist_person_zuordnen ist aus ».
--      (compte SANS le droit : 42501 « Keine Berechtigung … » — l'interrupteur est passé aussi)
begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<UUID_TEST_RECHT_IST_PERSON_ZUORDNEN>","role":"authenticated"}', true);
do $$
begin
  perform public.ist_person_zuordnen(null, '[]'::jsonb);
  raise notice 'V3F ist_person_zuordnen : AUCUNE erreur (inattendu)';
exception when others then
  raise notice 'V3F ist_person_zuordnen : SQLSTATE % : %', sqlstate, sqlerrm;
end $$;
rollback;

-- Fin. Juges serveur : J2 ×4, J3 ×5 (eigen_zeile, eigen_eintrag, verlauf_details_maske,
-- buero_ueberlappung, stunden_ohne_plan_write) , J4 ×4 = 13 ; plus J0 (existence, 14 fonctions
-- + 2 triggers + 2 policies) et J1 (carte, 37 clés).
