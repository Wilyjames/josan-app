-- =============================================================================
--  V5.f (16.11.2026, DIAG) — JUGES SERVEUR de la vague V5 (164 clés read_from, ln:postfach_tafel retirée par V5.b révisé :
--  138 « an », 26 « ein »). À jouer au STAGING, APRÈS la pose de V5.
--  LECTURE SEULE : des SELECT ; les juges de session sont dans une transaction
--  ANNULÉE (begin … rollback). Rien n'est écrit, la carte n'est pas touchée.
--  Source : code 8b2c35a640, banc m6/diag-v5f-1116 (src/__tests__/v5f/).
--  <UUID_…> : comptes de TEST qui EXISTENT au staging, à remplacer.
--
--  30 des 164 clés sont nommées par le serveur : 27 par des fonctions SQL
--  vivantes, notify:id_stabil par l'edge notify (=== "ein"), et 2 seulement en
--  commentaire (verlauf.ein_lesen, unterkunft:meldung_status). Les 134 autres
--  sont lues par le client seul.
--  LA POSE ÉCRIT (triggers d'app_config, mesuré sur PGlite) : la spec eigen de
--  state:notation (part « dispo » : +10 chemins masqués) et 10 lignes dans
--  e7_432970_zusatz — c'est le geste des clés notation:*. J5 le vérifie.
-- =============================================================================

-- J0 · EXISTENCE des portes. Attendu : 13 lignes « ok ».
select f.sig, case when to_regprocedure(f.sig) is null then 'fehlt' else 'ok' end as stand
  from (values ('public.app_state_datei_waise_an()'), ('public.app_state_fileindex_dispo_an()'), ('public.backfill_nur_leere_an()'),
    ('public.d8_buero_zeilen()'), ('public.d8_ohne_zuweisungen()'), ('public.d8_zuweisungen_zu()'), ('public.app_state_a20_an()'),
    ('public.db_pflichten_an()'), ('public.g38_eine_fiche_ein_konto_ein()'), ('public.plan_sicht_pro_zelle_an()'),
    ('public.plan_nur_schreiben_plan_an()'), ('public.app_state_schalter_an(text)'), ('public.app_state_eigen_lesen(text)')) f(sig);

-- J1 · LA CARTE. Attendu : 0 ligne (les 164 clés à leur valeur).
with v5(k, w) as (values
    ('abwesenheit:zurueck_ehrlich', 'an'),
    ('anforderungen.antwort_vor_ort', 'an'),
    ('anforderungen.austritt_filter', 'an'),
    ('anmeldung:speicher_voll_raeumen', 'an'),
    ('antraege:gespraech_teamleiter', 'an'),
    ('antraege:vorschuss_storno_gleicher_monat', 'an'),
    ('app_state.datei_waise_eng', 'ein'),
    ('app_state.fileindex_dispo_eng', 'ein'),
    ('arbeitsunfall:unfall_ohne_fileindex', 'an'),
    ('audit:kennzahlen_schirm', 'an'),
    ('audit:mappe_pdf', 'an'),
    ('backfill:nur_leere', 'an'),
    ('chat:alle_entfernen_leitung', 'an'),
    ('cockpit:metier', 'an'),
    ('d8:buero_zeilen', 'an'),
    ('d8:ohne_zuweisungen', 'an'),
    ('d8:zuweisungen_zu', 'an'),
    ('datei:eigene_mit_rolle', 'an'),
    ('datencenter:fakt_ohne_ids', 'an'),
    ('datencenter:nur_sichtbare_quellen', 'an'),
    ('datencenter:plan_erledigt_bleibt', 'an'),
    ('db:pflichten', 'ein'),
    ('dokument:freigabe_je_fassung', 'an'),
    ('dokument:unterschrift_nach_freigabe', 'an'),
    ('dokumente:korrektur_feld_recht', 'an'),
    ('durchfuehrung.abschluss_pruefung', 'an'),
    ('durchfuehrung.befehl_ueberschreibungen', 'an'),
    ('durchfuehrung.haken_mit_grund', 'an'),
    ('durchfuehrung.kontrolle_cadenas', 'an'),
    ('durchfuehrung.masse_gesehen', 'an'),
    ('durchfuehrung.wiederoeffnen_mit_grund', 'an'),
    ('entscheidungen:quelle_label', 'an'),
    ('fahrgemeinschaft:handfahrten_ma', 'an'),
    ('fahrgemeinschaft:plaetze_deckel', 'an'),
    ('fahrgemeinschaft_register_recht', 'an'),
    ('flotte:fuelwk_treffpunkt', 'an'),
    ('fuhrpark.fiche_fassung', 'ein'),
    ('fuhrpark:fuehrerschein_nur_lesen', 'an'),
    ('fuhrpark:fz02_fristen_glocken', 'an'),
    ('fuhrpark:fz04_tuev_grenzen', 'an'),
    ('fuhrpark:gf11_reparatur_freigabe', 'an'),
    ('fuhrpark:schaden_jedes_fahrzeug', 'an'),
    ('fuhrpark:team_sicht', 'ein'),
    ('geraet:berechtigungen', 'an'),
    ('glocke:erinnerung_homonym_refus', 'an'),
    ('glocke:stichtag_accuse_knopf', 'an'),
    ('heute:fg_abgefahren_weg', 'an'),
    ('josan.dimensionen', 'ein'),
    ('ketten.ja_an_ersatz', 'an'),
    ('ketten.vorbereitet_nicht_laeuft', 'an'),
    ('komm:abwesenheit_maske', 'an'),
    ('komm:tl_ohne_dispo_faden', 'an'),
    ('konto.eine_fiche_ein_konto', 'ein'),
    ('koordination:befund_wiederkehr', 'an'),
    ('koordination:bericht_kennzahlen', 'an'),
    ('koordination:frist_pflicht_auftrag', 'an'),
    ('kraftstoff:anfrage_korrektur', 'ein'),
    ('kraftstoff:lohnabzug_recht_streng', 'ein'),
    ('kraftstoff:offline_wartet_netz', 'ein'),
    ('kraftstoff:pruefung_glocke_immer', 'ein'),
    ('kraftstoff:rueckzahlung_ausnahme', 'ein'),
    ('kraftstoff:rueckzahlung_nur_genehmigt', 'an'),
    ('leerstand:eine_regel', 'an'),
    ('lesen:fehler_gnade', 'an'),
    ('ln:annehmen_nach_zuordnung', 'an'),
    ('ln:digital_hinweis', 'an'),
    ('ln:dossier_monatssperre', 'ein'),
    ('ln:folge_ln', 'an'),
    ('ln:foto_pdf', 'an'),
    ('ln:kompass_nur_gelesen', 'an'),
    ('ln:papier_pruefen', 'an'),
    ('ln:rechnung_rueckweg', 'an'),
    ('ln:zeitraum_baustelle', 'an'),
    ('ma.psa_unterschrift_streng', 'an'),
    ('ma:heute_karte', 'an'),
    ('ma:meine_dokumente', 'an'),
    ('ma:meine_meldungen', 'an'),
    ('ma:nur_ansicht_ohne_tuer', 'an'),
    ('ma:schichten_nur_versendet', 'an'),
    ('ma:startpunkt_meldung', 'an'),
    ('ma:wa_ohne_verbergen', 'an'),
    ('material.ausgabe_lot', 'ein'),
    ('material.fiche_fassung', 'ein'),
    ('material.ma_verlust_melden', 'ein'),
    ('material:entwurf_veraltet_pruefen', 'an'),
    ('material:fehlschlag_wache_nur_schreiber', 'an'),
    ('material:miete_formular_zeigen', 'an'),
    ('material:miete_menge_spalte', 'an'),
    ('material:transfer_grau_mit_grund', 'an'),
    ('material:uebergabe_nur_empfaenger', 'an'),
    ('material_inventarfeld_recht', 'an'),
    ('material_teilannahme_fehlt', 'an'),
    ('nk:keine_doppel_massnahme', 'an'),
    ('notation:abzug_nach_grund', 'an'),
    ('notation:bewertet_schliesst', 'an'),
    ('notation:bitte_zur_karte', 'an'),
    ('notation:dispo_ohne_stellungnahme', 'an'),
    ('notation:dispo_zusammenfassung', 'an'),
    ('notation:hilfe_objektiv', 'an'),
    ('notation:objektiv_mit_punkten', 'an'),
    ('notation:relecture_attendue', 'an'),
    ('notifications:postfach_ohne_ziel_kein_plan', 'an'),
    ('notify:id_stabil', 'ein'),
    ('perf:akte_nur_mit_recht', 'an'),
    ('perf:ma_heute_wartet', 'an'),
    ('perf:profil_merken_5min', 'an'),
    ('perf:start_nach_laden', 'an'),
    ('plan:kandidat_lohn_nur_recht', 'an'),
    ('plan:sicht_pro_zelle', 'an'),
    ('plan:treffpunkt_nur_uk_kraft', 'an'),
    ('planung:edit_monat_zu', 'an'),
    ('planung:globale_demo_kv', 'an'),
    ('planung:globale_demo_sperre', 'an'),
    ('planung:lokaler_flag_nur_ohne_team', 'ein'),
    ('planung:nur_schreiben_plan', 'an'),
    ('postfach:lohn', 'an'),
    ('postfach:unterkunft', 'an'),
    ('qm:kontrolle_je_besuch', 'an'),
    ('qm:nk_bewertung_offen', 'an'),
    ('qm:nk_eigene_glocke', 'an'),
    ('smart.band_sieben', 'ein'),
    ('smart.erfahrung_verbunden', 'ein'),
    ('smart.ki_knopf', 'ein'),
    ('smart.verbunden_alle', 'ein'),
    ('smart:bilanz_luecke', 'ein'),
    ('stammdaten:start_suche', 'an'),
    ('statistik.aktion_wartet_relesen', 'an'),
    ('statistik.befund_nach_abschluss', 'an'),
    ('statistik.entscheidung_frist_pflicht', 'an'),
    ('statistik.ergebnis_gemerkt', 'an'),
    ('statistik.korrektur_nur_geaendert', 'an'),
    ('statistik.lohn_unbekannt_export', 'an'),
    ('statistik.perioden_berlin_tag', 'an'),
    ('statistik:eingang_gedeckelt', 'an'),
    ('statistik:lohnkosten_server', 'an'),
    ('suche:antraege_recht', 'an'),
    ('suche:rechnungen_nur_recht', 'an'),
    ('team:entwurf_je_person', 'an'),
    ('todo:fremde_abteilung_sperre', 'an'),
    ('todo:frist_erinnerung', 'an'),
    ('todo:team_person_allein', 'an'),
    ('tuer_nachtschicht_ende', 'an'),
    ('ui:bereich_pastille_ziel', 'an'),
    ('ui:fehlerzustand', 'an'),
    ('ui:responsive_gesamt', 'an'),
    ('ui:toast_rueckgaengig', 'an'),
    ('unterkunft:austritt_monat_zu', 'an'),
    ('unterkunft:kaution_schluessel', 'an'),
    ('unterkunft:meldung_status', 'an'),
    ('unterweisung:nur_eigene', 'an'),
    ('verlauf.ein_lesen', 'an'),
    ('verlauf:archiv_tabelle', 'an'),
    ('verwaltung:ablauf_j7_hoch', 'an'),
    ('verwaltung:av02_bestandsschutz_erneuerung', 'ein'),
    ('verwaltung:av17_schulung_monat_zu', 'ein'),
    ('verwaltung:kosten_archiviert', 'an'),
    ('verwaltung:medizin_name_bewahren', 'an'),
    ('verwaltung:papierkorb_spur', 'an'),
    ('verwaltung:pflicht_freigabe_glocke', 'an'),
    ('verwaltung:psa_zweite_lieferung', 'an'),
    ('verwaltung:urlaub_saisie_fest', 'ein'),
    ('waechter:glocke_nur_mit_recht', 'an'),
    ('waechter:glocken_recht', 'an'),
    ('zeiten:ist_offen_bis_antwort', 'an')
)
select v5.k, v5.w as attendu, c.value -> v5.k as wert
  from v5 cross join (select value from public.app_config where key = 'read_from') c
 where (c.value ->> v5.k) is distinct from v5.w;

-- J2 · LES PORTES, sans session. Attendu : 12 × true.
select 'app_state.datei_waise_eng' k, public.app_state_datei_waise_an() an union all
select 'app_state.fileindex_dispo_eng', public.app_state_fileindex_dispo_an() union all
select 'backfill:nur_leere', public.backfill_nur_leere_an() union all
select 'd8:buero_zeilen', public.d8_buero_zeilen() union all
select 'd8:ohne_zuweisungen', public.d8_ohne_zuweisungen() union all
select 'd8:zuweisungen_zu', public.d8_zuweisungen_zu() union all
select 'datei:eigene_mit_rolle', public.app_state_a20_an() union all
select 'db:pflichten', public.db_pflichten_an() union all
select 'konto.eine_fiche_ein_konto', public.g38_eine_fiche_ein_konto_ein() union all
select 'plan:sicht_pro_zelle', public.plan_sicht_pro_zelle_an() union all
select 'planung:nur_schreiben_plan', public.plan_nur_schreiben_plan_an() union all
select 'kraftstoff:rueckzahlung_nur_genehmigt', public.app_state_schalter_an('kraftstoff:rueckzahlung_nur_genehmigt');

-- J3 · VALEUR CROISÉE : une fonction vivante qui compare une clé V5 à l'AUTRE
--      valeur (« an » au lieu de « ein », ou l'inverse). Attendu : 0 ligne.
with v5(k, w) as (values
    ('abwesenheit:zurueck_ehrlich', 'an'),
    ('anforderungen.antwort_vor_ort', 'an'),
    ('anforderungen.austritt_filter', 'an'),
    ('anmeldung:speicher_voll_raeumen', 'an'),
    ('antraege:gespraech_teamleiter', 'an'),
    ('antraege:vorschuss_storno_gleicher_monat', 'an'),
    ('app_state.datei_waise_eng', 'ein'),
    ('app_state.fileindex_dispo_eng', 'ein'),
    ('arbeitsunfall:unfall_ohne_fileindex', 'an'),
    ('audit:kennzahlen_schirm', 'an'),
    ('audit:mappe_pdf', 'an'),
    ('backfill:nur_leere', 'an'),
    ('chat:alle_entfernen_leitung', 'an'),
    ('cockpit:metier', 'an'),
    ('d8:buero_zeilen', 'an'),
    ('d8:ohne_zuweisungen', 'an'),
    ('d8:zuweisungen_zu', 'an'),
    ('datei:eigene_mit_rolle', 'an'),
    ('datencenter:fakt_ohne_ids', 'an'),
    ('datencenter:nur_sichtbare_quellen', 'an'),
    ('datencenter:plan_erledigt_bleibt', 'an'),
    ('db:pflichten', 'ein'),
    ('dokument:freigabe_je_fassung', 'an'),
    ('dokument:unterschrift_nach_freigabe', 'an'),
    ('dokumente:korrektur_feld_recht', 'an'),
    ('durchfuehrung.abschluss_pruefung', 'an'),
    ('durchfuehrung.befehl_ueberschreibungen', 'an'),
    ('durchfuehrung.haken_mit_grund', 'an'),
    ('durchfuehrung.kontrolle_cadenas', 'an'),
    ('durchfuehrung.masse_gesehen', 'an'),
    ('durchfuehrung.wiederoeffnen_mit_grund', 'an'),
    ('entscheidungen:quelle_label', 'an'),
    ('fahrgemeinschaft:handfahrten_ma', 'an'),
    ('fahrgemeinschaft:plaetze_deckel', 'an'),
    ('fahrgemeinschaft_register_recht', 'an'),
    ('flotte:fuelwk_treffpunkt', 'an'),
    ('fuhrpark.fiche_fassung', 'ein'),
    ('fuhrpark:fuehrerschein_nur_lesen', 'an'),
    ('fuhrpark:fz02_fristen_glocken', 'an'),
    ('fuhrpark:fz04_tuev_grenzen', 'an'),
    ('fuhrpark:gf11_reparatur_freigabe', 'an'),
    ('fuhrpark:schaden_jedes_fahrzeug', 'an'),
    ('fuhrpark:team_sicht', 'ein'),
    ('geraet:berechtigungen', 'an'),
    ('glocke:erinnerung_homonym_refus', 'an'),
    ('glocke:stichtag_accuse_knopf', 'an'),
    ('heute:fg_abgefahren_weg', 'an'),
    ('josan.dimensionen', 'ein'),
    ('ketten.ja_an_ersatz', 'an'),
    ('ketten.vorbereitet_nicht_laeuft', 'an'),
    ('komm:abwesenheit_maske', 'an'),
    ('komm:tl_ohne_dispo_faden', 'an'),
    ('konto.eine_fiche_ein_konto', 'ein'),
    ('koordination:befund_wiederkehr', 'an'),
    ('koordination:bericht_kennzahlen', 'an'),
    ('koordination:frist_pflicht_auftrag', 'an'),
    ('kraftstoff:anfrage_korrektur', 'ein'),
    ('kraftstoff:lohnabzug_recht_streng', 'ein'),
    ('kraftstoff:offline_wartet_netz', 'ein'),
    ('kraftstoff:pruefung_glocke_immer', 'ein'),
    ('kraftstoff:rueckzahlung_ausnahme', 'ein'),
    ('kraftstoff:rueckzahlung_nur_genehmigt', 'an'),
    ('leerstand:eine_regel', 'an'),
    ('lesen:fehler_gnade', 'an'),
    ('ln:annehmen_nach_zuordnung', 'an'),
    ('ln:digital_hinweis', 'an'),
    ('ln:dossier_monatssperre', 'ein'),
    ('ln:folge_ln', 'an'),
    ('ln:foto_pdf', 'an'),
    ('ln:kompass_nur_gelesen', 'an'),
    ('ln:papier_pruefen', 'an'),
    ('ln:rechnung_rueckweg', 'an'),
    ('ln:zeitraum_baustelle', 'an'),
    ('ma.psa_unterschrift_streng', 'an'),
    ('ma:heute_karte', 'an'),
    ('ma:meine_dokumente', 'an'),
    ('ma:meine_meldungen', 'an'),
    ('ma:nur_ansicht_ohne_tuer', 'an'),
    ('ma:schichten_nur_versendet', 'an'),
    ('ma:startpunkt_meldung', 'an'),
    ('ma:wa_ohne_verbergen', 'an'),
    ('material.ausgabe_lot', 'ein'),
    ('material.fiche_fassung', 'ein'),
    ('material.ma_verlust_melden', 'ein'),
    ('material:entwurf_veraltet_pruefen', 'an'),
    ('material:fehlschlag_wache_nur_schreiber', 'an'),
    ('material:miete_formular_zeigen', 'an'),
    ('material:miete_menge_spalte', 'an'),
    ('material:transfer_grau_mit_grund', 'an'),
    ('material:uebergabe_nur_empfaenger', 'an'),
    ('material_inventarfeld_recht', 'an'),
    ('material_teilannahme_fehlt', 'an'),
    ('nk:keine_doppel_massnahme', 'an'),
    ('notation:abzug_nach_grund', 'an'),
    ('notation:bewertet_schliesst', 'an'),
    ('notation:bitte_zur_karte', 'an'),
    ('notation:dispo_ohne_stellungnahme', 'an'),
    ('notation:dispo_zusammenfassung', 'an'),
    ('notation:hilfe_objektiv', 'an'),
    ('notation:objektiv_mit_punkten', 'an'),
    ('notation:relecture_attendue', 'an'),
    ('notifications:postfach_ohne_ziel_kein_plan', 'an'),
    ('notify:id_stabil', 'ein'),
    ('perf:akte_nur_mit_recht', 'an'),
    ('perf:ma_heute_wartet', 'an'),
    ('perf:profil_merken_5min', 'an'),
    ('perf:start_nach_laden', 'an'),
    ('plan:kandidat_lohn_nur_recht', 'an'),
    ('plan:sicht_pro_zelle', 'an'),
    ('plan:treffpunkt_nur_uk_kraft', 'an'),
    ('planung:edit_monat_zu', 'an'),
    ('planung:globale_demo_kv', 'an'),
    ('planung:globale_demo_sperre', 'an'),
    ('planung:lokaler_flag_nur_ohne_team', 'ein'),
    ('planung:nur_schreiben_plan', 'an'),
    ('postfach:lohn', 'an'),
    ('postfach:unterkunft', 'an'),
    ('qm:kontrolle_je_besuch', 'an'),
    ('qm:nk_bewertung_offen', 'an'),
    ('qm:nk_eigene_glocke', 'an'),
    ('smart.band_sieben', 'ein'),
    ('smart.erfahrung_verbunden', 'ein'),
    ('smart.ki_knopf', 'ein'),
    ('smart.verbunden_alle', 'ein'),
    ('smart:bilanz_luecke', 'ein'),
    ('stammdaten:start_suche', 'an'),
    ('statistik.aktion_wartet_relesen', 'an'),
    ('statistik.befund_nach_abschluss', 'an'),
    ('statistik.entscheidung_frist_pflicht', 'an'),
    ('statistik.ergebnis_gemerkt', 'an'),
    ('statistik.korrektur_nur_geaendert', 'an'),
    ('statistik.lohn_unbekannt_export', 'an'),
    ('statistik.perioden_berlin_tag', 'an'),
    ('statistik:eingang_gedeckelt', 'an'),
    ('statistik:lohnkosten_server', 'an'),
    ('suche:antraege_recht', 'an'),
    ('suche:rechnungen_nur_recht', 'an'),
    ('team:entwurf_je_person', 'an'),
    ('todo:fremde_abteilung_sperre', 'an'),
    ('todo:frist_erinnerung', 'an'),
    ('todo:team_person_allein', 'an'),
    ('tuer_nachtschicht_ende', 'an'),
    ('ui:bereich_pastille_ziel', 'an'),
    ('ui:fehlerzustand', 'an'),
    ('ui:responsive_gesamt', 'an'),
    ('ui:toast_rueckgaengig', 'an'),
    ('unterkunft:austritt_monat_zu', 'an'),
    ('unterkunft:kaution_schluessel', 'an'),
    ('unterkunft:meldung_status', 'an'),
    ('unterweisung:nur_eigene', 'an'),
    ('verlauf.ein_lesen', 'an'),
    ('verlauf:archiv_tabelle', 'an'),
    ('verwaltung:ablauf_j7_hoch', 'an'),
    ('verwaltung:av02_bestandsschutz_erneuerung', 'ein'),
    ('verwaltung:av17_schulung_monat_zu', 'ein'),
    ('verwaltung:kosten_archiviert', 'an'),
    ('verwaltung:medizin_name_bewahren', 'an'),
    ('verwaltung:papierkorb_spur', 'an'),
    ('verwaltung:pflicht_freigabe_glocke', 'an'),
    ('verwaltung:psa_zweite_lieferung', 'an'),
    ('verwaltung:urlaub_saisie_fest', 'ein'),
    ('waechter:glocke_nur_mit_recht', 'an'),
    ('waechter:glocken_recht', 'an'),
    ('zeiten:ist_offen_bis_antwort', 'an')
)
select v5.k, v5.w as posee, p.oid::regprocedure::text as fonktion, m[2] as compare
  from v5
  join pg_proc p on p.prosrc like '%' || v5.k || '%'
  join pg_namespace n on n.oid = p.pronamespace and n.nspname not in ('pg_catalog', 'information_schema')
  cross join lateral regexp_matches(p.prosrc, '''' || replace(v5.k, '.', '\.') || '''[^;]{0,160}?(=|<>|is distinct from)\s*''(an|ein)''', 'g') m
 where m[2] <> v5.w;

-- J4 · TÉMOIN de J3 : ces 5 clés sont bien lues par des fonctions vivantes. Attendu : n ≥ 5 (9 au gel).
with v5(k) as (values ('d8:ohne_zuweisungen'), ('db:pflichten'), ('fuhrpark:team_sicht'), ('smart.ki_knopf'), ('ma:meine_dokumente'))
select count(*) as n from v5 join pg_proc p on p.prosrc like '%' || v5.k || '%';

-- J5 · CE QUE LA POSE A ÉCRIT. Attendu : 10 lignes posées à l'heure de la pose,
--      aufgehoben_am vide ; et la spec de state:notation porte ces 10 chemins.
select id, pfad, gesetzt_am, aufgehoben_am from public.e7_432970_zusatz order by id;
select jsonb_array_length(spec -> 'dispo' -> 'ohne' -> 0 -> 'pfade') as pfade_dispo_ohne
  from public.app_state_eigen_spec where grundschluessel = 'state:notation';   -- attendu : celui d'avant la pose + 10 (au gel : 4 → 14)

-- J6 · DE SESSION. Sous V5 un Dispo ne lit plus la ligne ENTIÈRE de state:fileindex,
--      garde l'écriture, et lit sa PART par app_state_eigen_lesen.
--      Attendu par profil : zeile_sichtbar = 0, lesbar = false, schreibbar = LA VALEUR D'AVANT LA POSE
--      (corrigé 17:50Z : la porte V5 recalcule le verdict d'aujourd'hui ; au staging lnb, teamleiter et
--      verwaltung sont false avant comme après), part = l'enveloppe {value, version} sans erreur, dont
--      value est un tableau. Contrôles, dans la même transaction de session (avant le rollback) :
--        select set_config('app.fileindex_dispo_frei', 'ja', true);
--        select public.app_state_schreibbar('state:fileindex') as schreibbar_avant_v5;   -- = schreibbar ci-dessous
--        select jsonb_typeof((public.app_state_eigen_lesen('state:fileindex') ->> 'value')::jsonb);   -- array
begin;
select set_config('request.jwt.claims', json_build_object('sub', '<UUID_material>', 'role', 'authenticated')::text, true);
set local role authenticated;
select 'material' as profil,
       (select count(*) from public.app_state where key = 'state:fileindex') as zeile_sichtbar,
       public.app_state_lesbar('state:fileindex') as lesbar, public.app_state_schreibbar('state:fileindex') as schreibbar,
       left(public.app_state_eigen_lesen('state:fileindex')::text, 80) as part;
rollback;
begin;
select set_config('request.jwt.claims', json_build_object('sub', '<UUID_lnb>', 'role', 'authenticated')::text, true);
set local role authenticated;
select 'lnb' as profil,
       (select count(*) from public.app_state where key = 'state:fileindex') as zeile_sichtbar,
       public.app_state_lesbar('state:fileindex') as lesbar, public.app_state_schreibbar('state:fileindex') as schreibbar,
       left(public.app_state_eigen_lesen('state:fileindex')::text, 80) as part;
rollback;
begin;
select set_config('request.jwt.claims', json_build_object('sub', '<UUID_einsatzleiter>', 'role', 'authenticated')::text, true);
set local role authenticated;
select 'einsatzleiter' as profil,
       (select count(*) from public.app_state where key = 'state:fileindex') as zeile_sichtbar,
       public.app_state_lesbar('state:fileindex') as lesbar, public.app_state_schreibbar('state:fileindex') as schreibbar,
       left(public.app_state_eigen_lesen('state:fileindex')::text, 80) as part;
rollback;
begin;
select set_config('request.jwt.claims', json_build_object('sub', '<UUID_teamleiter>', 'role', 'authenticated')::text, true);
set local role authenticated;
select 'teamleiter' as profil,
       (select count(*) from public.app_state where key = 'state:fileindex') as zeile_sichtbar,
       public.app_state_lesbar('state:fileindex') as lesbar, public.app_state_schreibbar('state:fileindex') as schreibbar,
       left(public.app_state_eigen_lesen('state:fileindex')::text, 80) as part;
rollback;
begin;
select set_config('request.jwt.claims', json_build_object('sub', '<UUID_lohn>', 'role', 'authenticated')::text, true);
set local role authenticated;
select 'lohn' as profil,
       (select count(*) from public.app_state where key = 'state:fileindex') as zeile_sichtbar,
       public.app_state_lesbar('state:fileindex') as lesbar, public.app_state_schreibbar('state:fileindex') as schreibbar,
       left(public.app_state_eigen_lesen('state:fileindex')::text, 80) as part;
rollback;
begin;
select set_config('request.jwt.claims', json_build_object('sub', '<UUID_verwaltung>', 'role', 'authenticated')::text, true);
set local role authenticated;
select 'verwaltung' as profil,
       (select count(*) from public.app_state where key = 'state:fileindex') as zeile_sichtbar,
       public.app_state_lesbar('state:fileindex') as lesbar, public.app_state_schreibbar('state:fileindex') as schreibbar,
       left(public.app_state_eigen_lesen('state:fileindex')::text, 80) as part;
rollback;
begin;
select set_config('request.jwt.claims', json_build_object('sub', '<UUID_chefin>', 'role', 'authenticated')::text, true);
set local role authenticated;
select 'chefin' as profil,
       (select count(*) from public.app_state where key = 'state:fileindex') as zeile_sichtbar,
       public.app_state_lesbar('state:fileindex') as lesbar, public.app_state_schreibbar('state:fileindex') as schreibbar,
       left(public.app_state_eigen_lesen('state:fileindex')::text, 80) as part;
rollback;
begin;
select set_config('request.jwt.claims', json_build_object('sub', '<UUID_master>', 'role', 'authenticated')::text, true);
set local role authenticated;
select 'master' as profil,
       (select count(*) from public.app_state where key = 'state:fileindex') as zeile_sichtbar,
       public.app_state_lesbar('state:fileindex') as lesbar, public.app_state_schreibbar('state:fileindex') as schreibbar,
       left(public.app_state_eigen_lesen('state:fileindex')::text, 80) as part;
rollback;
