-- =============================================================================
-- 20261216300000_signale_v2 — SIGNALE 16.12 : les Glocken suivent la source unique des signaux (clé concept:signale_v2_1216).
-- GÉNÉRÉ par scripts/signale-1216/migration-schreiben.mjs depuis src/modules/signale1216/signalPlan.js — ne pas modifier.
-- ÉCRITE, non appliquée. ADDITIVE (tables, fonctions, un déclencheur, une tâche) ; inverse :
-- supabase/rollback/20261216300000_signale_v2_inverse.sql. INERTE clé AUS : le déclencheur rend la ligne telle quelle, le digest sort
-- à la première ligne, les tâches fondues ne changent que par un appel explicite (signale_v2_cron_anwenden).
-- Ne touche PAS : les index et la purge de public.notifications (FIX-SERVEUR), la boucle du jumeau (FIX-SERVEUR),
-- la paie (aucun type de paie dans le plan, aucune table de paie lue), le moteur netz_motor_ticken.
--  ① signale_v2_plan : une ligne par type de notification → type v2, profils porteurs, canal, pas, Frist.
--  ② déclencheur trg_01_signale_v2 (BEFORE INSERT on notifications), clé AN seulement :
--     · une copie à un profil du bureau qui ne porte pas le pas (dispo:<x>, x hors profils) ne part plus ; le porteur la
--       reçoit une fois (même quelle_id + « :sv2:<profil> ») ; un compte qui reçoit dispo:<x> sans porter x (expansion de
--       l'Administrator, comptes à plusieurs profils : Lohn, QM, GF) n'a plus la copie, si un titulaire de x existe ;
--       dispo:master seulement pour les décisions de l'Administrator ;
--     · Lohn ne reçoit plus aucun type du plan (aucun n'est de paie) ;
--     · canal : daten.signal_kanal ; « still » et « digest » ne poussent pas (push_ergebnis = 'nur_glocke') ;
--     · adresses personnelles (konto:, ma:) : jamais redirigées (la personne concernée).
--  ③ signale_v2_digest_zustellen() + tâche « signale-v2-digest » (06:13 et 07:13 UTC, une fois par jour et par compte) :
--     une Sammelmeldung poussée par compte qui a des cloches « digest » non lues du jour. Le digest du moteur
--     (netz-signal-digest) ne sert que les actions du moteur : les émetteurs directs n'y passent pas (constat SIGNALE).
--  ④ tâches fondues : signale_v2_cron_anwenden() / signale_v2_cron_zurueck() (la 2e remet EXACTEMENT les tâches d'avant,
--     gardées dans signale_v2_cron_vorher).
--  ⑤ paliers en Std. : signale_v2_stufe(typ, seit, jetzt) → 0..3 pour un type à Frist en Std. (+0 / +4 / +8 Std.).
-- =============================================================================

create or replace function public.signale_v2_an()
returns boolean language sql stable security definer set search_path to 'public', 'pg_temp' as $$
  select coalesce((select value ->> 'concept:signale_v2_1216' from public.app_config where key = 'read_from'), '') = 'an';
$$;

-- ① le plan
create table if not exists public.signale_v2_plan (
  typ text primary key,
  neu_typ text not null,
  profile text[] not null default '{}',
  kanal text not null check (kanal in ('sofort', 'digest', 'still')),
  ablauf text,
  frist_std numeric,
  frist_wt int
);
alter table public.signale_v2_plan enable row level security;
revoke all on public.signale_v2_plan from anon, authenticated;
delete from public.signale_v2_plan;
insert into public.signale_v2_plan (typ, neu_typ, profile, kanal, ablauf, frist_std, frist_wt) values
  ('abwesenheit_konflikt', 'abwesenheit_konflikt', array['einsatzleiter']::text[], 'sofort', 'd1_bestaetigung_abwesenheit_konflikt#1', null, 1),
  ('antrag_entschieden', 'antrag_entschieden', array[]::text[], 'sofort', 'd1_ma_einreichen_antrag_einreichen#1', null, null),
  ('antrag_neu', 'abwesenheit_offen', array[]::text[], 'sofort', null, null, null),
  ('arbeitsunfall_bg_frist', 'bg_anzeige_frist', array['verwaltung']::text[], 'sofort', null, 72, null),
  ('aufgabe_erinnerung', 'aufgabe_faellig', array[]::text[], 'sofort', 'd1_app_ln_eskalation#1', null, 0),
  ('aufgabe_eskaliert', 'aufgabe_faellig', array[]::text[], 'sofort', 'd1_app_ln_eskalation#1', null, 0),
  ('aufgabe_geloescht', 'aufgabe_info', array[]::text[], 'sofort', 'd1_koordination_aufgabe_zuweisen_und_pruefen#1', null, null),
  ('aufgabe_rueckmeldung', 'aufgabe_info', array[]::text[], 'sofort', 'd1_koordination_aufgabe_zuweisen_und_pruefen#1', null, null),
  ('aufgabe_zugewiesen', 'aufgabe_info', array[]::text[], 'sofort', 'd1_koordination_aufgabe_zuweisen_und_pruefen#1', null, null),
  ('baustelle_storniert', 'schicht_aenderung', array[]::text[], 'sofort', 'd1_ma_woche_bestaetigen#1', null, null),
  ('bautagebuch', 'problem_gemeldet', array['einsatzleiter']::text[], 'sofort', 'd1_app_dossier#1', 4, null),
  ('bericht_gemeldet', 'bericht_kritisch', array['teamleiter']::text[], 'sofort', 'd1_koordination_bericht_lesen_und_bearbeiten#1', 8, null),
  ('bestaetigung_erinnerung', 'bestaetigung_erinnerung', array[]::text[], 'sofort', 'd1_bestaetigung_ma_antwortet#1', null, null),
  ('bestaetigung_offen', 'bestaetigung_offen', array['einsatzleiter']::text[], 'digest', 'd1_bestaetigung_erinnern#1', null, 1),
  ('chat_nachricht', 'nachricht', array[]::text[], 'sofort', null, null, null),
  ('dispo_nachricht', 'nachricht', array[]::text[], 'sofort', null, null, null),
  ('dokument_ablauf', 'dokument_ablauf', array['verwaltung']::text[], 'digest', 'd1_app_dokument_ablauf#1', null, null),
  ('dokument_planbar', 'nachweis_blockiert_einsatz', array['verwaltung']::text[], 'sofort', 'd1_app_dokument_ablauf#1', null, 1),
  ('eskalation_dokument_ablauf', 'dokument_ablauf', array['verwaltung']::text[], 'digest', 'd1_app_dokument_ablauf#1', null, null),
  ('fahrgemeinschaft_bestaetigt', 'fahrgemeinschaft_info', array[]::text[], 'sofort', 'fahrgemeinschaft_ablauf_ma_antwort#1', null, null),
  ('fahrzeug_entzogen', 'fahrzeug_zuordnung', array[]::text[], 'sofort', 'fuhrpark_ablauf_ma_fahrzeug#2', null, null),
  ('fahrzeug_tuev', 'fz_tuev', array['fuhrpark']::text[], 'digest', 'fuhrpark_ablauf_flotte#2', null, null),
  ('fahrzeug_zugeordnet', 'fahrzeug_zuordnung', array[]::text[], 'sofort', 'fuhrpark_ablauf_ma_fahrzeug#2', null, null),
  ('fg_problem', 'fahrgemeinschaft_problem', array['fahrgemeinschaft']::text[], 'sofort', 'fahrgemeinschaft_ablauf_probleme#1', 4, null),
  ('fg-abgelehnt', 'fahrgemeinschaft_info', array[]::text[], 'sofort', 'fahrgemeinschaft_ablauf_ma_antwort#1', null, null),
  ('fg-empfang', 'fahrgemeinschaft_info', array[]::text[], 'sofort', 'fahrgemeinschaft_ablauf_ma_antwort#1', null, null),
  ('fz_adac', 'adac_laeuft_ab', array['fuhrpark']::text[], 'digest', 'fuhrpark_ablauf_flotte#2', null, null),
  ('fz_anfrage', 'fz_anfrage', array['fuhrpark']::text[], 'sofort', 'fuhrpark_ablauf_anfrage#2', null, 1),
  ('fz_bedarf', 'fz_bedarf', array['fuhrpark']::text[], 'sofort', 'fuhrpark_ablauf_anfrage#1', null, 1),
  ('fz_fuehrerschein', 'fuehrerschein_laeuft_ab', array['fuhrpark']::text[], 'digest', 'fuhrpark_ablauf_flotte#1', null, null),
  ('fz_panne', 'fz_panne', array['fuhrpark']::text[], 'sofort', 'fuhrpark_ablauf_schaden#2', 4, null),
  ('fz_protokoll', 'fz_protokoll', array['fuhrpark']::text[], 'sofort', 'fuhrpark_ablauf_flotte#7', null, 1),
  ('fz_tuev', 'fz_tuev', array['fuhrpark']::text[], 'digest', 'fuhrpark_ablauf_flotte#2', null, null),
  ('geld_autopilot_lexoffice', 'lexoffice_freigabe', array['kraftstoff']::text[], 'sofort', 'kraftstoff_ablauf_lexoffice#2', null, null),
  ('geld_autopilot_lexoffice_bereit', 'lexoffice_freigabe', array['kraftstoff']::text[], 'sofort', 'kraftstoff_ablauf_lexoffice#2', null, null),
  ('geld_autopilot_lexoffice_hinweis', 'lexoffice_freigabe', array['kraftstoff']::text[], 'sofort', 'kraftstoff_ablauf_lexoffice#2', null, null),
  ('ist_abweichung', 'ist_abweichung', array['einsatzleiter']::text[], 'digest', 'd1_app_ist_zeit_entscheiden#1', null, 1),
  ('kraftstoff_anfrage', 'kraftstoff_anfrage', array['kraftstoff']::text[], 'sofort', 'kraftstoff_ablauf_leitstand_entscheidung#1', 4, null),
  ('kraftstoff_anfrage_abgelehnt', 'kraftstoff_entschieden', array[]::text[], 'sofort', 'kraftstoff_ablauf_ma_anfrage#1', null, null),
  ('kraftstoff_anfrage_angenommen', 'kraftstoff_entschieden', array[]::text[], 'sofort', 'kraftstoff_ablauf_ma_anfrage#1', null, null),
  ('kraftstoff_freigabe', 'kraftstoff_freigabe', array['kraftstoff']::text[], 'digest', 'kraftstoff_ablauf_leitstand_entscheidung#1', null, null),
  ('kraftstoff_freigabe_korrigiert', 'kraftstoff_entschieden', array[]::text[], 'sofort', 'kraftstoff_ablauf_ma_anfrage#1', null, null),
  ('kraftstoff_nachricht', 'kraftstoff_nachricht', array['kraftstoff']::text[], 'sofort', 'kraftstoff_ablauf_leitstand_belegverfolgung#2', null, null),
  ('kv_spiegel_fehler', 'kv_spiegel_fehler', array['master']::text[], 'sofort', null, null, null),
  ('ln_abgelehnt', 'ln_klaerung', array['lnb']::text[], 'sofort', 'd2_ln_klaerung#1', null, 2),
  ('ln_abgelehnt_eskalation', 'ln_klaerung', array['lnb']::text[], 'sofort', 'd2_ln_klaerung#1', null, 2),
  ('ln_abrechenbar', 'ln_abrechenbar', array['lnb']::text[], 'still', 'd1_app_ln_klassisch#9', null, null),
  ('ln_akzeptiert', 'ln_abrechenbar', array['lnb']::text[], 'still', 'd1_app_ln_klassisch#9', null, null),
  ('ln_digital_zurueckgesetzt', 'ln_korrektur', array['lnb']::text[], 'sofort', 'd2_ln_dossier_phase#1', null, 1),
  ('ln_eingereicht', 'ln_eingereicht', array['lnb']::text[], 'sofort', 'd1_app_ln_klassisch#3', null, 1),
  ('ln_klaerung_ueberfaellig', 'ln_klaerung', array['lnb']::text[], 'sofort', 'd2_ln_klaerung#1', null, 2),
  ('ln_kw_fehlt', 'ln_fehlt', array['lnb']::text[], 'digest', 'd1_app_ln_klassisch#2', null, 2),
  ('ln_ruecklauf_bestaetigt', 'ln_abrechenbar', array['lnb']::text[], 'still', 'd1_app_ln_klassisch#9', null, null),
  ('ln_ruecklauf_eingegangen', 'ln_eingereicht', array['lnb']::text[], 'sofort', 'd1_app_ln_klassisch#3', null, 1),
  ('ln_unterschrift_angefordert', 'ln_unterschrift_fehlt', array[]::text[], 'sofort', 'd1_ma_leistungsnachweis#1', null, null),
  ('ma_absage', 'ma_absage', array['einsatzleiter']::text[], 'sofort', 'd1_app_ersatz_kette#1', 4, null),
  ('ma_checkin_erinnerung', 'checkin_erinnerung', array[]::text[], 'sofort', 'd1_ma_schicht_tag#1', null, null),
  ('ma_checkin_fehlt', 'checkin_fehlt', array['einsatzleiter']::text[], 'sofort', 'd1_durchfuehrung_praesenz_kontrolle#1', 1, null),
  ('ma_feierabend_erinnerung', 'checkin_erinnerung', array[]::text[], 'sofort', 'd1_ma_schicht_tag#1', null, null),
  ('ma_kann_nicht', 'ma_absage', array['einsatzleiter']::text[], 'sofort', 'd1_app_ersatz_kette#1', 4, null),
  ('ma_nachweis_eingereicht', 'nachweis_eingereicht', array['verwaltung']::text[], 'sofort', 'd4_verwaltung_personalakte_dokument#2', null, 2),
  ('ma_notfall', 'ma_notfall', array['einsatzleiter']::text[], 'sofort', 'd1_app_dossier#1', 1, null),
  ('ma_problem', 'problem_gemeldet', array['einsatzleiter']::text[], 'sofort', 'd1_app_dossier#1', 4, null),
  ('mat_miete_ende', 'miete_ende', array['material']::text[], 'digest', 'material_ablauf_miete#2', null, null),
  ('mat-nicht-erhalten', 'material_nicht_bereit', array['material']::text[], 'sofort', 'd1_app_material_woche#2', 8, null),
  ('material_ausgegeben', 'material_info', array[]::text[], 'still', 'material_ablauf_ma_uebernahme#1', null, null),
  ('material_bestand_niedrig', 'bestand_niedrig', array['material']::text[], 'digest', 'd1_app_material_lager#1', null, null),
  ('material_geplant', 'material_geplant', array['material']::text[], 'digest', 'd1_app_material_woche#1', null, null),
  ('material_miete_kaution_offen', 'kaution_offen', array['material']::text[], 'digest', 'material_ablauf_miete#3', null, null),
  ('material_miete_rueckgabe_faellig', 'miete_ende', array['material']::text[], 'digest', 'material_ablauf_miete#2', null, null),
  ('material_rueckgabe_akzeptiert', 'material_info', array[]::text[], 'still', 'material_ablauf_ma_uebernahme#1', null, null),
  ('material_rueckgabe_faellig', 'material_rueckgabe_faellig', array[]::text[], 'sofort', 'material_ablauf_ma_rueckgabe#1', null, 1),
  ('material_vorschlag_entschieden', 'material_vorschlag_entschieden', array['material']::text[], 'still', 'd1_app_material_planen#1', null, null),
  ('mitteilung', 'nachricht', array[]::text[], 'sofort', null, null, null),
  ('nachtrag_eingereicht', 'nachtrag_eingereicht', array['chefin']::text[], 'sofort', 'd1_befehle_nachtrag_entscheiden#1', null, 3),
  ('nachtrag_entschieden', 'nachtrag_entschieden', array['projektmanager']::text[], 'sofort', 'd1_befehle_nachtrag_einreichen#1', null, null),
  ('nachweis_eingereicht', 'nachweis_eingereicht', array['verwaltung']::text[], 'sofort', 'd4_verwaltung_personalakte_dokument#2', null, 2),
  ('nachweis_erzeugt', 'schicht_erfasst', array[]::text[], 'still', 'd1_ma_schicht_tag#1', null, null),
  ('netz_motor', 'netz_motor', array[]::text[], 'digest', '*', null, null),
  ('nicht_planbar', 'nachweis_blockiert_einsatz', array['verwaltung']::text[], 'sofort', 'd1_app_dokument_ablauf#1', null, 1),
  ('notenvorschlag_offen', 'notenvorschlag_offen', array['einsatzleiter']::text[], 'digest', 'd2_notation_vorschlag_entscheiden#2', null, null),
  ('plan_lv', 'plan_lv', array['projektmanager']::text[], 'digest', 'projekte_ablauf_lv_lose_fuehren#2', null, null),
  ('push_fehlt', 'push_fehlt', array[]::text[], 'still', null, null, null),
  ('push_probe', 'push_fehlt', array[]::text[], 'still', null, null, null),
  ('schicht_abgelehnt_ohne_ersatz', 'schicht_ohne_ersatz', array['einsatzleiter']::text[], 'sofort', 'd1_app_ersatz_kette#1', 8, null),
  ('schicht_aenderung', 'schicht_aenderung', array[]::text[], 'sofort', 'd1_ma_woche_bestaetigen#1', null, null),
  ('schicht_entfernt', 'schicht_aenderung', array[]::text[], 'sofort', 'd1_ma_woche_bestaetigen#1', null, null),
  ('schicht_erfasst', 'schicht_erfasst', array[]::text[], 'still', 'd1_ma_schicht_tag#1', null, null),
  ('schicht_geaendert', 'schicht_aenderung', array[]::text[], 'sofort', 'd1_ma_woche_bestaetigen#1', null, null),
  ('schicht_ohne_ersatz_eskalation', 'schicht_ohne_ersatz', array['einsatzleiter']::text[], 'sofort', 'd1_app_ersatz_kette#1', 8, null),
  ('schicht_problem', 'problem_gemeldet', array['einsatzleiter']::text[], 'sofort', 'd1_app_dossier#1', 4, null),
  ('schicht_storniert', 'schicht_aenderung', array[]::text[], 'sofort', 'd1_ma_woche_bestaetigen#1', null, null),
  ('schicht_zuweisung', 'schicht_zuweisung', array[]::text[], 'sofort', 'd1_ma_woche_bestaetigen#1', null, null),
  ('startpunkt_geaendert', 'startpunkt_geaendert', array['kraftstoff']::text[], 'still', 'd1_app_mit_auto_planen#1', null, null),
  ('statistik_daten_unvollstaendig', 'statistik_daten_unvollstaendig', array['statistiker']::text[], 'digest', 'd4_statistik_befund#1', null, null),
  ('stellungnahme_erinnerung', 'stellungnahme_frist', array['einsatzleiter']::text[], 'digest', 'd2_notation_schuldfrage#1', null, null),
  ('stellungnahme_ohne_antwort', 'stellungnahme_frist', array['einsatzleiter']::text[], 'digest', 'd2_notation_schuldfrage#1', null, null),
  ('tagesbericht_braucht_gf', 'tagesbericht_braucht_gf', array['chefin']::text[], 'sofort', 'd1_koordination_entscheidungsfeld#1', null, null),
  ('tagesbericht_erinnerung', 'tagesbericht_erinnerung', array['teamleiter', 'master', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'material', 'lnb', 'projektmanager', 'qm', 'lohn']::text[], 'digest', 'd2_tagesbericht_tagesbericht_schreiben#1', null, null),
  ('tagesbericht_weitergabe', 'vertretung_meldet', array[]::text[], 'digest', 'tagesbericht_vertretungrpc#1', null, null),
  ('tagesbericht_weitergabe_entschieden', 'vertretung_meldet', array[]::text[], 'digest', 'tagesbericht_vertretungrpc#1', null, null),
  ('tankbeleg_abgelehnt', 'tankbeleg_rueckmeldung', array[]::text[], 'sofort', 'kraftstoff_ablauf_ma_beleg#2', null, null),
  ('tankbeleg_differenz', 'tankbeleg_rueckmeldung', array[]::text[], 'sofort', 'kraftstoff_ablauf_ma_beleg#2', null, null),
  ('tankbeleg_doppelt', 'tankbeleg_doppelt', array['kraftstoff']::text[], 'sofort', 'kraftstoff_ablauf_leitstand_belegverfolgung#5', null, null),
  ('tankbeleg_doppelt_freigegeben', 'tankbeleg_geprueft', array[]::text[], 'still', 'kraftstoff_ablauf_ma_beleg#1', null, null),
  ('tankbeleg_doppelt_verworfen', 'tankbeleg_geprueft', array[]::text[], 'still', 'kraftstoff_ablauf_ma_beleg#1', null, null),
  ('tankbeleg_eingereicht', 'tankbeleg_eingereicht', array['kraftstoff']::text[], 'sofort', 'kraftstoff_ablauf_leitstand_pruefung#1', null, 2),
  ('tankbeleg_ergaenzt', 'tankbeleg_ergaenzt', array['kraftstoff']::text[], 'still', 'kraftstoff_ablauf_leitstand_pruefung#1', null, null),
  ('tankbeleg_fehlt', 'tankbeleg_mahnung', array[]::text[], 'sofort', 'kraftstoff_ablauf_ma_beleg#2', null, 2),
  ('tankbeleg_geprueft', 'tankbeleg_geprueft', array[]::text[], 'still', 'kraftstoff_ablauf_ma_beleg#1', null, null),
  ('tankbeleg_korrektur', 'tankbeleg_rueckmeldung', array[]::text[], 'sofort', 'kraftstoff_ablauf_ma_beleg#2', null, null),
  ('tankbeleg_mahnung', 'tankbeleg_mahnung', array[]::text[], 'sofort', 'kraftstoff_ablauf_ma_beleg#2', null, 2),
  ('team_nachricht', 'nachricht', array[]::text[], 'sofort', null, null, null),
  ('todo_erledigt', 'aufgabe_info', array[]::text[], 'sofort', 'd1_koordination_aufgabe_zuweisen_und_pruefen#1', null, null),
  ('todo_organisation', 'aufgabe_info', array[]::text[], 'sofort', 'd1_koordination_aufgabe_zuweisen_und_pruefen#1', null, null),
  ('todo_zugewiesen', 'aufgabe_info', array[]::text[], 'sofort', 'd1_koordination_aufgabe_zuweisen_und_pruefen#1', null, null),
  ('uk-belegt', 'unterkunft_freigegeben', array[]::text[], 'sofort', 'unterkunft_ablauf_belegung#1', null, null),
  ('uk-bett-doppelt', 'unterkunft_problem', array['unterkunft']::text[], 'sofort', 'unterkunft_ablauf_problem_buero#1', 8, null),
  ('unterkunft_abgewaehlt', 'unterkunft_abgewaehlt', array['unterkunft']::text[], 'still', 'unterkunft_ablauf_entscheidung#2', null, null),
  ('unterkunft_entscheidung', 'unterkunft_entscheidung', array['unterkunft']::text[], 'sofort', 'unterkunft_ablauf_entscheidung#1', null, 2),
  ('unterkunft_freigegeben', 'unterkunft_freigegeben', array[]::text[], 'sofort', 'unterkunft_ablauf_belegung#1', null, null),
  ('unterkunft_kuendigungsfrist', 'unterkunft_vertrag_frist', array['unterkunft']::text[], 'digest', 'unterkunft_ablauf_haus#4', null, null),
  ('unterkunft_problem', 'unterkunft_problem', array['unterkunft']::text[], 'sofort', 'unterkunft_ablauf_problem_buero#1', 8, null),
  ('unterkunft_pruefung_kandidat', 'unterkunft_pruefung', array['unterkunft']::text[], 'digest', 'unterkunft_ablauf_entscheidung#3', null, null),
  ('unterkunft_vertrag_ablauf', 'unterkunft_vertrag_frist', array['unterkunft']::text[], 'digest', 'unterkunft_ablauf_haus#4', null, null),
  ('unterkunft_zahlung_faellig', 'unterkunft_vertrag_frist', array['unterkunft']::text[], 'digest', 'unterkunft_ablauf_haus#4', null, null),
  ('unterkunft_zahlung_ueberfaellig', 'unterkunft_vertrag_frist', array['unterkunft']::text[], 'digest', 'unterkunft_ablauf_haus#4', null, null),
  ('unterweisung_faellig', 'unterweisung_faellig', array[]::text[], 'sofort', 'd1_ma_team_b2_gruppe#1', null, null),
  ('urlaub_storniert', 'antrag_entschieden', array[]::text[], 'sofort', 'd1_ma_einreichen_antrag_einreichen#1', null, null),
  ('whatsapp_eingang', 'nachricht', array[]::text[], 'sofort', null, null, null),
  ('zuweisung_status', 'zuweisung_status', array['einsatzleiter']::text[], 'digest', 'd1_bestaetigung_einsatzleitung_nimmt_auf#2', null, null),
  ('zwilling_kette_woche_fehlt', 'kette_woche_offen', array['master']::text[], 'digest', 'zwillingregler_roh#1', null, null);

-- ② le déclencheur
create or replace function public.signale_v2_vor_einfuegen()
returns trigger language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare
  p public.signale_v2_plan%rowtype;
  v_an text;
  v_drole text;
  v_quelle text;
  v_prof text;
begin
  if pg_trigger_depth() > 1 or not public.signale_v2_an() then return new; end if;
  select * into p from public.signale_v2_plan where typ = new.typ;
  if not found then return new; end if;
  v_an := coalesce(new.an, '');
  if v_an like 'dispo:%' and cardinality(p.profile) > 0 then
    if substr(v_an, 7) <> all (p.profile) then
      -- une copie : elle ne part plus ; le porteur la reçoit, une fois
      v_quelle := coalesce(new.quelle_id, 'sv2:' || new.typ || ':' || md5(coalesce(new.titel, '') || '|' || coalesce(new.text, '') || '|' || current_date::text));
      foreach v_prof in array p.profile loop
        insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, absender_id, push_gesendet_am, push_ergebnis)
        select e, 'dispo:' || v_prof, new.typ, new.prioritaet, new.titel, new.text, new.ziel,
               coalesce(new.daten, '{}'::jsonb) || jsonb_build_object('signal_kanal', p.kanal, 'signal_typ', p.neu_typ, 'signal_umgeleitet_von', substr(v_an, 7)),
               v_quelle || ':sv2:' || v_prof, new.absender_id,
               case when p.kanal = 'sofort' then null else now() end,
               case when p.kanal = 'sofort' then null else 'nur_glocke' end
          from public.glocke_empfaenger('dispo:' || v_prof) e
         where not exists (select 1 from public.profiles pr where pr.id = e and pr.drole <> v_prof and pr.drole <> all (p.profile)
                             and exists (select 1 from public.glocke_empfaenger('dispo:' || v_prof) e2 join public.profiles p2 on p2.id = e2 where p2.drole = v_prof))
        on conflict do nothing;
      end loop;
      return null;
    end if;
  end if;
  if v_an like 'dispo:%' then
    -- l'Administrator n'est destinataire que de ses propres décisions (master dans les profils du pas)
    if substr(v_an, 7) = 'master' and 'master' <> all (p.profile) then return null; end if;
    -- un compte reçoit dispo:<x> sans porter x (expansion Admin, compte à plusieurs profils : Lohn, QM, GF…) : la copie tombe,
    -- SEULEMENT si un autre compte porte x comme profil principal (jamais de signal perdu)
    select drole into v_drole from public.profiles where id = new.empfaenger_id;
    if v_drole is not null and v_drole <> substr(v_an, 7) and v_drole <> all (p.profile)
       and exists (select 1 from public.glocke_empfaenger(v_an) e join public.profiles pr on pr.id = e
                    where e <> new.empfaenger_id and pr.drole = substr(v_an, 7)) then
      return null;
    end if;
  end if;
  new.daten := coalesce(new.daten, '{}'::jsonb) || jsonb_build_object('signal_kanal', p.kanal, 'signal_typ', p.neu_typ);
  if p.kanal in ('still', 'digest') and new.push_gesendet_am is null then
    new.push_gesendet_am := now();
    new.push_ergebnis := 'nur_glocke';
  end if;
  return new;
end;
$$;
drop trigger if exists trg_01_signale_v2 on public.notifications;
create trigger trg_01_signale_v2 before insert on public.notifications
  for each row execute function public.signale_v2_vor_einfuegen();

-- ③ le digest : une Sammelmeldung par compte et par jour
create or replace function public.signale_v2_digest_zustellen()
returns int language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare v_n int := 0;
begin
  if not public.signale_v2_an() then return 0; end if;
  perform set_config('josan.intern', 'on', true);
  with offen as (
    select n.empfaenger_id, n.daten ->> 'signal_typ' t, count(*) k
      from public.notifications n
     where n.daten ->> 'signal_kanal' = 'digest' and n.gelesen_am is null and n.created_at > now() - interval '1 day'
     group by 1, 2
  ), je as (
    select empfaenger_id, sum(k)::int summe, string_agg(k || ' × ' || t, ', ' order by t) liste from offen group by 1
  ), neu as (
    insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id)
    select je.empfaenger_id, 'konto:' || je.empfaenger_id, 'signal_sammlung', 'info',
           'Deine Sammelmeldung: ' || je.summe || ' offen', je.liste, '{"view":"notifications"}'::jsonb,
           jsonb_build_object('signal_kanal', 'sofort', 'signal_typ', 'signal_sammlung'),
           'sv2-digest:' || je.empfaenger_id || ':' || (now() at time zone 'Europe/Berlin')::date
      from je
    on conflict do nothing
    returning 1
  )
  select count(*) into v_n from neu;
  return v_n;
