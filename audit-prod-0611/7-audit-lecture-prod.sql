begin read only;
-- =============================================================================
-- AUDIT 7 — LECTURE SEULE DE LA BASE DE PRODUCTION josan-app (Supabase)
-- =============================================================================
-- À coller TEL QUEL dans Supabase → SQL Editor → Run, par le propriétaire.
--
-- CE QUE FAIT CE SCRIPT : rien d'autre que lire.
--   · une transaction READ ONLY (toute écriture serait refusée par Postgres),
--     fermée par ROLLBACK ;
--   · un seul SET : statement_timeout = 20 s, local à la transaction ;
--   · pas de DO, pas de fonction créée, pas de table temporaire ;
--   · UNE SEULE requête SELECT, pour que l'éditeur Supabase (qui n'affiche
--     qu'un résultat) rende tout : chaque ligne porte un code [Qn.mm] (colonne
--     q), un rang (colonne n) et son contenu en JSON (colonne ligne).
--   · les objets qui peuvent manquer (tables de l'application récentes,
--     pg_stat_statements) sont lus par query_to_xml() derrière un test
--     to_regclass() : absents, ils rendent une ligne « absente » au lieu de
--     faire échouer le tout.
--
-- RIEN DE PERSONNEL DANS LA SORTIE : noms d'objets, comptes, tailles, dates.
--   · jamais une valeur de app_state, jamais un e-mail, jamais un nom ;
--   · les clés KV sont rendues masquées (uuid → {uuid}, e-mail → {email}) ;
--   · le texte des requêtes de pg_stat_statements est tronqué à 120
--     caractères, ses littéraux remplacés par '?', uuid et e-mails masqués ;
--   · pg_stat_activity : comptes par état, jamais le texte des requêtes.
--
-- Liste des versions de migration du dépôt : supabase/migrations du code en
-- production (578 fichiers, dernier 20261105090200).
-- =============================================================================

set local statement_timeout = '20s';