end;
$$;
revoke all on function public.signale_v2_digest_zustellen() from public, anon, authenticated;
select cron.schedule('signale-v2-digest', '13 5,6 * * *', 'select public.signale_v2_digest_zustellen()');

-- ④ les tâches fondues (appliquées par un appel explicite, jamais par cette migration)
create table if not exists public.signale_v2_cron_fusion (neu text primary key, schedule text not null, alt text[] not null, grund text not null);
create table if not exists public.signale_v2_cron_takt (job text primary key, schedule text not null, grund text not null);
create table if not exists public.signale_v2_cron_vorher (jobname text primary key, schedule text not null, command text not null, active boolean);
alter table public.signale_v2_cron_fusion enable row level security;
alter table public.signale_v2_cron_takt enable row level security;
alter table public.signale_v2_cron_vorher enable row level security;
revoke all on public.signale_v2_cron_fusion, public.signale_v2_cron_takt, public.signale_v2_cron_vorher from anon, authenticated;
delete from public.signale_v2_cron_fusion;
insert into public.signale_v2_cron_fusion (neu, schedule, alt, grund) values
  ('signale-v2-fuhrpark', '9 4,5 * * *', array['fuhrpark-glocken', 'fuhrpark-tuev-60', 'n3-fz-tuev-sortie', 'fuhrpark-fristen', 'fuhrpark-fs-60', 'fuhrpark-adac']::text[], '6 tâches lisent les mêmes véhicules, 12 passages par jour pour un fait quotidien → 1 tâche, 2 passages (heure d''été / d''hiver)'),
  ('signale-v2-ln-woche', '35 5 * * 1', array['ln-offenbach-ln-fehlt', 'n3-ln-kw-fehlt-alle']::text[], 'même lundi, même type ln_kw_fehlt, mêmes destinataires, à 5 min d''écart → une tâche qui joue les deux périmètres l''un après l''autre');