with
-- Les migrations du dépôt (version, nom de fichier sans .sql).
repo_mig(version, name) as (
  values
  ('20260717000000', 'baseline_dev'),
  ('20260717000001', 'enums'),
  ('20260717000002', 'tables_kern'),
  ('20260717000003', 'event_log'),
  ('20260717000004', 'triggers_planung'),
  ('20260717000005', 'rls'),
  ('20260717100000', 'p2_notifications_tables'),
  ('20260717100001', 'p2_bestaetigung_rpcs'),
  ('20260717100002', 'p2_notification_triggers'),
  ('20260717200000', 'p3_fuhrpark_dateien'),
  ('20260717200001', 'p3_kraftstoff_tables'),
  ('20260717200002', 'p3_kraftstoff_rpcs'),
  ('20260717300000', 'p4_ln_re_tables'),
  ('20260717300001', 'p4_ln_re_rpcs'),
  ('20260717300002', 'p4_ln_re_triggers'),
  ('20260717350000', 'p4korr_ln_zeitraum'),
  ('20260717360000', 'ln_rechnung_zeitraum'),
  ('20260718400000', 'p5_dokumente_kosten_notation_todos'),
  ('20260718500000', 'p6_chat_schicht'),
  ('20260718700000', 'p7_statistik_rentabilitaet'),
  ('20260718990000', 'seed_config'),
  ('20260718991000', 'auth_hook_user_role'),
  ('20260719000000', 'p8_profiles_droles'),
  ('20260724100000', 'p9a_notifications_ziel_quelle'),
  ('20260724110000', 'p9b_realtime_publikation'),
  ('20260724120000', 'p9c_profiles_rolle_v1_v2'),
  ('20260724130000', 'p9d_fuhrpark_dokumente'),
  ('20260724140000', 'p9e_flip_chat_tables'),
  ('20260724150000', 'p9f_auth_hook_rls_zugriff'),
  ('20260724160000', 'p9g_jwt_multi_rollen'),
  ('20260724170000', 'p9h_spaltenrechte_multi_rollen'),
  ('20260724180000', 'p9i_rolle_v2_automatisch'),
  ('20260724190000', 'p9j_flip_planung_kraftstoff'),
  ('20260724200000', 'p9k_ln_v2kv_sidecar'),
  ('20260724210000', 'p9l_ln_zustaendigkeit'),
  ('20260724220000', 'p9m_pruefung_sakra_regel'),
  ('20260724230000', 'p9n_rollback_lesequelle_kv'),
  ('20260724240000', 'p9o_pruefung_rollback'),
  ('20260724250000', 'p9p_rollback_funktionen'),
  ('20260806000000', 'app_state_version_cas'),
  ('20260807000000', 'app_state_rls'),
  ('20260809000000', 'rolle_unterkunft_fg_pm'),
  ('20260809000100', 'rolle_zuordnung_drei_neue'),
  ('20260813120000', 'app_state_lohn_rollen'),
  ('20260827120000', 'anon_grants_widerrufen'),
  ('20260827140000', 'anon_execute_widerrufen'),
  ('20260828070000', 'n370_lohnsaetze_geburt'),
  ('20260828100000', 'n389_rolle_folgt_drole'),
  ('20260828110000', 'n388_geisterpolicy_authenticated_all'),
  ('20260828120000', 'n370_lohnsaetze_geste4_blob_raeumen'),
  ('20260902140000', 'n403_personalakte'),
  ('20260902180000', 'n403_suite_schreibrecht'),
  ('20260902190000', 'q23_lohn_lesen_einsatzleitung'),
  ('20260903031700', 'rolle_aus_drole_drei_profile'),
  ('20260903090000', 'q13_drei_profile_rechte'),
  ('20260903091000', 'q15_lohnsatz_select'),
  ('20260903092000', 'renvoi26_kosten_zuordnung_manuell_text'),
  ('20260904120000', 'r7_kosten_zuordnung_zuruecksetzen'),
  ('20260905093000', 's35_dokumentregel_serverseitig'),
  ('20260905130000', 's37_sonstiger_antrag_typ_sonstige'),
  ('20260905150000', 'e20_noten_vorschlag_vor_der_note'),
  ('20260906235500', 'admin_speicher_statistik'),
  ('20260907100000', 'dokument_kategorie_aufenthalt_arbeit'),
  ('20260911100000', 'pruefungsschein_pro_funktion'),
  ('20260912070000', 'audit_rls_zwei_tische_und_authenticated'),
  ('20260912120000', 'chat_eine_zeile_je_nachricht'),
  ('20260912130000', 'demo_praefix_umgeht_lohn_und_personal_nicht_mehr'),
  ('20260912135000', 'reprise_hilfen_als_array_und_objekt'),
  ('20260912140000', 'm1_planung_schichten_eigene_tabellen'),
  ('20260912150000', 'v10_material_durchfuehrung_tische'),
  ('20260912160000', 'ln_und_rechnungen_prozesstabellen'),
  ('20260912170000', 'lohn_buero_prozesstabellen'),
  ('20260912180000', 'kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile'),
  ('20260912190000', 'unterkunft_fahrgemeinschaft_tabellen'),
  ('20260912200000', 'chat_notif_dateien_je_zeile'),
  ('20260912210000', 'verwaltung_personal_notation_prozesstabellen'),
  ('20260912220000', 'projekte_statistik_doku_tabellen'),
  ('20260912230000', 'j1_journale_und_audits'),
  ('20260912240000', 'geo_route_und_anzeige_je_zeile'),
  ('20260912250000', 'fuenf_tische_ohne_politik_werden_geschlossen'),
  ('20260912260000', 'die_uebernahme_gehoert_nicht_den_benutzern'),
  ('20260912270000', 'k1_tabellenklassen_und_bestand'),
  ('20260912280000', 'k2_divergenzmarke'),
  ('20260912290000', 'k3_sicherung_der_tabellen'),
  ('20260912300000', 'eine_baustelle_ist_ihr_name'),
  ('20260912310000', 'zwei_tische_wechseln_die_klasse'),
  ('20260912320000', 'k4b_die_gesten_erreichen_den_browser'),
  ('20260912330000', 'k4_werksreset_erreicht_die_tabellen'),
  ('20260912340000', 'k4c_die_zwei_neuen_tische_bekommen_ihre_klasse'),
  ('20260912350000', 'k5_abschluesse_folgen_ihrer_materie'),
  ('20260912360000', 'k6_die_kaskade_erreicht_die_tabellen'),
  ('20260912370000', 'k4d_der_werksreset_zerstoert_nicht_was_er_schuetzen_soll'),
  ('20260912380000', 'k3b_die_wiederherstellung_zerstoert_auch_nichts'),
  ('20260912390000', 'k6b_die_kaskade_sucht_wo_die_daten_wirklich_sind'),
  ('20260912400000', 'k6c_die_kaskade_konnte_die_tabellen_nie_erreichen'),
  ('20260913100000', 'jeder_sieht_seine_eigene_unterweisung'),
  ('20260913110000', 'nur_der_master_setzt_den_hausstandard'),
  ('20260913160000', 'statistiker_projektmanager_lohn_select'),
  ('20260913170000', 'die_vierzehn_prozesstabellen_bekommen_ihre_klasse'),
  ('20260924070000', 'lohnklaerung_antwort_der_einsatzleitung'),
  ('20260924100000', 'jeder_sieht_seine_eigene_lohnabrechnung'),
  ('20260925090000', 'push_kette_zustellung'),
  ('20260925090100', 'push_kette_die_uhr'),
  ('20260929001000', 'presence_ist_ein_antrag_klasse_betrieb'),
  ('20260929002000', 'akten_tabelle_und_klasse'),
  ('20260929003000', 'zehn_ausgetretene_in_der_mitarbeitertabelle'),
  ('20260929004000', 'mitarbeiter_traegt_die_ganze_fiche'),
  ('20260929005000', 'seed_doppel_nach_dem_deversement'),
  ('20260929010000', 'ausgangsdokumente_tabelle_und_klasse'),
  ('20260929011000', 'zeitbefunde_tabelle_und_klasse'),
  ('20260930120000', 'ln_postfach_abschluesse'),
  ('20261001010000', 'dokumentregister_tabellen_und_klassen'),
  ('20261001120000', 'qm1_rolle_qualitaetsmanagement'),
  ('20261001120100', 'qm1_rolle_aus_drole_qualitaetsmanagement'),
  ('20261001120200', 'qm1_lohn_lesen_qualitaetsmanagement'),
  ('20261001180000', 'dokumentkatalog_tabelle_und_klasse'),
  ('20261007050000', 'woerterbuch_der_maison_nur_administrator'),
  ('20261008100000', 'w477_fuenf_reprisen_folgen_dem_depot'),
  ('20261008110000', 'w477_anon_fuehrt_keine_funktion_mehr_aus'),
  ('20261008120000', 'w477_register_luegt_nicht_mehr'),
  ('20261009150000', 'lohnkosten_ohne_die_ganze_paie'),
  ('20261010100000', 'w532_plan_woche_schreiben'),
  ('20261010110000', 'w532_glocke_tabellen'),
  ('20261010120000', 'w532_glocke_uebernahme'),
  ('20261010130000', 'w532_stammdaten_fiche'),
  ('20261010140000', 'w532_stammdaten_fichen_lesen'),
  ('20261010150000', 'w532_lohnsaetze'),
  ('20261011140000', 'w532_k14_plan_montag_in_berlin'),
  ('20261014170000', 'urgence_1410_mitarbeiter_liest_und_server_adressiert'),
  ('20261016090000', 'bugs947_001_app_state_rechte_serverseitig'),
  ('20261016091000', 'bugs947_t2_app_state_lesen_sensible_schluessel'),
  ('20261016150000', 'bugs947_konto_loeschen_setzt_autor_frei'),
  ('20261016170000', 'bugs947_002_override_delete_mit_where'),
  ('20261018110000', 'train4_lnb_in_sakra_standard'),
  ('20261021225500', 'cpu_2110_kein_40001_mehr'),
  ('20261021234500', 'cpu_2110_app_state_signal'),
  ('20261021235000', 'cpu_2110_notifications_eine_policy'),
  ('20261022000500', 'cpu_2110_app_state_verlaesst_die_publikation'),
  ('20261022130000', 'cpu_2210_plan_woche_schreiben_schneller'),
  ('20261022220000', 'sim5_baustellen_loeschungen_ueberlebt_was_sie_bezeugt'),
  ('20261022221000', 'sim5_push_uhr_ticken_ohne_stau'),
  ('20261022223000', 'sim5_push_zustellung_zaehlt_und_nennt'),
  ('20261022224000', 'sim5_push_probe_geht_sofort'),
  ('20261022233000', 'istzeiten_azk_sonderfall_schreibmatrix'),
  ('20261023000000', 'sim5_ein_gleicher_hinweis_schreibt_sich_einmal'),
  ('20261023001500', 'sim5_o6_nachfassen_in_der_rechtematrix'),
  ('20261023002000', 'sim5_eine_erfundene_quelle_passt_zu_nichts'),
  ('20261023030000', 'sim5_app_state_key_pattern_idx'),
  ('20261023040000', 'sim5_schreibrechte_garde_escalade'),
  ('20261024120000', 'sim5_teamleiter_nur_lesen_standard'),
  ('20261024150000', 'kraftstoff_weg_toleranz_rpc'),
  ('20261024180000', 'semis_antraege_suit_le_code'),
  ('20261024181000', 'semis_antraege_la_troisieme_paire'),
  ('20261024182000', 'la_porte_abwesenheit_revient'),
  ('20261024220000', 'w477_rueckfall_app_state_funktionen'),
  ('20261024230000', 't11_divergenz_gezielt_aufheben'),
  ('20261026100000', 'a01_interne_funktionen_ohne_authenticated'),
  ('20261026200000', 'd03_views_rechte'),
  ('20261026200100', 'm01_profiles_wie_die_plattform'),
  ('20261026200200', 'e01_backfill_zuweisungen_atomar'),
  ('20261026200300', 'd01_app_state_praefix_ueber_index'),
  ('20261026200400', 'd01_advisor_belegte_befunde'),
  ('20261026200500', 'm02_event_log_partition_anlegen_zu'),
  ('20261026200600', 'a03_rollen_vereinigt'),
  ('20261026200700', 'p15_verlauf_append_only'),
  ('20261026210500', 'w2_p14_notifications_updated_at'),
  ('20261026230000', 'kv_spiegel_grundlage'),
  ('20261026230100', 'kvs_dokumente'),
  ('20261026230200', 'kvs_praesenz'),
  ('20261026230300', 'kvs_dispoprofile'),
  ('20261026230400', 'glocke_ohne_kv'),
  ('20261026230500', 'kvs_dossiers'),
  ('20261026230600', 'kvs_kaskaden'),
  ('20261026230700', 'kvs_sentinelle'),
  ('20261026230800', 'kvs_zeitbefunde'),
  ('20261026230900', 'kvs_bestaetigungen'),
  ('20261026231000', 's04_stammdaten_regel_wie_client'),
  ('20261026231100', 'kvs_stammdaten'),
  ('20261026231200', 'kvs_lohnsaetze'),
  ('20261026231300', 'kvs_plan_paritaet'),
  ('20261026231400', 'kvs_verwaltung_urlaubkonto'),
  ('20261027000100', 'glocke_paritaet_nach_ursache'),
  ('20261027000200', 'kvs_unterkunft_entscheidungen'),
  ('20261027000300', 'kvs_material_inventar'),
  ('20261027001100', 'profil_mitarbeiter_verknuepfung'),
  ('20261027001200', 'uebernahme_tankbelegzuordnung_echte_spalten'),
  ('20261027001300', 'app_state_lesen_azkkorrektur'),
  ('20261027010000', 'kv4_teile_werkzeug'),
  ('20261027010100', 'kvs_chat'),
  ('20261027010200', 'kvs_ln'),
  ('20261027010300', 'kvs_lnanfragen'),
  ('20261027010400', 'kvs_akten'),
  ('20261027010500', 'kvs_qualis'),
  ('20261027010600', 'kvs_psaq'),
  ('20261027010700', 'kvs_wa'),
  ('20261027010800', 'kvs_notifstatus'),
  ('20261027010900', 'kvs_geo'),
  ('20261027011000', 'kvs_dokumentationen'),
  ('20261027011100', 'kvs_lohn'),
  ('20261027011200', 'kvs_lohnkosten'),
  ('20261027011300', 'kvs_erinner'),
  ('20261027011400', 'kvs_koordination'),
  ('20261027011500', 'kvs_notation'),
  ('20261027011600', 'kvs_rechnung'),
  ('20261027011700', 'kvs_bareme'),
  ('20261027011800', 'kvs_dokumentregister'),
  ('20261027020000', 'kvs_ist'),
  ('20261027020100', 'kvs_elkontrolle'),
  ('20261027020200', 'kvs_warueck'),
  ('20261027020300', 'kvs_hinweise'),
  ('20261027020400', 'kvs_verf'),
  ('20261027020500', 'kvs_fuelwk'),
  ('20261027020600', 'kvs_kraftstoff'),
  ('20261027020700', 'kvs_antraege'),
  ('20261027020800', 'kvs_personalakte'),
  ('20261027020900', 'kvs_fuhrpark'),
  ('20261027021000', 'kvs_korrektur_werte'),
  ('20261027030000', 'dateien_storage_bucket'),
  ('20261027030100', 'profil_link_behalten'),
  ('20261027030200', 'app_state_lesen_backup_reset'),
  ('20261027030300', 'glocke_ohne_konto_an_dispo'),
  ('20261027030400', 'kvs_verwaltung_dokumente'),
  ('20261027030500', 'planbar_folgt_sperrregel'),
  ('20261027035900', 'w4_rls_schreiben_eigene_eintraege'),
  ('20261027040010', 'app_state_lesen_familien_backup'),
  ('20261027040100', 'app_state_eigen'),
  ('20261027040150', 'app_state_lese_rechte_benannt'),
  ('20261027040200', 'verlauf_eigen'),
  ('20261027040300', 'app_state_lesen_mitarbeiter_scharf'),
  ('20261027040400', 'app_state_lohn_betraege'),
  ('20261027040500', 'app_state_lohn_betraege_scharf'),
  ('20261027040600', 'verlauf_betraege_lohn_saetze'),
  ('20261027040700', 'app_state_gesundheit_dateien'),
  ('20261027040750', 'app_state_stammdaten_projektion'),
  ('20261027040760', 'app_state_stammdaten_scharf'),
  ('20261027040770', 'app_state_lesen_antraege_kraftstoff_ma'),
  ('20261027040780', 'app_state_lesen_antraege_kraftstoff_ma_scharf'),
  ('20261027040785', 'vorschuss_entscheiden_recht'),
  ('20261027040790', 'dateien_register_folgt_dateiregeln'),
  ('20261027040800', 'app_state_gesundheit_dateien_scharf'),
  ('20261027040820', 'personalakte_projektion_qm'),
  ('20261027050000', 'w4_rls_schreiben_teilrechte'),
  ('20261027060000', 'w4_kv_lesen_tabellen'),
  ('20261027070000', 'w4_kv_lesen_eigen'),
  ('20261027080000', 'w4_kv_spiegel_bestaetigungen_material'),
  ('20261027080100', 'w4_kv_spiegel_kaskaden_sentinelle'),
  ('20261027100000', 'kraftstoff_freigegeben_fuer_durchsetzen'),
  ('20261027104400', 'w4_dateien_stand'),
  ('20261027110000', 'w4_schreibmatrix_luecken'),
  ('20261027110100', 'w4_ma_dokumentregister'),
  ('20261027110200', 'w4_schreibmatrix_luecken_2'),
  ('20261027110500', 'w4_kv_lesen_perf'),
  ('20261027110600', 'w4_kv_lesen_eigen_perf'),
  ('20261027120000', 'kraftstoff_doppelbeleg_sperre'),
  ('20261028010000', 'befaehigung_fuehrerschein_setzen'),
  ('20261028020000', 'r32_feldprojektion_qualis'),
  ('20261028020100', 'r32_feldprojektion_antraege'),
  ('20261028020200', 'r32_feldprojektion_rechnungzuordnung'),
  ('20261028020300', 'r32_feldprojektion_ln'),
  ('20261028020400', 'r32_feldprojektion_stammdaten'),
  ('20261028020500', 'r32_schreibprobe'),
  ('20261028020600', 'r32_ma_tausch_je_schicht'),
  ('20261028020700', 'r32_feldprojektion_eigen'),
  ('20261028030000', 'w4_rechte_einheit'),
  ('20261028030100', 'w4_rechte_inhaber_entscheide'),
  ('20261028030200', 'w4_menue_gleich_recht'),
  ('20261028030300', 'w4_qm_alles_lesend'),
  ('20261028030400', 'w4_administrator_sieht_alles'),
  ('20261028030500', 'w4_rolle_v2_tot'),
  ('20261028030700', 'w4_todos_alle_lesen'),
  ('20261028030800', 'w4_personal_akte_lesen'),
  ('20261028030900', 'w4_checkliste_abzeichnen'),
  ('20261028040000', 'stundenkonto_vertragsstunden_recht'),
  ('20261029110000', 'r33_au_vorhanden'),
  ('20261029110100', 'r33_mitarbeiter_umbenennen'),
  ('20261029110200', 'r33_vertragswochenstunden_lohn'),
  ('20261029120100', 'r33_qm_fuhrpark_lesend'),
  ('20261029120200', 'r33_state_material_in_der_schreibmatrix'),
  ('20261029130000', 'r33_doku_schwellen_recht'),
  ('20261029130100', 'r33_planbar_bei_wiedereintritt'),
  ('20261029130200', 'r33_lesestand_je_profil'),
  ('20261029140000', 'r33_lohnkosten_ablage_recht'),
  ('20261029144000', 'r33_qm_ohne_akte'),
  ('20261029150000', 'r32_archiv_marken'),
  ('20261029160000', 'r33_plan_wochen_lesen_gebuendelt'),
  ('20261029160100', 'r33_chatindex_serverseitig'),
  ('20261029160200', 'r33_dokument_setzen'),
  ('20261029160300', 'r34_kv_tabellen_lesen_versioniert'),
  ('20261029160400', 'r34_glocke_unveraendert_lesen'),
  ('20261029160410', 'r34_dokument_setzen_spiegel_nach_wache'),
  ('20261029160420', 'r34_ma_dokumente_linear'),
  ('20261029160500', 'r332_kvs_dokumente_inkrementell'),
  ('20261029160600', 'r34_dokumente_offene_pflicht_zaehlen'),
  ('20261029160610', 'r34_dokumente_koepfe_lesen'),
  ('20261029160620', 'r34_dokumente_ma_lesen'),
  ('20261029165000', 'r34_dispo_verzeichnis_serverseitig'),
  ('20261029165100', 'r34_kaskade_kastenschluessel_exakt'),
  ('20261029165200', 'r34_kaskade_lohnmonat_serverseitig'),
  ('20261029165300', 'r34_kaskade_no_action_abhaengige'),
  ('20261029165400', 'r34_kaskade_vorschau_name_glocke'),
  ('20261029170000', 'r34_checkliste_abzeichnen_vor_ort'),
  ('20261029170100', 'r35_akte_server_bindung'),
  ('20261029170200', 'r35_akte_gruppe_waechst'),
  ('20261029180200', 'r35_material_code_eindeutig'),
  ('20261029180300', 'r35_qm_standard_alle_ansichten'),
  ('20261029180400', 'r35_verlauf_je_domaene'),
  ('20261029180500', 'r35_dispo_projektion'),
  ('20261029180600', 'r35_ma_nur_eigene_zeilen'),
  ('20261029180700', 'r35_ma_fahrgemeinschaft_nachzug'),
  ('20261029180800', 'r35_ma_konto_ohne_dispo_marke'),
  ('20261029180900', 'r35_stammdaten_import_recht'),
  ('20261029181000', 'r35_email_nur_verwaltung'),
  ('20261029190000', 'r35_kvs_monatsabschluss'),
  ('20261030030100', 'ext03_auditmappen_in_der_schreibmatrix'),
  ('20261030030200', 'ext03_dokumente_teilrecht_je_tuer'),
  ('20261030030300', 'ext03_dokumente_wache_nur_geaenderte'),
  ('20261030040000', 'ext04_realtime_kanaele'),
  ('20261030050000', 'ext05_rechnung_rpcs_nur_server'),
  ('20261030060000', 'ext06_datev_personalnr_lohn'),
  ('20261030060100', 'ext06_medizinisch_kein_execute'),
  ('20261030130000', 'ext13_kv_lesen_einmal_zusammensetzen'),
  ('20261030130100', 'ext13_kv_lesen_merken'),
  ('20261030130200', 'ext13_kv_lese_messen'),
  ('20261030130300', 'ext13_ma_sitzung_rollen_einmal'),
  ('20261030130400', 'ext13_ma_teil_merken'),
  ('20261030150000', 'ext15_buero_personal_lohn'),
  ('20261030240000', 'ext17_dokumente_ein_parse'),
  ('20261030240100', 'ext17_dokumente_kopf_stand'),
  ('20261030240200', 'ext17_kopf_stand_ma_geste'),
  ('20261030250000', 'r352_dokumente_notbremse'),
  ('20261030250100', 'ext19_dokumente_loesch_geste'),
  ('20261030250200', 'ext19_dokumente_entfernen_kollision'),
  ('20261030260000', 'ext20_zeiterfassung_sakra_schreibt'),
  ('20261030270000', 'ext21_papierkorb'),
  ('20261030280000', 'r351_dossiers_in_der_schreibmatrix'),
  ('20261030290000', 'ext19_listen_wache'),
  ('20261030300000', 'ext21_papierkorb_stufe2'),
  ('20261030310000', 'r354_buero_zeilen_lohn'),
  ('20261030311000', 'r355_einsatzbereich_wechsel_zeile'),
  ('20261030340000', 'ext21_papierkorb_plan'),
  ('20261030350000', 'ext27_app_state_eigen_viele_lesen'),
  ('20261030350100', 'ext27_dokument_kopf_ohne_bild'),
  ('20261030360100', 'r355_dateien_bucket_ma_schreibregel'),
  ('20261030390000', 'ext32_datei_meta'),
  ('20261030390100', 'ext32_eventlog_stand_server'),
  ('20261030390200', 'ext32_chat_faden_bilanz'),
  ('20261030391000', 'ext38_chat_ungelesen_tabellen'),
  ('20261030400000', 'ext33_e01_backfill_woche_atomar'),
  ('20261030400100', 'ext33_s03_schreib_quittung'),
  ('20261031010000', 'ext28_dateien_paritaet'),
  ('20261031010100', 'ext28_dokument_lesen'),
  ('20261031020000', 'fix_kvs_kaskaden_alle_eintraege'),
  ('20261031021000', 'ext28_d2_dokument_schalter'),
  ('20261031022000', 'ext28_d2_cas_je_fiche'),
  ('20261031070000', 'ext_e_lohnsaetze_form'),
  ('20261031070100', 'ext_e_eintraege_setzen'),
  ('20261031090000', 'kollision_spur'),
  ('20261031090100', 'kollision_spur_drossel'),
  ('20261031091000', 'ext_f1_monatsabschluss_lesen'),
  ('20261031091100', 'ext_f1_monatsabschluss_klasse_betrieb'),
  ('20261031092000', 'ext_f2_unterkunft_form'),
  ('20261031092100', 'ext_f2_fahrgemeinschaft_form'),
  ('20261031093000', 'ext_f2_statistik_qm_form'),
  ('20261031094000', 'ext_f2_planung'),
  ('20261031094100', 'ext_f2_kanaele'),
  ('20261031095000', 'f2_dateien_formtabellen'),
  ('20261031095010', 'f2_kvs_dateien_archiv'),
  ('20261031095020', 'f2_kvs_dateien_status'),
  ('20261031095030', 'f2_kvs_datencenter'),
  ('20261031095040', 'f2_kvs_dokumentkatalog'),
  ('20261031095050', 'f2_kvs_dokumentation_regeln'),
  ('20261031095060', 'f2_kvs_baustellenfotos'),
  ('20261031095070', 'f2_kvs_baustellenfotos_papierkorb'),
  ('20261031095080', 'f2_kvs_ln_postfach'),
  ('20261031095090', 'f2_kvs_fileindex'),
  ('20261031096000', 'ext_f2_legacy_form'),
  ('20261031097000', 'antrag_tausch_recht'),
  ('20261031097010', 'papierkorb_lesen_recht'),
  ('20261031098000', 'ext_f2_lohn_buero_form'),
  ('20261031099300', 'kv4_leeres_objekt'),
  ('20261031099400', 'backfill_woche_sicher'),
  ('20261031099500', 'k4_ma_dokumente_kundenunterschrift'),
  ('20261031099520', 'k4_bestaetigungen_uebernahme_nur_aenderungen'),
  ('20261031099600', 'k4_kopf_stand_fiche'),
  ('20261031099700', 'lohn_zuschlaege_bearbeiten_recht'),
  ('20261031099850', 'w1h_plan_woche_gleichstand'),
  ('20261031099860', 'azk_einstellungen_lesen_schreiben'),
  ('20261031099910', 'erloes_schicht_zuordnung_recht'),
  ('20261031110000', 'k4_ma_einblenden_verborgenes_bleibt'),
  ('20261031110300', 'k4_material_qr_kennung'),
  ('20261031120500', 'd01_fk_index_planschreiben'),
  ('20261031121300', 'k3_recht_pruefung_aufheben'),
  ('20261031122000', 'w1k2_waechter_uhr'),
  ('20261031123500', 'qcm_k12_8b_papierkorb_taegliche_purge_mit_sicherung'),
  ('20261031123600', 'qcm_e1_glocke_absender_tor'),
  ('20261031123601', 'qcm_e2_glocke_nur_aus_der_app'),
  ('20261031123700', 'k05_4b_einsatzplaner_standard_weg'),
  ('20261031123710', 'c13_rolle_folgt_profilwechsel'),
  ('20261031123720', 'c15_anon_tuer_zu'),
  ('20261031123730', 'c14_nur_aktives_profil'),
  ('20261031123800', 'c12_ein_konto_je_akte'),
  ('20261031124000', 'k3_dokumente_vorversionen_archiv'),
  ('20261031124001', 'k3_dokument_kette_archiv'),
  ('20261031127000', 'c1b_ma_chat_konv_wie_27_10'),
  ('20261031137000', 'qcm_r2_einzelrechte'),
  ('20261031138100', 'qcm_b7_urlaubkonto_recht'),
  ('20261031138200', 'qcm_c3_el_ohne_lohn_je_person'),
  ('20261031138300', 'qcm_c3_verlauf_ohne_fixgehalt'),
  ('20261031144500', 'k1_eigen_viele_woche_einmal_parsen'),
  ('20261031146100', 'k1_baustellen_adresse_recht'),
  ('20261031150000', 'qcm_r1_rechte'),
  ('20261031151000', 'k1_material_rueckgabe_einreichen'),
  ('20261031151100', 'k1_material_rueckgabe_grenzen'),
  ('20261031151200', 'k1_material_rueckgabe_server_werte'),
  ('20261031151300', 'k1_material_rueckgabe_mengengrenze'),
  ('20261031151400', 'k1_material_freigabe_linear'),
  ('20261031160000', 'c15_direkt_anon_funktionen_zu'),
  ('20261031160100', 'c15_e16_ma_lesung_dispo_interna'),
  ('20261031160200', 'c15_e18_schreibmatrix_luecken'),
  ('20261031160300', 'c15_e20_finanzen_rentabilitaet'),
  ('20261031160400', 'c15_e22_12_ki_recht'),
  ('20261031160500', 'c15_e19_chat_abteilungen'),
  ('20261031160600', 'c15_e21_server_entscheiden'),
  ('20261031160700', 'c15_e22_14_struktur_nur_dispo'),
  ('20261031161100', 'u1_kern_schreib_zeile'),
  ('20261031161200', 'u1_eventlog_schreib_zeile'),
  ('20261031161300', 'u1_kern_v2'),
  ('20261031161400', 'u1_eventlog_v2'),
  ('20261031161500', 'u1_kern_v2b'),
  ('20261031161600', 'u1_kern_v2d'),
  ('20261031161700', 'u1_kern_v2e_pruefen'),
  ('20261031161800', 'u1_kern_v2g_geste_blob'),
  ('20261031161900', 'u1_kern_v2h_fremd'),
  ('20261031161950', 'u1_kern_n1_muster_schutz'),
  ('20261031163310', 'u3_lohnsaetze_zeile_anmelden'),
  ('20261031163320', 'u3_kaskade_journal_zeile_anmelden'),
  ('20261031163330', 'u3_praesenz_zeile_anmelden'),
  ('20261031163340', 'u3_notifv2_zeile_anmelden'),
  ('20261031171000', 'u2_dokumente_schreib_zeile'),
  ('20261031171100', 'u2_akten_schreib_zeile'),
  ('20261031171200', 'u2_dossiers_schreib_zeile'),
  ('20261031171300', 'u2_dokumente_ein_update'),
  ('20261031171400', 'u2_eigene_tuer_akten'),
  ('20261031171500', 'u2_mehr_eintrag_regeln'),
  ('20261031171600', 'u2_endliste_unterschrieben'),
  ('20261031173310', 'u3_lohnsaetze_saetze_und_zeile'),
  ('20261031180000', 'u4_material_schreib_zeile'),
  ('20261031190000', 'umzug_u5_fuelreq_schreib_zeile'),
  ('20261031190100', 'umzug_u5_tankbelegzuordnung_schreib_zeile'),
  ('20261031190200', 'umzug_u5_fuelwk_schreib_zeile'),
  ('20261031190300', 'umzug_u5_fuelreq_geld_teile_blob'),
  ('20261031500000', 'umzug_d5_stammdaten_zeilen'),
  ('20261031500100', 'umzug_d5_domaenen_anmelden'),
  ('20261031500200', 'umzug_d5_regeln'),
  ('20261031510000', 'umzug_d6_zeilen_ziele'),
  ('20261031520000', 'umzug_d7_zeilen_anmelden'),
  ('20261031520100', 'umzug_d7_lohnkonfig_abmelden'),
  ('20261031530000', 'umzug_u8_kv_zeilen_domaenen'),
  ('20261031536360', 'r3636e_kv_zeilen_klassen'),
  ('20261031537100', 'r3637r_kv_zeilen_fremd_klasse'),
  ('20261031540000', 'd9_zeilentabelle_ohne_spiegel'),
  ('20261031540100', 'd9_index_tuer'),
  ('20261031540200', 'd9_kern_anmeldung'),
  ('20261031540300', 'd9_plan_woche_zeile'),
  ('20261031560100', 'r3637_u3l_kvs_lohnsaetze_geaendert_von'),
  ('20261031560110', 'r3637_u3l_lohnsaetze_zeile_sperrfolge'),
  ('20261031560200', 'r3637_u4_material_anmeldung_eng'),
  ('20261031560300', 'r3637_verlauf_seite_skalar'),
  ('20261101563800', 'r3638_verlauf_maske_tief'),
  ('20261101565000', 'zeile_a_kern_v2i_waechter'),
  ('20261101565100', 'zeile_a_kern_anmeldung'),
  ('20261101566000', 'r3638_dokumente_ma_lesen'),
  ('20261101566100', 'r3638_dokumente_ma_beteiligt'),
  ('20261101568000', 'r3638_ln_rueckgabe_datei'),
  ('20261101570000', 'zeile_b_lies_zeile'),
  ('20261101571000', 'r3638_verlauf_nutzung'),
  ('20261101572000', 'r3638_verlauf_richtigstellungen'),
  ('20261101573000', 'r3638_verlauf_zu_refs'),
  ('20261101574000', 'hotfix_material_bs_qr_ergaenzen'),
  ('20261102170000', 'hotfix_kv_zeilen_waechter_klasse'),
  ('20261102180000', 'hotfix_dokumente_zeilen_folgen'),
  ('20261102180100', 'hotfix_kaskade_journal_eindeutig'),
  ('20261102180200', 'hotfix_delete_audit_eindeutig'),
  ('20261103090000', 'hotfix_conf2_vorbei_nur_einsatzleitung'),
  ('20261103120000', 'perf_rls_app_state'),
  ('20261103120200', 'perf_lese_form_cache'),
  ('20261103120300', 'perf_realtime_publikation'),
  ('20261103120400', 'perf_notifications_policy'),
  ('20261103120500', 'perf_eventlog_archiv'),
  ('20261103120600', 'kollision_plan_baustelle_mitnehmen'),
  ('20261103120700', 'aufraeumen_indizes'),
  ('20261103120800', 'kollision_lies_zeile'),
  ('20261103120900', 'perf_dokumente_schreiben'),
  ('20261103120910', 'perf_kv_zeilen_form_inkrementell'),
  ('20261103120920', 'perf_dokumente_lesen'),
  ('20261103140000', 'dispo_praesenz_kanal'),
  ('20261103140100', 'dispoprofiles_id'),
  ('20261103160000', 'kraftstoff_lesematrix_luecken'),
  ('20261103160300', 'lohnsaetze_spiegel_angleichen'),
  ('20261103160400', 'monatsabschluss_spiegel_angleichen'),
  ('20261103170000', 'lot_a_plan_week_server_kopie'),
  ('20261103170100', 'lot_a_plan_index_spiegel_tuer'),
  ('20261103170200', 'lot_a_plan_wochen_lesen_schneller'),
  ('20261103171000', 'lotb_dokumente_kopf_je_fiche'),
  ('20261103171100', 'lotb_dokumente_blob_nachzug'),
  ('20261103171200', 'lotb_dokumente_lies_zeile_ein'),
  ('20261103171300', 'lotb_dokumente_blob_nachzug_ein'),
  ('20261103171500', 'lotb_koepfe_delta'),
  ('20261103172000', 'lotc_eigen_lesen_schnell'),
  ('20261103172100', 'lotc_ma_sicht_schnell'),
  ('20261103176000', 'perf_app_state_ausloeser_when'),
  ('20261103176500', 'lot_g2_spiegel_inkrementell'),
  ('20261103177000', 'lot_h_chat_faden_bilanz_index'),
  ('20261103177100', 'lot_h_stammdaten_fichen_pin_einmal'),
  ('20261103177200', 'lot_h_verlauf_richtigstellungen_ohne_ziele'),
  ('20261103177500', 'h2_verlauf_lese_index'),
  ('20261103177600', 'h2_verlauf_tueren_und_domaenen'),
  ('20261103180000', 's1_lesen_schreiben_schliessen'),
  ('20261103180290', 's1_schalter_ein'),
  ('20261103180300', 's2_pin_maskieren'),
  ('20261103180310', 's2_profil_folgt_austritt'),
  ('20261103180320', 's2_aufbewahrung_sechs_monate'),
  ('20261103180330', 's2_eventlog_indizes_und_pruefungen'),
  ('20261103180340', 's2_m3_steuerfall_antworten_insert'),
  ('20261103180350', 's2_m4_audit_rechte_tabellen'),
  ('20261103180360', 's2_m7_funktionen_und_net'),
  ('20261103180370', 's2_search_path_festlegen'),
  ('20261103180390', 's2_push_dispatch_einmal'),
  ('20261104010000', 'zug5_kollision_nachzug'),
  ('20261104030000', 'audit_g6_plan_tabellen_spaltenwache'),
  ('20261104030100', 'audit_g6_planzeile_kv_id_zuerst'),
  ('20261104030200', 'audit_g6_nachzug_vorbereitet'),
  ('20261104030300', 'audit_g6_datei_meta_ohne_base64'),
  ('20261104030600', 'audit_g6_warnlisten_und_pflege'),
  ('20261104030700', 'audit_g6_eigen_viele_ohne_quadrat'),
  ('20261104030900', 'audit_g6_uhrzeit_wie_client'),
  ('20261104031000', 'audit_g6_edge_drossel'),
  ('20261104060000', 'audit_g4a_relationale_kopien_obsolet'),
  ('20261104070000', 'audit_g4b_nachtrag_entscheiden_papierkorb'),
  ('20261104080000', 'audit_g2_ist_garde_und_person'),
  ('20261104090100', 'audit_g3b_versionen_zeit'),
  ('20261104095000', 'zug5_probe_wachen_nachziehen'),
  ('20261104100000', 'audit_q7_tote_kopien_revoke'),
  ('20261104100100', 'audit_q14d_ln_kraftstoff_kopien_obsolet'),
  ('20261104100200', 'audit_q11_nachtrag_entscheiden_ohne_el'),
  ('20261104100300', 'audit_q14c_lnw_dubletten_archivieren'),
  ('20261104100500', 'audit_q5_e22_12_ki_ein'),
  ('20261104120000', 'audit_b_plan_woche_spaltenwache'),
  ('20261104120100', 'audit_b_konversation_woche_tag'),
  ('20261104120200', 'audit_b_spiegel_ueberhang_archivieren'),
  ('20261104120300', 'audit_b_lesen_nur_dispo'),
  ('20261104120400', 'audit_b_geld_numeric'),
  ('20261104120500', 'audit_b_verlauf_gezielt'),
  ('20261104120600', 'audit_b_zuweisungen_stand'),
  ('20261104120700', 'audit_b_woche_tag_slug_rechte'),
  ('20261105010000', 'audit_e3_status_check'),
  ('20261105010100', 'audit_e3_fahrzeuge_aktueller_ma'),
  ('20261105010200', 'audit_e3_unterkunft_fristen_glocken'),
  ('20261105010300', 'audit_e3_zuweisungen_stand'),
  ('20261105030000', 'audit_e4_datei_meta_index'),
  ('20261105030100', 'audit_e4_verlauf_am_begrenzt'),
  ('20261105030200', 'audit_e4_dokumente_ausloeser_nur_wert'),
  ('20261105030300', 'audit_e4_g6_036_app_config_weissliste'),
  ('20261105030400', 'audit_e4_g6_022_realtime_publikation'),
  ('20261105040000', 'audit_e6_dokument_ablauf_ma_glocken'),
  ('20261105040100', 'audit_e6_unterweisung_faellig_glocken'),
  ('20261105040200', 'audit_e6_ln_unterschrift_erinnerung'),
  ('20261105040300', 'audit_e6_ma_fristen_takt'),
  ('20261105040400', 'audit_e6_storno_glocke_nur_app'),
  ('20261105040500', 'audit_e6_unterkunft_pruefung_ziel'),
  ('20261105050000', 'audit_e6_dokument_ablauf_reihenfolge'),
  ('20261105050100', 'audit_e6_ln_unterschrift_fehlt_erinnerung'),
  ('20261105060000', 'audit_e7_dokument_ma_direkt'),
  ('20261105070000', 'audit_e8_status_check_12'),
  ('20261105080000', 'audit_e8_validate'),
  ('20261105090000', 'audit_e9_status_check_4'),
  ('20261105090100', 'audit_e9_warueck_status_st'),
  ('20261105090200', 'audit_e9_validate')
),
-- Les schémas de l'application (hors catalogue et hors schémas gérés par Supabase).
nsp_app as (
  select n.oid, n.nspname
  from pg_namespace n
  where n.nspname !~ '^pg_'
    and n.nspname <> all (array['information_schema','auth','storage','extensions','graphql',
      'graphql_public','realtime','_realtime','supabase_functions','supabase_migrations','vault',
      'pgsodium','pgsodium_masks','net','cron','pgbouncer','_analytics','pgtle','topology',
      'tiger','tiger_data','_supavisor'])
),
-- Objets membres d'une extension (exclus des listes de fonctions).
ext_obj as (
  select d.objid from pg_depend d where d.deptype = 'e' and d.classid = 'pg_proc'::regclass
),
-- Les clés du KV SANS leur valeur : clé masquée, octets, version, date.
-- octet_length() d'un texte TOASTé ne décompresse pas la valeur.
kv as (
  select
    a.key,
    regexp_replace(
      regexp_replace(a.key, '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}', '{uuid}', 'gi'),
      '[^:/|,;[:space:]]+@[^:/|,;[:space:]]+', '{email}', 'g') as k_masque,
    coalesce(octet_length(a.value), 0)::bigint as octets,
    coalesce(pg_column_size(a.value), 0)::bigint as octets_stockes,
    a.version,
    a.updated_at,
    case when a.value is null then true
         when octet_length(a.value) <= 6 then btrim(a.value) in ('null', '', '""')
         else false end as vide
  from public.app_state a
),
kv_fam as (
  select kv.*,
    split_part(k_masque, ':', 1) as famille1,
    case
      when array_length(string_to_array(k_masque, ':'), 1) >= 3
        then split_part(k_masque, ':', 1) || ':' || split_part(k_masque, ':', 2) || ':*'
      when array_length(string_to_array(k_masque, ':'), 1) = 2
           and (split_part(k_masque, ':', 1) in ('file', 'foto', 'ma', 'chat', 'backup')
                or split_part(k_masque, ':', 2) ~ '[{@]' or length(split_part(k_masque, ':', 2)) > 40)
        then split_part(k_masque, ':', 1) || ':*'
      when array_length(string_to_array(k_masque, ':'), 1) = 2
        then split_part(k_masque, ':', 1) || ':' || regexp_replace(split_part(k_masque, ':', 2), '[0-9]+', '9', 'g')
      else k_masque
    end as famille2
  from kv
),
-- Les identifiants de la liste JSON state:fileindex, lus par expression régulière
-- (aucun cast en jsonb qui pourrait échouer sur une valeur abîmée).
fi as (
  select distinct r[1] as id
  from public.app_state a, regexp_matches(a.value, '"((?:[^"\\]|\\.)*)"', 'g') r
  where a.key = 'state:fileindex'
)
select q, n, ligne
from (

-- [Q0.01] Contexte de la mesure : version du serveur, heure, démarrage, dernière remise à zéro des statistiques, taille de la base
select 'Q0.01' as q, 1::bigint as n, jsonb_build_object(
  'serveur', current_setting('server_version'),
  'maintenant', now(),
  'demarrage_serveur', pg_postmaster_start_time(),
  'stats_reset_base', (select d.stats_reset from pg_stat_database d where d.datname = current_database()),
  'octets_base', pg_database_size(current_database()),
  'taille_base', pg_size_pretty(pg_database_size(current_database()))) as ligne

union all
-- [Q1.01] Schéma : chaque table de l'application, RLS activée / forcée, nombre de politiques et leurs commandes, droits API, marque OBSOLET
select 'Q1.01', row_number() over (order by s.nspname, c.relname), jsonb_build_object(
  'schema', s.nspname, 'table', c.relname,
  'genre', case c.relkind when 'p' then 'partitionnee' else 'table' end,
  'partition', c.relispartition,
  'rls', c.relrowsecurity, 'rls_forcee', c.relforcerowsecurity,
  'politiques', (select count(*) from pg_policy p where p.polrelid = c.oid),
  'commandes', (select string_agg(distinct case p.polcmd when 'r' then 'select' when 'a' then 'insert'
                  when 'w' then 'update' when 'd' then 'delete' else 'all' end, ',')
                from pg_policy p where p.polrelid = c.oid),
  'politiques_permissives_true', (select count(*) from pg_policy p where p.polrelid = c.oid
                  and p.polpermissive and coalesce(pg_get_expr(p.polqual, p.polrelid), 'true') = 'true'
                  and coalesce(pg_get_expr(p.polwithcheck, p.polrelid), 'true') = 'true'),
  'anon_un_droit', has_table_privilege('anon', c.oid, 'select,insert,update,delete'),
  'authenticated_select', has_table_privilege('authenticated', c.oid, 'select'),
  'authenticated_ecrit', has_table_privilege('authenticated', c.oid, 'insert,update,delete'),
  'obsolet', coalesce(obj_description(c.oid, 'pg_class') like 'OBSOLET%', false))
from pg_class c join nsp_app s on s.oid = c.relnamespace
where c.relkind in ('r', 'p')

union all
-- [Q1.02] Schéma : tables SANS aucune politique, avec le verdict (RLS sans politique = fermée ; sans RLS avec droits API = OUVERTE)
select 'Q1.02', row_number() over (order by s.nspname, c.relname), jsonb_build_object(
  'schema', s.nspname, 'table', c.relname, 'rls', c.relrowsecurity,
  'anon_un_droit', has_table_privilege('anon', c.oid, 'select,insert,update,delete'),
  'authenticated_un_droit', has_table_privilege('authenticated', c.oid, 'select,insert,update,delete'),
  'verdict', case
    when not c.relrowsecurity and (has_table_privilege('anon', c.oid, 'select,insert,update,delete')
         or has_table_privilege('authenticated', c.oid, 'select,insert,update,delete')) then 'OUVERTE : sans RLS et lisible/ecrivable par l API'
    when not c.relrowsecurity then 'sans RLS, sans droit API'
    else 'fermee : RLS sans politique' end)
from pg_class c join nsp_app s on s.oid = c.relnamespace
where c.relkind in ('r', 'p') and not c.relispartition
  and not exists (select 1 from pg_policy p where p.polrelid = c.oid)

union all
-- [Q1.03] Schéma : vues de l'application, security_invoker ou non (une vue sans security_invoker lit avec les droits de son propriétaire, RLS contournée), droits API
select 'Q1.03', row_number() over (order by s.nspname, c.relname), jsonb_build_object(
  'schema', s.nspname, 'vue', c.relname,
  'genre', case c.relkind when 'm' then 'materialisee' else 'vue' end,
  'security_invoker', coalesce(c.reloptions::text[] && array['security_invoker=true','security_invoker=on','security_invoker=1'], false),
  'proprietaire', pg_get_userbyid(c.relowner),
  'anon_select', has_table_privilege('anon', c.oid, 'select'),
  'authenticated_select', has_table_privilege('authenticated', c.oid, 'select'))
from pg_class c join nsp_app s on s.oid = c.relnamespace
where c.relkind in ('v', 'm')

union all
-- [Q1.04] Schéma : fonctions SECURITY DEFINER sans search_path fixé (proconfig), avec qui peut les exécuter
select 'Q1.04', row_number() over (order by s.nspname, p.proname), jsonb_build_object(
  'schema', s.nspname, 'fonction', p.proname, 'arguments', pg_get_function_identity_arguments(p.oid),
  'proprietaire', pg_get_userbyid(p.proowner),
  'anon_execute', has_function_privilege('anon', p.oid, 'execute'),
  'authenticated_execute', has_function_privilege('authenticated', p.oid, 'execute'))
from pg_proc p join nsp_app s on s.oid = p.pronamespace
where p.prosecdef
  and p.oid not in (select objid from ext_obj)
  and not exists (select 1 from unnest(coalesce(p.proconfig, '{}'::text[])) cfg where cfg like 'search_path=%')

union all
-- [Q1.05] Schéma : synthèse des fonctions de l'application (total, SECURITY DEFINER, sans search_path, exécutables par anon / authenticated)
select 'Q1.05', 1, jsonb_build_object(
  'fonctions', count(*),
  'security_definer', count(*) filter (where p.prosecdef),
  'definer_sans_search_path', count(*) filter (where p.prosecdef and not exists (
      select 1 from unnest(coalesce(p.proconfig, '{}'::text[])) cfg where cfg like 'search_path=%')),
  'executables_par_anon', count(*) filter (where has_function_privilege('anon', p.oid, 'execute')),
  'executables_par_authenticated', count(*) filter (where has_function_privilege('authenticated', p.oid, 'execute')))
from pg_proc p join nsp_app s on s.oid = p.pronamespace
where p.oid not in (select objid from ext_obj)

union all
-- [Q1.06] Schéma : fonctions de l'application EXÉCUTABLES PAR anon (droit direct ou par PUBLIC)
select 'Q1.06', row_number() over (order by s.nspname, p.proname), jsonb_build_object(
  'schema', s.nspname, 'fonction', p.proname, 'arguments', pg_get_function_identity_arguments(p.oid),
  'security_definer', p.prosecdef, 'langage', l.lanname,
  'retour', pg_get_function_result(p.oid))
from pg_proc p join nsp_app s on s.oid = p.pronamespace join pg_language l on l.oid = p.prolang
where p.oid not in (select objid from ext_obj)
  and has_function_privilege('anon', p.oid, 'execute')

union all
-- [Q1.07] Schéma : déclencheurs par table (nombre, noms, désactivés), schémas de l'application plus auth et storage
select 'Q1.07', row_number() over (order by ns.nspname, c.relname), jsonb_build_object(
  'schema', ns.nspname, 'table', c.relname, 'declencheurs', count(*),
  'desactives', count(*) filter (where t.tgenabled = 'D'),
  'noms', string_agg(t.tgname || case t.tgenabled when 'D' then ' (desactive)' when 'R' then ' (replica)'
                     when 'A' then ' (always)' else '' end, ', ' order by t.tgname))
from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_namespace ns on ns.oid = c.relnamespace
where not t.tgisinternal
  and (ns.oid in (select oid from nsp_app) or ns.nspname in ('auth', 'storage'))
group by ns.nspname, c.relname

union all
-- [Q1.08] Schéma : extensions installées (nom, version, schéma)
select 'Q1.08', row_number() over (order by e.extname), jsonb_build_object(
  'extension', e.extname, 'version', e.extversion, 'schema', e.extnamespace::regnamespace::text)
from pg_extension e

union all
-- [Q1.09] Migrations : dernière appliquée en base (supabase_migrations.schema_migrations) face au dépôt
select 'Q1.09', 1, jsonb_build_object(
  'base_nombre', (select count(*) from supabase_migrations.schema_migrations),
  'base_derniere_version', (select max(m.version) from supabase_migrations.schema_migrations m),
  'base_derniere_nom', (select to_jsonb(m) ->> 'name' from supabase_migrations.schema_migrations m order by m.version desc limit 1),
  'depot_nombre', (select count(*) from repo_mig),
  'depot_derniere_version', (select max(version) from repo_mig),
  'depot_absentes_en_base', (select count(*) from repo_mig r where r.version not in (select m.version from supabase_migrations.schema_migrations m)),
  'base_absentes_du_depot', (select count(*) from supabase_migrations.schema_migrations m where m.version not in (select version from repo_mig)))

union all
-- [Q1.10] Migrations : versions du dépôt QUI MANQUENT en base (non appliquées ou appliquées hors registre)
select 'Q1.10', row_number() over (order by r.version), jsonb_build_object('version', r.version, 'nom', r.name)
from repo_mig r
where r.version not in (select m.version from supabase_migrations.schema_migrations m)

union all
-- [Q1.11] Migrations : versions inscrites en base QUI MANQUENT au dépôt (appliquées depuis une autre branche ou à la main)
select 'Q1.11', row_number() over (order by m.version), jsonb_build_object('version', m.version, 'nom', to_jsonb(m) ->> 'name')
from supabase_migrations.schema_migrations m
where m.version not in (select version from repo_mig)

union all
-- [Q2.01] Santé : chaque table (tous schémas utilisateur) — taille totale, table, index, TOAST ; lignes vivantes et mortes ; dernier vacuum / analyze ; parcours séquentiels
select 'Q2.01', row_number() over (order by pg_total_relation_size(t.relid) desc), jsonb_build_object(
  'schema', t.schemaname, 'table', t.relname,
  'octets_total', pg_total_relation_size(t.relid),
  'total', pg_size_pretty(pg_total_relation_size(t.relid)),
  'octets_table', pg_relation_size(t.relid),
  'octets_index', pg_indexes_size(t.relid),
  'octets_toast', coalesce(pg_total_relation_size(nullif(c.reltoastrelid, 0)), 0),
  'lignes_vivantes', t.n_live_tup, 'lignes_mortes', t.n_dead_tup,
  'pct_mortes', round(100.0 * t.n_dead_tup / nullif(t.n_live_tup + t.n_dead_tup, 0), 1),
  'modifs_depuis_analyze', t.n_mod_since_analyze,
  'dernier_vacuum', t.last_vacuum, 'dernier_autovacuum', t.last_autovacuum,
  'dernier_analyze', t.last_analyze, 'dernier_autoanalyze', t.last_autoanalyze,
  'autovacuums', t.autovacuum_count,
  'seq_scan', t.seq_scan, 'seq_tup_lus', t.seq_tup_read, 'idx_scan', t.idx_scan,
  'inserts', t.n_tup_ins, 'updates', t.n_tup_upd, 'hot_updates', t.n_tup_hot_upd, 'deletes', t.n_tup_del)
from pg_stat_user_tables t join pg_class c on c.oid = t.relid

union all
-- [Q2.02] Santé : les 120 plus gros index (taille, nombre d'utilisations, unique / primaire)
select 'Q2.02', s.rang, s.ligne from (
  select row_number() over (order by pg_relation_size(i.indexrelid) desc) as rang, jsonb_build_object(
    'schema', i.schemaname, 'table', i.relname, 'index', i.indexrelname,
    'octets', pg_relation_size(i.indexrelid), 'taille', pg_size_pretty(pg_relation_size(i.indexrelid)),
    'idx_scan', i.idx_scan, 'unique', x.indisunique, 'primaire', x.indisprimary, 'valide', x.indisvalid) as ligne
  from pg_stat_user_indexes i join pg_index x on x.indexrelid = i.indexrelid
) s where s.rang <= 120

union all
-- [Q2.03] Lenteur : index JAMAIS utilisés depuis la remise à zéro des statistiques (ni unique, ni primaire, ni contrainte), avec leur définition
select 'Q2.03', row_number() over (order by pg_relation_size(i.indexrelid) desc), jsonb_build_object(
  'schema', i.schemaname, 'table', i.relname, 'index', i.indexrelname,
  'octets', pg_relation_size(i.indexrelid), 'taille', pg_size_pretty(pg_relation_size(i.indexrelid)),
  'definition', pg_get_indexdef(i.indexrelid))
from pg_stat_user_indexes i join pg_index x on x.indexrelid = i.indexrelid
where i.idx_scan = 0 and not x.indisunique and not x.indisprimary and not x.indisexclusion
  and not exists (select 1 from pg_constraint k where k.conindid = i.indexrelid)

union all
-- [Q2.04] Lenteur : clés étrangères SANS index qui commence par leurs colonnes (suppression / mise à jour du parent = parcours complet de l'enfant)
select 'Q2.04', row_number() over (order by k.conrelid::regclass::text, k.conname), jsonb_build_object(
  'table', k.conrelid::regclass::text, 'contrainte', k.conname,
  'colonnes', (select string_agg(a.attname, ',' order by u.ord) from unnest(k.conkey) with ordinality u(att, ord)
               join pg_attribute a on a.attrelid = k.conrelid and a.attnum = u.att),
  'reference', k.confrelid::regclass::text,
  'octets_table', pg_total_relation_size(k.conrelid))
from pg_constraint k join pg_class c on c.oid = k.conrelid
where k.contype = 'f'
  and (c.relnamespace in (select oid from nsp_app))
  and not exists (
    select 1 from pg_index x
    where x.indrelid = k.conrelid
      and (string_to_array(x.indkey::text, ' ')::int2[])[1:array_length(k.conkey, 1)] @> k.conkey
      and k.conkey @> (string_to_array(x.indkey::text, ' ')::int2[])[1:array_length(k.conkey, 1)])

union all
-- [Q2.05] Lenteur : top 20 des requêtes par temps total (pg_stat_statements, s'il est installé) ; texte tronqué à 120 caractères, littéraux remplacés par '?', uuid et e-mails masqués
select 'Q2.05', m.n, replace(replace(replace(m.a[1], '&lt;', '<'), '&gt;', '>'), '&amp;', '&')::jsonb
from regexp_matches(query_to_xml(
  case when (select e.extnamespace from pg_extension e where e.extname = 'pg_stat_statements') is null
    then $q$select '{"statut":"pg_stat_statements non installe"}'::text as j$q$
    else format($f$select to_jsonb(t)::text as j from (
      select row_number() over (order by s.total_exec_time desc) as rang,
        pg_get_userbyid(s.userid) as role, s.calls as appels,
        round(s.total_exec_time::numeric, 0) as ms_total,
        round(s.mean_exec_time::numeric, 2) as ms_moyen,
        round(s.max_exec_time::numeric, 0) as ms_max,
        s.rows as lignes, s.shared_blks_hit as blocs_cache, s.shared_blks_read as blocs_disque,
        s.temp_blks_written as blocs_temp_ecrits,
        round((100 * s.total_exec_time / nullif(sum(s.total_exec_time) over (), 0))::numeric, 1) as pct_temps,
        left(regexp_replace(regexp_replace(regexp_replace(regexp_replace(s.query,
             '''(?:[^'']|'''')*''', '''?''', 'g'),
             '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}', '{uuid}', 'gi'),
             '[^[:space:]'',"]+@[^[:space:]'',"]+', '{email}', 'g'),
             '[[:space:]]+', ' ', 'g'), 120) as requete
      from %I.pg_stat_statements s
      where s.dbid = (select oid from pg_database where datname = current_database())
      order by s.total_exec_time desc limit 20) t order by t.rang$f$,
      (select e.extnamespace::regnamespace::text from pg_extension e where e.extname = 'pg_stat_statements'))
  end, false, true, '')::text, '<j>(.*?)</j>', 'g') with ordinality as m(a, n)

union all
-- [Q2.06] Lenteur : informations de pg_stat_statements (remises à zéro, entrées évincées), si la vue existe
select 'Q2.06', m.n, replace(replace(replace(m.a[1], '&lt;', '<'), '&gt;', '>'), '&amp;', '&')::jsonb
from regexp_matches(query_to_xml(
  case when (select e.extnamespace from pg_extension e where e.extname = 'pg_stat_statements') is null
         or to_regclass((select e.extnamespace::regnamespace::text from pg_extension e where e.extname = 'pg_stat_statements') || '.pg_stat_statements_info') is null
    then $q$select '{"statut":"pg_stat_statements_info absent"}'::text as j$q$
    else format($f$select to_jsonb(t)::text as j from (select i.dealloc as evincees, i.stats_reset as remise_a_zero,
                (select count(*) from %1$I.pg_stat_statements) as entrees from %1$I.pg_stat_statements_info i) t$f$,
      (select e.extnamespace::regnamespace::text from pg_extension e where e.extname = 'pg_stat_statements'))
  end, false, true, '')::text, '<j>(.*?)</j>', 'g') with ordinality as m(a, n)

union all
-- [Q2.07] Santé : connexions par rôle, application, état et attente (pg_stat_activity, sans le texte des requêtes), avec l'âge de la plus vieille transaction
select 'Q2.07', row_number() over (order by count(*) desc), jsonb_build_object(
  'role', coalesce(a.usename::text, '(processus)'), 'application', nullif(a.application_name, ''),
  'type', a.backend_type, 'etat', a.state, 'attente', a.wait_event_type,
  'connexions', count(*),
  'plus_vieille_transaction_s', round(extract(epoch from max(now() - a.xact_start))::numeric, 0),
  'plus_vieil_etat_s', round(extract(epoch from max(now() - a.state_change))::numeric, 0))
from pg_stat_activity a
group by a.usename, a.application_name, a.backend_type, a.state, a.wait_event_type

union all
-- [Q2.08] Santé : synthèse des connexions (total, actives, idle in transaction, limite max_connections)
select 'Q2.08', 1, jsonb_build_object(
  'connexions', count(*),
  'actives', count(*) filter (where a.state = 'active'),
  'idle_in_transaction', count(*) filter (where a.state like 'idle in transaction%'),
  'en_attente_de_verrou', count(*) filter (where a.wait_event_type = 'Lock'),
  'transactions_de_plus_de_5_min', count(*) filter (where a.xact_start < now() - interval '5 minutes'),
  'max_connections', current_setting('max_connections')::int)
from pg_stat_activity a

union all
-- [Q2.09] Lenteur : verrous EN ATTENTE (non accordés) par type, mode et relation, avec le nombre de processus bloquants
select 'Q2.09', row_number() over (order by count(*) desc), jsonb_build_object(
  'type', l.locktype, 'mode', l.mode, 'relation', l.relation::regclass::text,
  'en_attente', count(*),
  'bloquants', count(distinct b.pid),
  'attente_max_s', round(extract(epoch from max(now() - a.state_change))::numeric, 0))
from pg_locks l
left join pg_stat_activity a on a.pid = l.pid
left join lateral unnest(pg_blocking_pids(l.pid)) b(pid) on true
where not l.granted
group by l.locktype, l.mode, l.relation

union all
-- [Q2.10] Santé : statistiques globales de la base (taux de cache, commits / rollbacks, deadlocks, fichiers temporaires, conflits)
select 'Q2.10', 1, jsonb_build_object(
  'pct_cache', round(100.0 * d.blks_hit / nullif(d.blks_hit + d.blks_read, 0), 2),
  'commits', d.xact_commit, 'rollbacks', d.xact_rollback,
  'deadlocks', d.deadlocks, 'fichiers_temp', d.temp_files, 'octets_temp', d.temp_bytes,
  'conflits', d.conflicts, 'lignes_lues', d.tup_fetched, 'lignes_ecrites', d.tup_inserted + d.tup_updated + d.tup_deleted,
  'stats_reset', d.stats_reset)
from pg_stat_database d where d.datname = current_database()

union all
-- [Q3.01] KV : synthèse de app_state (clés, clés vides, octets logiques et stockés, version max, taille de la table)
select 'Q3.01', 1, jsonb_build_object(
  'cles', count(*), 'cles_vides', count(*) filter (where vide),
  'octets', sum(octets), 'octets_stockes', sum(octets_stockes),
  'taille', pg_size_pretty(sum(octets)),
  'version_max', max(version), 'derniere_ecriture', max(updated_at),
  'octets_table_totale', pg_total_relation_size('public.app_state'))
from kv

union all
-- [Q3.02] KV : clés et taille par famille de premier niveau (préfixe avant le premier « : »)
select 'Q3.02', row_number() over (order by sum(octets) desc), jsonb_build_object(
  'famille', famille1, 'cles', count(*), 'cles_vides', count(*) filter (where vide),
  'octets', sum(octets), 'taille', pg_size_pretty(sum(octets)), 'octets_stockes', sum(octets_stockes),
  'version_max', max(version), 'derniere_ecriture', max(updated_at))
from kv_fam group by famille1

union all
-- [Q3.03] KV : clés et taille par famille à deux segments (les 60 plus lourdes ; identifiants remplacés par *)
select 'Q3.03', s.rang, s.ligne from (
  select row_number() over (order by sum(octets) desc) as rang, jsonb_build_object(
    'famille', famille2, 'cles', count(*), 'cles_vides', count(*) filter (where vide),
    'octets', sum(octets), 'taille', pg_size_pretty(sum(octets)),
    'version_max', max(version), 'derniere_ecriture', max(updated_at)) as ligne
  from kv_fam group by famille2
) s where s.rang <= 60

union all
-- [Q3.04] KV : les 30 plus grosses clés (clé masquée, octets, version, updated_at)
select 'Q3.04', s.rang, s.ligne from (
  select row_number() over (order by octets desc) as rang, jsonb_build_object(
    'cle', k_masque, 'octets', octets, 'taille', pg_size_pretty(octets), 'octets_stockes', octets_stockes,
    'version', version, 'updated_at', updated_at) as ligne
  from kv
) s where s.rang <= 30

union all
-- [Q3.05] KV : les 20 clés les plus réécrites (version la plus haute) — chaque version est une réécriture complète de la valeur
select 'Q3.05', s.rang, s.ligne from (
  select row_number() over (order by version desc nulls last) as rang, jsonb_build_object(
    'cle', k_masque, 'version', version, 'octets', octets, 'updated_at', updated_at) as ligne
  from kv
) s where s.rang <= 20

union all
-- [Q3.06] KV : les clés backup:* — nombre, taille, plus ancienne, plus récente (ensemble puis par second segment)
select 'Q3.06', row_number() over (order by grouping(famille2) desc, sum(octets) desc), jsonb_build_object(
  'groupe', case when grouping(famille2) = 1 then 'backup:* (total)' else famille2 end,
  'cles', count(*), 'octets', coalesce(sum(octets), 0), 'taille', pg_size_pretty(coalesce(sum(octets), 0)),
  'plus_ancienne', min(updated_at), 'plus_recente', max(updated_at))
from kv_fam where key like 'backup:%' or key like 'demo:backup:%'
group by grouping sets ((), (famille2))

union all
-- [Q3.07] KV : compteurs de collision par jour, 30 derniers jours (kv_kollision_zaehler), si la table existe
select 'Q3.07', m.n, replace(replace(replace(m.a[1], '&lt;', '<'), '&gt;', '>'), '&amp;', '&')::jsonb
from regexp_matches(query_to_xml(
  case when to_regclass('public.kv_kollision_zaehler') is null
    then $q$select '{"statut":"public.kv_kollision_zaehler absente"}'::text as j$q$
    else $q$select to_jsonb(t)::text as j from (
      select z.tag as jour, sum(z.n) as collisions, count(*) as cles
      from public.kv_kollision_zaehler z where z.tag >= current_date - 30
      group by z.tag order by z.tag desc) t$q$
  end, false, true, '')::text, '<j>(.*?)</j>', 'g') with ordinality as m(a, n)

union all
-- [Q3.08] KV : les 25 clés (pliées, masquées) qui collisionnent le plus sur 30 jours, et le total historique
select 'Q3.08', m.n, replace(replace(replace(m.a[1], '&lt;', '<'), '&gt;', '>'), '&amp;', '&')::jsonb
from regexp_matches(query_to_xml(
  case when to_regclass('public.kv_kollision_zaehler') is null
    then $q$select '{"statut":"public.kv_kollision_zaehler absente"}'::text as j$q$
    else $q$select to_jsonb(t)::text as j from (
      select regexp_replace(regexp_replace(z.schluessel_gefaltet,
               '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}', '{uuid}', 'gi'),
               '[^:/|,;[:space:]]+@[^:/|,;[:space:]]+', '{email}', 'g') as cle_pliee,
             sum(z.n) filter (where z.tag >= current_date - 30) as collisions_30j,
             sum(z.n) as collisions_total, min(z.tag) as premier_jour, max(z.tag) as dernier_jour
      from public.kv_kollision_zaehler z group by 1
      order by 2 desc nulls last, 3 desc limit 25) t$q$
  end, false, true, '')::text, '<j>(.*?)</j>', 'g') with ordinality as m(a, n)

union all
-- [Q3.09] KV : frein des collisions (kv_kollision_drossel) par jour sur 14 jours, si la table existe
select 'Q3.09', m.n, replace(replace(replace(m.a[1], '&lt;', '<'), '&gt;', '>'), '&amp;', '&')::jsonb
from regexp_matches(query_to_xml(
  case when to_regclass('public.kv_kollision_drossel') is null
    then $q$select '{"statut":"public.kv_kollision_drossel absente"}'::text as j$q$
    else $q$select to_jsonb(t)::text as j from (
      select d.minute::date as jour, count(*) as minutes, sum(d.n) as evenements, max(d.n) as max_par_minute
      from public.kv_kollision_drossel d where d.minute >= now() - interval '14 days'
      group by 1 order by 1 desc) t$q$
  end, false, true, '')::text, '<j>(.*?)</j>', 'g') with ordinality as m(a, n)

union all
-- [Q3.10] KV : marques de divergence KV / tables (divergenz_marken) par geste — ouvertes, total, dernières dates (sans auteur ni motif)
select 'Q3.10', m.n, replace(replace(replace(m.a[1], '&lt;', '<'), '&gt;', '>'), '&amp;', '&')::jsonb
from regexp_matches(query_to_xml(
  case when to_regclass('public.divergenz_marken') is null
    then $q$select '{"statut":"public.divergenz_marken absente"}'::text as j$q$
    else $q$select to_jsonb(t)::text as j from (
      select d.geste, count(*) as total, count(*) filter (where d.aufgehoben_am is null) as ouvertes,
             max(d.gesetzt_am) as derniere_posee, max(d.aufgehoben_am) as derniere_levee
      from public.divergenz_marken d group by d.geste order by d.geste) t$q$
  end, false, true, '')::text, '<j>(.*?)</j>', 'g') with ordinality as m(a, n)

union all
-- [Q3.11] KV : échecs des miroirs KV → tables (kv_spiegel_fehler) par domaine et sqlstate (sans message ni valeur)
select 'Q3.11', m.n, replace(replace(replace(m.a[1], '&lt;', '<'), '&gt;', '>'), '&amp;', '&')::jsonb
from regexp_matches(query_to_xml(
  case when to_regclass('public.kv_spiegel_fehler') is null
    then $q$select '{"statut":"public.kv_spiegel_fehler absente"}'::text as j$q$
    else $q$select to_jsonb(t)::text as j from (
      select f.domaene, f.sqlstate, count(*) as total,
             count(*) filter (where f.am >= now() - interval '7 days') as sur_7_jours,
             min(f.am) as premier, max(f.am) as dernier
      from public.kv_spiegel_fehler f group by f.domaene, f.sqlstate order by 3 desc) t$q$
  end, false, true, '')::text, '<j>(.*?)</j>', 'g') with ordinality as m(a, n)

union all
-- [Q3.12] KV : registre des miroirs (kv_spiegel_quellen) — domaine, clé ou préfixe source, interrupteurs miroir et lecture, version de la clé KV
select 'Q3.12', m.n, replace(replace(replace(m.a[1], '&lt;', '<'), '&gt;', '>'), '&amp;', '&')::jsonb
from regexp_matches(query_to_xml(
  case when to_regclass('public.kv_spiegel_quellen') is null
    then $q$select '{"statut":"public.kv_spiegel_quellen absente"}'::text as j$q$
    else $q$select to_jsonb(t)::text as j from (
      select q.domaene, q.schluessel as cle_source, q.praefix as prefixe,
             cardinality(q.weitere_schluessel) as autres_cles,
             (select c.value ->> q.domaene from public.app_config c where c.key = 'kv_spiegel') as miroir,
             (select c.value ->> ('kvs:' || q.domaene) from public.app_config c where c.key = 'read_from') as lecture,
             case when q.praefix then (select count(*) from public.app_state a where starts_with(a.key, q.schluessel))
                  else (select count(*) from public.app_state a where a.key = q.schluessel) end as cles_kv,
             case when q.praefix then (select max(a.version) from public.app_state a where starts_with(a.key, q.schluessel))
                  else (select a.version from public.app_state a where a.key = q.schluessel) end as version_kv
      from public.kv_spiegel_quellen q order by q.domaene) t$q$
  end, false, true, '')::text, '<j>(.*?)</j>', 'g') with ordinality as m(a, n)

union all
-- [Q3.13] KV : chaque table miroir (colonne kv_version) — lignes, max(kv_version) face à la version de sa clé KV (tabellen_klassen.quelle_key, clé exacte ou préfixe)
select 'Q3.13', row_number() over (order by s.tabelle), jsonb_build_object(
  'table', s.tabelle, 'quelle_key', s.qk, 'lignes', s.lignes, 'max_kv_version', s.v,
  'version_cle_kv', a.version,
  'cles_kv_du_prefixe', ap.n, 'version_max_du_prefixe', ap.v,
  'ecart_kv_moins_table', coalesce(a.version, ap.v) - s.v,
  'obsolet', coalesce(obj_description(('public.' || quote_ident(s.tabelle))::regclass, 'pg_class') like 'OBSOLET%', false))
from (
  select t.table_name::text as tabelle,
    substring(x.c from '<n>([0-9]+)</n>')::bigint as lignes,
    substring(x.c from '<v>(-?[0-9]+)</v>')::bigint as v,
    nullif(substring(y.c from '<k>(.*?)</k>'), '') as qk
  from information_schema.columns t
  join information_schema.tables tb on tb.table_schema = t.table_schema and tb.table_name = t.table_name
                                  and tb.table_type = 'BASE TABLE'
  cross join lateral (select query_to_xml(format(
      'select count(*) as n, max(kv_version) as v from public.%I', t.table_name), false, true, '')::text as c) x
  cross join lateral (select query_to_xml(
      case when to_regclass('public.tabellen_klassen') is null then 'select null::text as k'
           else format('select quelle_key as k from public.tabellen_klassen where tabelle = %L', t.table_name) end,
      false, true, '')::text as c) y
  where t.table_schema = 'public' and t.column_name = 'kv_version'
    and t.table_name not in ('kv_spiegel_fehler')
) s
left join public.app_state a on a.key = s.qk
left join lateral (
  select count(*) as n, max(z.version) as v from public.app_state z
  where s.qk ~ '[:_]$' and starts_with(z.key, s.qk)
) ap on true

union all
-- [Q3.14] KV : tables miroir qui portent la clé KV par ligne (colonne quelle ou schluessel + kv_version) — clés, clés disparues du KV, clés en retard / en avance sur app_state.version
select 'Q3.14', row_number() over (order by s.tabelle), jsonb_build_object('table', s.tabelle, 'colonne_cle', s.col)
  || coalesce(replace(replace(replace(substring(x.c from '<j>(.*?)</j>'), '&lt;', '<'), '&gt;', '>'), '&amp;', '&')::jsonb, '{}'::jsonb)
from (
  select c1.table_name::text as tabelle, min(c2.column_name::text) as col
  from information_schema.columns c1
  join information_schema.columns c2 on c2.table_schema = c1.table_schema and c2.table_name = c1.table_name
                                     and c2.column_name in ('quelle', 'schluessel')
  join information_schema.tables tb on tb.table_schema = c1.table_schema and tb.table_name = c1.table_name
                                  and tb.table_type = 'BASE TABLE'
  where c1.table_schema = 'public' and c1.column_name = 'kv_version'
    and c1.table_name not in ('kv_spiegel_fehler')
  group by c1.table_name
) s
cross join lateral (select query_to_xml(format($f$select jsonb_build_object(
    'cles', count(*),
    'cles_absentes_du_kv', count(*) filter (where a.key is null),
    'cles_en_retard', count(*) filter (where a.version > t.v),
    'cles_en_avance', count(*) filter (where a.version < t.v),
    'retard_max', max(a.version - t.v))::text as j
  from (select %1$I::text as k, max(kv_version) as v from public.%2$I group by 1) t
  left join public.app_state a on a.key = t.k$f$, s.col, s.tabelle), false, true, '')::text as c) x

union all
-- [Q3.15] KV : table des lignes KV (kv_zeilen) par domaine — lignes, lignes effacées, clés, dernière écriture
select 'Q3.15', m.n, replace(replace(replace(m.a[1], '&lt;', '<'), '&gt;', '>'), '&amp;', '&')::jsonb
from regexp_matches(query_to_xml(
  case when to_regclass('public.kv_zeilen') is null
    then $q$select '{"statut":"public.kv_zeilen absente"}'::text as j$q$
    else $q$select to_jsonb(t)::text as j from (
      select z.domaene, count(*) as lignes, count(*) filter (where z.daten is null) as lignes_effacees,
             count(distinct z.schluessel) as cles, max(z.version) as version_ligne_max,
             max(z.geaendert_am) as derniere_ecriture
      from public.kv_zeilen z group by z.domaene order by 2 desc) t$q$
  end, false, true, '')::text, '<j>(.*?)</j>', 'g') with ordinality as m(a, n)

union all
-- [Q4.01] Stockage : buckets (public ou non, limite) avec nombre d'objets, taille totale, dernier dépôt
select 'Q4.01', row_number() over (order by b.id), jsonb_build_object(
  'bucket', b.id, 'public', b.public, 'limite_octets', b.file_size_limit,
  'objets', coalesce(o.n, 0), 'octets', coalesce(o.octets, 0), 'taille', pg_size_pretty(coalesce(o.octets, 0)),
  'plus_ancien', o.premier, 'plus_recent', o.dernier)
from storage.buckets b
left join (
  select x.bucket_id, count(*) as n, sum(case when x.metadata ->> 'size' ~ '^[0-9]+$' then (x.metadata ->> 'size')::bigint end) as octets,
         min(x.created_at) as premier, max(x.created_at) as dernier
  from storage.objects x group by x.bucket_id
) o on o.bucket_id = b.id

union all
-- [Q4.02] Stockage : objets du bucket kv-dateien sans clé app_state du même nom, et clés file:/foto: du KV absentes du bucket ; interrupteur read_from.dateien
select 'Q4.02', 1, jsonb_build_object(
  'objets_kv_dateien', (select count(*) from storage.objects o where o.bucket_id = 'kv-dateien'),
  'objets_sans_cle_kv', (select count(*) from storage.objects o where o.bucket_id = 'kv-dateien'
                           and not exists (select 1 from public.app_state a where a.key = o.name)),
  'octets_objets_sans_cle_kv', (select coalesce(sum(case when o.metadata ->> 'size' ~ '^[0-9]+$' then (o.metadata ->> 'size')::bigint end), 0)
                           from storage.objects o where o.bucket_id = 'kv-dateien'
                           and not exists (select 1 from public.app_state a where a.key = o.name)),
  'cles_file_foto_kv', (select count(*) from kv where kv.key ~ '^(demo:)?(file|foto):' and not kv.vide),
  'octets_file_foto_kv', (select coalesce(sum(kv.octets), 0) from kv where kv.key ~ '^(demo:)?(file|foto):' and not kv.vide),
  'cles_file_foto_absentes_du_bucket', (select count(*) from kv where kv.key ~ '^(demo:)?(file|foto):' and not kv.vide
                           and not exists (select 1 from storage.objects o where o.bucket_id = 'kv-dateien' and o.name = kv.key)),
  'read_from_dateien', (select c.value -> 'dateien' from public.app_config c where c.key = 'read_from'))

union all
-- [Q4.03] Stockage : index des pièces (state:fileindex) face aux clés file: — identifiants indexés, indexés sans pièce, pièces hors index (orphelines) et leur poids
select 'Q4.03', 1, jsonb_build_object(
  'cle_fileindex_presente', exists (select 1 from public.app_state a where a.key = 'state:fileindex'),
  'ids_indexes', (select count(distinct i.id) from fi i),
  'ids_indexes_sans_cle_file', (select count(distinct i.id) from fi i
                                 where not exists (select 1 from kv where kv.key = 'file:' || i.id and not kv.vide)),
  'cles_file', (select count(*) from kv where kv.key like 'file:%' and not kv.vide),
  'cles_file_hors_index', (select count(*) from kv where kv.key like 'file:%' and not kv.vide
                            and substr(kv.key, 6) not in (select i.id from fi i)),
  'octets_cles_file_hors_index', (select coalesce(sum(kv.octets), 0) from kv where kv.key like 'file:%' and not kv.vide
                            and substr(kv.key, 6) not in (select i.id from fi i)),
  'cles_file_vides', (select count(*) from kv where kv.key like 'file:%' and kv.vide))

union all
-- [Q4.04] Stockage : registre des fichiers (public.dateien) face à storage.objects — par bucket et statut : lignes, lignes sans objet ; et objets hors kv-dateien sans ligne au registre
select 'Q4.04', m.n, replace(replace(replace(m.a[1], '&lt;', '<'), '&gt;', '>'), '&amp;', '&')::jsonb
from regexp_matches(query_to_xml(
  case when to_regclass('public.dateien') is null
    then $q$select '{"statut":"public.dateien absente"}'::text as j$q$
    else $q$select to_jsonb(t)::text as j from (
      select 'registre' as cote, d.bucket, d.status::text as statut, count(*) as lignes,
             count(*) filter (where not exists (select 1 from storage.objects o
                                 where o.bucket_id = d.bucket and o.name = d.pfad)) as sans_objet,
             coalesce(sum(d.groesse_bytes), 0) as octets_declares
      from public.dateien d group by d.bucket, d.status
      union all
      select 'storage', o.bucket_id, 'objet sans ligne au registre', count(*), null,
             coalesce(sum(case when o.metadata ->> 'size' ~ '^[0-9]+$' then (o.metadata ->> 'size')::bigint end), 0)
      from storage.objects o
      where o.bucket_id <> 'kv-dateien'
        and not exists (select 1 from public.dateien d where d.bucket = o.bucket_id and d.pfad = o.name)
      group by o.bucket_id
      order by 1, 2, 3) t$q$
  end, false, true, '')::text, '<j>(.*?)</j>', 'g') with ordinality as m(a, n)

union all
-- [Q5.01] Auth : utilisateurs — total, confirmés, jamais connectés, sans connexion depuis 60 jours, créés sur 30 jours, bannis
select 'Q5.01', 1, jsonb_build_object(
  'utilisateurs', count(*),
  'confirmes', count(*) filter (where u.email_confirmed_at is not null),
  'jamais_connectes', count(*) filter (where u.last_sign_in_at is null),
  'sans_connexion_60j', count(*) filter (where u.last_sign_in_at is null or u.last_sign_in_at < now() - interval '60 days'),
  'connectes_7j', count(*) filter (where u.last_sign_in_at >= now() - interval '7 days'),
  'crees_30j', count(*) filter (where u.created_at >= now() - interval '30 days'),
  'bannis', count(*) filter (where u.banned_until > now()),
  'comptes_test', count(*) filter (where u.email like '%@josan-test.invalid'),
  'sans_profil', count(*) filter (where not exists (select 1 from public.profiles p where p.id = u.id)))
from auth.users u

union all
-- [Q5.02] Auth : comptes par rôle (profiles.role / drole), comptes de test (*@josan-test.invalid) séparés des autres — en COMPTES seulement
select 'Q5.02', row_number() over (order by (u.email like '%@josan-test.invalid'), p.role, p.drole), jsonb_build_object(
  'type', case when u.email like '%@josan-test.invalid' then 'test' else 'reel' end,
  'role', coalesce(p.role, '(sans profil ou sans role)'), 'drole', p.drole,
  'comptes', count(*),
  'profil_inactif', count(*) filter (where p.aktiv is false),
  'sans_connexion_60j', count(*) filter (where u.last_sign_in_at is null or u.last_sign_in_at < now() - interval '60 days'))
from auth.users u left join public.profiles p on p.id = u.id
group by (u.email like '%@josan-test.invalid'), p.role, p.drole

) r
order by q, n;

rollback;