delete from public.signale_v2_cron_takt;
insert into public.signale_v2_cron_takt (job, schedule, grund) values
  ('team-anforderung-auto-erinnern', '3 * * * *', 'Fristen en jours : horaire au lieu de */15 (96 → 24 passages par jour)');

create or replace function public.signale_v2_cron_anwenden()
returns jsonb language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare f record; t record; j record; v_cmd text; v_out jsonb := '[]'::jsonb;
begin
  if not public.signale_v2_an() then raise exception 'signale_v2: Schlüssel concept:signale_v2_1216 ist nicht an' using errcode = '55000'; end if;
  for f in select * from public.signale_v2_cron_fusion order by neu loop
    if exists (select 1 from cron.job where jobname = f.neu) then continue; end if;
    select string_agg(command, '; ' order by array_position(f.alt, jobname)) into v_cmd from cron.job where jobname = any (f.alt);
    if v_cmd is null then continue; end if;
    for j in select * from cron.job where jobname = any (f.alt) loop
      insert into public.signale_v2_cron_vorher values (j.jobname, j.schedule, j.command, j.active) on conflict (jobname) do nothing;
      perform cron.unschedule(j.jobname);
    end loop;
    perform cron.schedule(f.neu, f.schedule, v_cmd);
    v_out := v_out || jsonb_build_object('neu', f.neu, 'alt', f.alt);
  end loop;
  for t in select * from public.signale_v2_cron_takt loop
    for j in select * from cron.job where jobname = t.job and schedule <> t.schedule loop
      insert into public.signale_v2_cron_vorher values (j.jobname, j.schedule, j.command, j.active) on conflict (jobname) do nothing;
      perform cron.unschedule(j.jobname);
      perform cron.schedule(j.jobname, t.schedule, j.command);
      v_out := v_out || jsonb_build_object('takt', t.job, 'schedule', t.schedule);
    end loop;
  end loop;
  return v_out;
end;
$$;

create or replace function public.signale_v2_cron_zurueck()
returns int language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare f record; j record; v_n int := 0;
begin
  for f in select * from public.signale_v2_cron_fusion loop
    if exists (select 1 from cron.job where jobname = f.neu) then perform cron.unschedule(f.neu); end if;
  end loop;
  for j in select * from public.signale_v2_cron_vorher loop
    if exists (select 1 from cron.job where jobname = j.jobname) then perform cron.unschedule(j.jobname); end if;
    perform cron.schedule(j.jobname, j.schedule, j.command);
    v_n := v_n + 1;
  end loop;
  delete from public.signale_v2_cron_vorher;
  return v_n;
end;
$$;
revoke all on function public.signale_v2_cron_anwenden(), public.signale_v2_cron_zurueck() from public, anon, authenticated;

-- ⑤ paliers en Std. (pas urgents) : 0 = porteur (à la Frist), 1 = Vertretung (+4 Std.), 2 = GF (+8 Std.) ; null = type en Werktage
create or replace function public.signale_v2_stufe(p_typ text, p_seit timestamptz, p_jetzt timestamptz default now())
returns int language sql stable security definer set search_path to 'public', 'pg_temp' as $$
  select case when p.frist_std is null or p_seit is null then null
              when p_jetzt < p_seit + make_interval(secs => (p.frist_std * 3600)::double precision) then null
              when p_jetzt < p_seit + make_interval(secs => ((p.frist_std + 4) * 3600)::double precision) then 0
              when p_jetzt < p_seit + make_interval(secs => ((p.frist_std + 8) * 3600)::double precision) then 1
              else 2 end
    from public.signale_v2_plan p where p.typ = p_typ;
$$;
