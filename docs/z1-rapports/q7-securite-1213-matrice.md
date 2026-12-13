# Q7 · matrice exécutée table × compte (13.12.2026)

Produite par la sonde des bancs `src/__tests__/q7-securite-1213/` sur PGlite (toutes les migrations, privilèges de la plateforme, portes du dépôt AUS). Chaque table porte une ligne factice du Mitarbeiter MA1.

- **Lit** : comptes qui voient la ligne de MA1. **Écrit** : comptes qui la changent, l'effacent ou insèrent une ligne.
- Abréviations : Ad master, GF chefin, TL teamleiter, EL einsatzleiter, UK unterkunft, FG fahrgemeinschaft, St statistiker, PM projektmanager, Lo lohn, KS kraftstoff, FP fuhrpark, Vw verwaltung, Ma material, LN lnb, QM qm, MA1/MA2 Mitarbeiter, 0P compte sans profil. « tous bureau » = les 15 profils.
- `—` : personne. `(vide)` : la table n'a pas pu recevoir de ligne factice (contrainte propre à la table) ; seuls les refus d'écriture y sont mesurés.

| table | lit | écrit | verdict |
|---|---|---|---|
| agg_kosten_baustelle | — | — | conforme |
| agg_kraftstoff | — | — | conforme |
| agg_ma_stunden | — | — | conforme |
| akten (vide) | — | — | conforme |
| alle_kanal_profil (vide) | — | — | conforme |
| alle_kanal_profil_verlauf | — | — | conforme |
| anschlaege | Ad,GF,TL,EL,Vw,QM | Ad,GF,TL,EL,Vw | conforme |
| anschlag_kv_eintraege | tous bureau | — | conforme |
| anschlag_lesungen | Ad,GF,TL,EL,Vw,QM | — | conforme |
| ansicht_rechte | tous bureau + MA1,MA2,0P | — | catalogue ouvert à tout compte (connu) |
| ansprechpartner | tous bureau | Ad,GF,TL,EL | conforme |
| antraege_kv_eintraege | tous bureau | — | conforme |
| anwesenheit_befunde | Ad,GF,TL,EL,St,Lo,Vw,LN,QM | Ad,GF,TL,EL | conforme |
| anwesenheit_selbstmeldungen | Ad,GF,TL,EL,St,Lo,Vw,LN,QM | — | conforme |
| anzeige_standard | tous bureau + MA1,MA2,0P | — | catalogue ouvert à tout compte (connu) |
| app_config | tous bureau + MA1,MA2,0P | Ad,GF | catalogue ouvert à tout compte (connu) |
| app_state | tous bureau | Ad,GF,TL,EL,UK,Vw,QM | conforme |
| app_state_bereich_override | — | — | conforme |
| app_state_bereich_standard | — | — | conforme |
| app_state_c12_schalter (vide) | — | — | conforme |
| app_state_c15_schalter (vide) | — | — | conforme |
| app_state_datei_kopf | — | — | conforme |
| app_state_datei_segment | — | — | conforme |
| app_state_datei_segmente | — | — | conforme |
| app_state_datei_waise | — | — | conforme |
| app_state_dispo_profil | — | — | conforme |
| app_state_eigen_spec | — | — | conforme |
| app_state_feldgruppe | — | — | conforme |
| app_state_feldprojektion | — | — | conforme |
| app_state_lese_rest | — | — | conforme |
| app_state_lesematrix | — | — | conforme |
| app_state_listen_wache | — | — | conforme |
| app_state_ma_dateiautor | — | — | conforme |
| app_state_ma_leseliste | — | — | conforme |
| app_state_ma_schalter (vide) | — | — | conforme |
| app_state_ma_schreibregel | — | — | conforme |
| app_state_ma_zellen | — | — | conforme |
| app_state_ma_zellen_stand | — | — | conforme |
| app_state_matrix_schalter (vide) | — | — | conforme |
| app_state_schreibmatrix | — | — | conforme |
| app_state_schreibmatrix_ergaenzung | — | — | conforme |
| app_state_signal | tous bureau | — | conforme |
| app_state_teilrecht | — | — | conforme |
| arbeitsunfaelle | — | — | conforme |
| arbzg_ausnahmen | Ad,GF | — | conforme |
| audit_b_konv_woche_tag_alt | — | — | conforme |
| audit_b_ueberhang | — | — | conforme |
| audit_g3b_versionen_zukunft_backup | — | — | conforme |
| audit_g6_nz_sicherung_20261104 | — | — | conforme |
| audit_kette | Ad,GF,TL,QM | — | conforme |
| audit_probe_ablage | — | — | conforme |
| audit_q14c_laeufe | — | — | conforme |
| audit_q14c_sicherung | — | — | conforme |
| ausgangsdokumente | — | — | conforme |
| b15_433620_zusatz | — | — | conforme |
| backfill_sicherungen | — | — | conforme |
| barem_gewichte | Ad,GF,TL,EL,UK,FG,QM | Ad,GF | conforme |
| bareme | Ad,GF,TL,EL,UK,FG,QM | Ad,GF | conforme |
| baustellen | tous bureau | Ad,GF,TL,EL | conforme |
| baustellen_fotos | tous bureau | Ad,GF,TL,EL,Lo,KS,FP,Vw,Ma,LN | conforme |
| baustellen_hinweise | tous bureau | Ad,GF,TL,EL,KS,FP,Ma,LN | conforme |
| baustellen_kv_hinweise | tous bureau | — | conforme |
| baustellen_loeschlaeufe | Ad,GF,TL,QM | — | conforme |
| baustellen_loeschungen | Ad,GF,TL,QM | — | conforme |
| bautagebuch_eintraege | — | — | conforme |
| bericht_anlagen | Ad,GF,TL,QM,MA1 | Ad,GF,TL,QM,MA1 | conforme |
| bericht_kennzahlen | Ad,GF,TL,QM,MA1 | Ad,GF,TL,QM,MA1 | conforme |
| berichte | Ad,GF,TL,QM,MA1 | Ad,GF,TL,QM,MA1 | conforme |
| bestaetigung_erinnerungen | tous bureau | Ad,GF,TL,EL,KS,FP,Ma,LN | conforme |
| bestaetigung_kv_eintraege | tous bureau | — | conforme |
| bestaetigung_kv_rueckmeldungen | tous bureau | — | conforme |
| buero_abschluss_verlauf | Ad,GF,Lo | Ad,GF,Lo | conforme |
| buero_konditionen | Ad,GF,Lo | Ad,GF,Lo | conforme |
| buero_monatsabschluss | Ad,GF,Lo | Ad,GF,Lo | conforme |
| buero_zeiten | Ad,GF,Lo | — | conforme |
| c15_e19_abteilung_rollen | — | — | conforme |
| chat_kv_nachrichten | tous bureau | — | conforme |
| checkin_korrekturen | tous bureau | Ad,GF,TL,EL | conforme |
| checkins | tous bureau | — | conforme |
| client_fehler_takt | — | — | conforme |
| client_fehler_zaehler | — | — | conforme |
| datei_bearbeitung | tous bureau | Ad,GF,TL,EL,Lo,KS,FP,Vw,Ma,LN | conforme |
| dateien | tous bureau + MA1 | tous bureau + MA1,MA2 | conforme |
| dateien_kv_bleibend | tous bureau | — | conforme |
| dateien_kv_eintraege | tous bureau | — | conforme |
| datencenter_ansicht | MA1 | MA1 | conforme |
| datencenter_dokument_overlay | tous bureau | Ad,GF,TL,EL,Lo,KS,FP,Vw,Ma,LN | conforme |
| datencenter_zurueckstellungen | tous bureau | Ad,GF,TL,EL,Lo,KS,FP,Vw,LN | conforme |
| dispo_chat_angeheftet (vide) | — | — | conforme |
| dispo_chat_status (vide) | — | — | conforme |
| dispo_chat_status_gesehen | — | — | conforme |
| dispo_dm_stumm (vide) | — | — | conforme |
| dispo_gruppe_erledigt | — | — | conforme |
| dispo_gruppe_nachrichten | — | — | conforme |
| dispo_gruppe_profil (vide) | — | — | conforme |
| dispo_gruppe_profil_verlauf | — | — | conforme |
| dispo_gruppe_reaktionen | — | — | conforme |
| dispo_gruppe_stumm | — | — | conforme |
| dispo_gruppe_vermerke | — | — | conforme |
| dispo_profile | Ad,GF | — | conforme |
| distanz_matrix | Ad,GF,TL,EL,UK,FG,QM | Ad,GF,EL | conforme |
| divergenz_marken | tous bureau + MA1,MA2,0P | — | catalogue ouvert à tout compte (connu) |
| dokument_archiv | tous bureau | Ad,GF,TL,EL,Lo,KS,FP,Vw,Ma,LN | conforme |
| dokument_typen | tous bureau + MA1,MA2,0P | Ad,Vw | catalogue ouvert à tout compte (connu) |
| dokumentation_gliederung | tous bureau | Ad,GF,TL,EL,UK,FG,St,PM,Lo,KS,FP,Vw,Ma,LN | conforme |
| dokumentation_nummernkreise | — | — | conforme |
| dokumentation_schwellen | tous bureau | Ad,GF | conforme |
| dokumentationen | tous bureau | Ad,GF,TL,EL,UK,FG,St,PM,Lo,KS,FP,Vw,Ma,LN | conforme |
| dokumente_auslagerung_laeufe | — | — | conforme |
| dokumente_blob_stand | — | — | conforme |
| dokumente_kopf_stand | tous bureau | — | conforme |
| dokumente_kopf_weg | — | — | conforme |
| dokumente_kopf_zeile | — | — | conforme |
| dokumente_versionen | — | — | conforme |
| dokumente_wache_probe | — | MA1 | conforme |
| dokumente_zeilen_stand | — | — | conforme |
| dokumentkatalog | — | — | conforme |
| dokumentregister | — | — | conforme |
| dokumentregister_zeiger | — | — | conforme |
| dossiers | tous bureau | — | conforme |
| durchfuehrung_befunde | Ad,GF,TL,EL,St,Lo,Vw,LN,QM | Ad,GF,TL,EL | conforme |
| durchfuehrung_kv_eintraege | tous bureau | — | conforme |
| e7_432970_zusatz | — | — | conforme |
| edge_drossel | — | — | conforme |
| einsatz_kontrollen | Ad,GF,TL,EL,St,Lo,Vw,LN,QM | Ad,GF,TL,EL | conforme |
| erinnerungen | Ad,GF,TL,EL,QM | — | conforme |
| event_idempotenz | — | — | conforme |
| event_log | Ad,GF,TL,QM | — | conforme |
| eventlog_archiv_marken | tous bureau | — | conforme |
| fahrgemeinschaft_fahrt_mitfahrer | Ad,GF,TL,EL,UK,FG,St,FP,QM | Ad,GF,EL,FG,FP | conforme |
| fahrgemeinschaft_fahrten | Ad,GF,TL,EL,UK,FG,St,FP,QM | Ad,GF,EL,FG,FP | conforme |
| fahrgemeinschaft_kv_eintraege | tous bureau | — | conforme |
| fahrgemeinschaft_probleme | Ad,GF,TL,EL,UK,FG,St,FP,QM | Ad,GF,EL,FG,FP | conforme |
| fahrgemeinschaft_regeln | tous bureau + MA1,MA2,0P | Ad,GF,FG | catalogue ouvert à tout compte (connu) |
| fahrgemeinschaft_teilnehmer | Ad,GF,TL,EL,UK,FG,St,FP,QM | Ad,GF,EL,FG,FP | conforme |
| fahrgemeinschaft_vorschlaege | Ad,GF,TL,EL,UK,FG,St,FP,QM | Ad,GF,EL,FG,FP | conforme |
| fahrgemeinschaften | — | — | conforme |
| fahrzeug_anfragen | Ad,GF,TL,EL,FG,St,KS,FP,Vw,QM | Ad,FP | conforme |
| fahrzeug_dokumente | Ad,GF,TL,EL,FG,St,KS,FP,Vw,QM | Ad,FP | conforme |
| fahrzeug_ereignisse | Ad,GF,TL,EL,FG,St,KS,FP,Vw,QM | Ad,FP | conforme |
| fahrzeug_kosten | Ad,GF,TL,EL,FG,St,KS,FP,Vw,QM | Ad,FP,Vw | conforme |
| fahrzeug_protokolle | Ad,GF,TL,EL,FG,St,KS,FP,Vw,QM | Ad,FP | conforme |
| fahrzeug_versicherungen | Ad,GF,TL,EL,FG,St,KS,FP,Vw,QM | Ad,FP | conforme |
| fahrzeug_zuordnungen | Ad,GF,TL,EL,FG,St,KS,FP,Vw,QM | Ad,FP | conforme |
| fahrzeuge | tous bureau + MA1,MA2,0P | Ad,FP | catalogue ouvert à tout compte (connu) |
| finanz_ausgaben | Ad,GF,TL,St,Vw,QM | Ad,St,Vw | conforme |
| fuehrerscheine | Ad,GF,TL,EL,FG,St,KS,FP,Vw,QM | Ad,FP | conforme |
| fuhrpark_fs_vorher (vide) | — | — | conforme |
| fuhrpark_kv_eintraege | tous bureau | — | conforme |
| geo_cache | — | — | conforme |
| gespraech_termine (vide) | — | — | conforme |
| interne_post | Ad,GF,MA1 | Ad,GF,TL,EL,St,Lo,KS,FP,Vw,Ma,LN | conforme |
| interne_post_empfaenger | Ad,GF,MA1 | MA1 | conforme |
| ist_zeiten (vide) | — | — | conforme |
| josan_gedaechtnis | — | — | conforme |
| josan_rueckmeldung | — | — | conforme |
| josan_rueckmeldung_zurueck | — | — | conforme |
| kanal_kv_eintraege | tous bureau | — | conforme |
| kaskade_kv_eintraege | tous bureau | — | conforme |
| kaskade_zweige | Ad,GF,TL,QM | — | conforme |
| kaskaden | Ad,GF,TL,QM | — | conforme |
| konto_geloescht | — | — | conforme |
| konversation_teilnehmer | — | MA1 | conforme |
| konversationen (vide) | — | — | conforme |
| koordination_kv_eintraege | tous bureau | — | conforme |
| kosten_positionen | Ad,GF,TL,St,Vw,QM | Ad,St,Vw | conforme |
| kosten_zuordnungen | — | — | conforme |
| kostenmodell_saetze | Ad,GF,TL,St,Vw,QM | Ad,St,Vw | conforme |
| kraftstoff_anfrage_nummern | — | — | conforme |
| kraftstoff_anfragen | Ad,GF,TL,St,Lo,KS,LN,QM | — | conforme |
| kraftstoff_beleg_ablehnung | Ad,GF,KS,MA1 | — | conforme |
| kraftstoff_beleg_stellvertretend (vide) | — | — | conforme |
| kraftstoff_belegverluste | Ad,GF,TL,St,Lo,KS,LN,QM | Ad,GF,KS | conforme |
| kraftstoff_kv_eintraege | tous bureau | — | conforme |
| kraftstoff_lexoffice_belege (vide) | — | — | conforme |
| kraftstoff_lexoffice_uhr (vide) | — | — | conforme |
| kraftstoff_lohnabzuege | — | — | conforme |
| kraftstoff_nachrichten | Ad,GF,TL,St,Lo,KS,LN,QM | Ad,GF,KS | conforme |
| kraftstoff_rueckzahlungen | Ad,GF,TL,St,Lo,KS,LN,QM | Ad,GF,KS | conforme |
| kraftstoff_tageskosten | Ad,GF,TL,St,Lo,KS,Vw,LN,QM | Ad,GF,St,KS,Vw | conforme |
| kraftstoff_transaktionen | Ad,GF,TL,St,Lo,KS,LN,QM | — | conforme |
| kraftstoff_umwege | Ad,GF,TL,St,Lo,KS,LN,QM | — | conforme |
| kraftstoff_wochen | Ad,GF,TL,St,Lo,KS,Vw,LN,QM | Ad,GF,St,KS,Vw | conforme |
| kunden_katalog_preise | Ad,GF,TL,EL,St,PM,Lo,LN,QM | Ad,GF,PM | conforme |
| kv_blob_aus | — | — | conforme |
| kv_dateien_stand | — | — | conforme |
| kv_feld_merge_hinweise | — | — | conforme |
| kv_feld_merge_regeln | — | — | conforme |
| kv_kollision_drossel | — | — | conforme |
| kv_kollision_zaehler | — | — | conforme |
| kv_lese_abweichungen | — | — | conforme |
| kv_lese_form | — | — | conforme |
| kv_lese_quellen | — | — | conforme |
| kv_lese_teil | — | — | conforme |
| kv_lese_wert | — | — | conforme |
| kv_spiegel_fehler | — | — | conforme |
| kv_spiegel_fehler_alarm_stand (vide) | — | — | conforme |
| kv_spiegel_quellen (vide) | — | — | conforme |
| kv_zeilen | — | — | conforme |
| kv_zeilen_domaene_index | — | — | conforme |
| kv_zeilen_domaenen | — | — | conforme |
| kv_zeilen_form | — | — | conforme |
| kv_zeilen_fremd | — | — | conforme |
| kv_zeilen_spur | — | — | conforme |
| kv_zeilen_waechter | — | — | conforme |
| leistungsnachweise | Ad,GF,TL,St,LN,QM | — | conforme |
| ln_ablehnungen | Ad,GF,TL,St,LN,QM | — | conforme |
| ln_ablehnungsgruende | tous bureau + MA1,MA2,0P | Ad,LN | catalogue ouvert à tout compte (connu) |
| ln_anfrage_empfaenger | Ad,GF,TL,St,LN,QM | Ad,LN | conforme |
| ln_anfrage_mahnungen | Ad,GF,TL,St,LN,QM | Ad,LN | conforme |
| ln_anfragen | Ad,GF,TL,St,LN,QM | Ad,LN | conforme |
| ln_baustellen | — | — | conforme |
| ln_dateien | Ad,GF,TL,St,LN,QM | Ad,LN | conforme |
| ln_entscheidungen | — | — | conforme |
| ln_klaerung_dateien | Ad,GF,TL,EL,St,LN,QM | Ad,LN | conforme |
| ln_klaerungen | Ad,GF,TL,EL,St,LN,QM | Ad,GF,EL,LN | conforme |
| ln_kv_anfragen | tous bureau | — | conforme |
| ln_kv_nachweise | tous bureau | — | conforme |
| ln_mail_absender (vide) | — | — | conforme |
| ln_mail_eingang | Ad,GF,LN | — | conforme |
| ln_mail_eingang_datei | — | — | conforme |
| ln_mail_einstellungen (vide) | — | — | conforme |
| ln_mail_einstellungen_verlauf | Ad,GF,LN | — | conforme |
| ln_mail_postfach_stand | — | — | conforme |
| ln_mail_termin_lauf | Ad,GF,LN | — | conforme |
| ln_mail_uhr (vide) | — | — | conforme |
| ln_mail_versand (vide) | — | — | conforme |
| ln_mail_versand_ln (vide) | — | — | conforme |
| ln_nummer_journal | — | — | conforme |
| ln_nummer_zaehler | — | — | conforme |
| ln_postfach_abschluesse (vide) | — | — | conforme |
| ln_schichten | — | — | conforme |
| ln_zeitraum_freigaben | Ad,GF,TL,St,LN,QM | Ad,LN | conforme |
| lohn_abrechnungen | Ad,GF,Lo | Ad,GF,Lo | conforme |
| lohn_abrechnungsstand | Ad,GF,Lo | Ad,GF,Lo | conforme |
| lohn_exporte | Ad,GF,Lo | Ad,GF,Lo | conforme |
| lohn_feiertage | Ad,GF,Lo | Ad,GF,Lo | conforme |
| lohn_freigaben | Ad,GF,Lo | Ad,GF,Lo | conforme |
| lohn_funktionszusaetze | Ad,GF,Lo | Ad,GF,Lo | conforme |
| lohn_klaerung_nummern | — | — | conforme |
| lohn_klaerungsfaelle | Ad,GF,Lo | Ad,GF,Lo | conforme |
| lohn_konfig | Ad,GF,Lo | Ad,GF,Lo | conforme |
| lohn_kv_eintraege | tous bureau | — | conforme |
| lohn_nachweis_azk | Ad,GF,Lo | Ad,GF,Lo | conforme |
| lohn_stundensaetze (vide) | — | — | conforme |
| lohn_vma_regeln | Ad,GF,Lo | Ad,GF,Lo | conforme |
| lohn_zuschlagsregeln | Ad,GF,Lo | Ad,GF,Lo | conforme |
| lohnkosten_kv_perioden | tous bureau | — | conforme |
| lohnsatz_kv_eintraege | tous bureau | — | conforme |
| ma_bewertung_ereignisse | Ad,GF,TL,EL,QM | Ad,GF,TL,EL | conforme |
| ma_chat_sprachnachrichten (vide) | — | — | conforme |
| ma_chat_status | — | — | conforme |
| ma_chat_termin_zusagen | — | — | conforme |
| ma_chat_termine | — | — | conforme |
| ma_chat_umfrage_stimmen | — | — | conforme |
| ma_chat_umfragen (vide) | — | — | conforme |
| ma_checkin_status | MA1 | — | conforme |
| ma_dokumente | Ad,GF,Vw,QM | Ad,Vw | conforme |
| ma_fg_antwort | — | — | conforme |
| ma_funktionen | tous bureau | Ad,GF,Vw | conforme |
| ma_konten | — | — | conforme |
| ma_konto_bewegungen | Ad,GF,TL,St,Lo,KS,LN,QM | — | conforme |
| ma_kv_qualis | tous bureau | — | conforme |
| ma_nachweise | Ad,GF,TL,EL,Vw,QM | Ad,EL,Vw | conforme |
| ma_nicht_stoeren | — | — | conforme |
| ma_noten_vorschlaege | — | — | conforme |
| ma_verfuegbarkeit | tous bureau | Ad,GF,TL,Vw | conforme |
| material_bestand | Ad,GF,TL,EL,St,Lo,KS,FP,Vw,Ma,LN,QM | Ad,Ma | conforme |
| material_bewegungen | Ad,GF,TL,EL,St,Lo,KS,FP,Vw,Ma,LN,QM | Ad,GF,TL,EL,Ma | conforme |
| material_inventar | tous bureau + MA1,MA2,0P | — | catalogue ouvert à tout compte (connu) |
| material_journal | Ad,GF,TL,EL,St,Lo,KS,FP,Vw,Ma,LN,QM | Ad,GF,TL,EL,Ma | conforme |
| material_katalog | Ad,GF,TL,EL,St,Lo,KS,FP,Vw,Ma,LN,QM | Ad,GF,TL,EL,Ma | conforme |
| material_kv_eintraege | tous bureau | — | conforme |
| material_qr_kategorien | Ad,GF,TL,EL,St,Lo,KS,FP,Vw,Ma,LN,QM | Ad,Ma | conforme |
| material_rueckgaben | Ad,GF,TL,EL,St,Lo,KS,FP,Vw,Ma,LN,QM | Ad,Ma | conforme |
| material_stammdaten_tombstones | Ad,GF,TL,EL,St,Lo,KS,FP,Vw,Ma,LN,QM | Ad,Ma | conforme |
| material_vorschlag_entscheidungen | Ad,GF,TL,EL,St,Lo,KS,FP,Vw,Ma,LN,QM | Ad,Ma | conforme |
| medizinisch_zugriffe | Ad,GF,Vw | Ad,GF,Vw | conforme |
| mitarbeiter | — | Ad,GF,TL,Vw | conforme |
| mitteilungen | tous bureau | Ad,GF,TL,EL,Lo,KS,FP,Vw,Ma,LN | conforme |
| monatsabschluesse | Ad,GF,TL,EL,St,Lo,LN,QM | Ad,GF,Lo | conforme |
| monatsabschluss_kennzahlen | Ad,GF,TL,EL,St,Lo,LN,QM | Ad,GF,Lo | conforme |
| monatsabschluss_kv_eintraege | tous bureau | — | conforme |
| monatsabschluss_verlauf | Ad,GF,TL,EL,St,Lo,LN,QM | Ad,GF,Lo | conforme |
| nachricht_lesungen | MA1 | — | conforme |
| nachrichten | MA1 | MA1 | conforme |
| nachtraege | Ad,GF,TL,EL,St,PM,Lo,LN,QM | Ad,GF,TL,PM | conforme |
| nachtrag_dateien | Ad,GF,TL,EL,St,PM,Lo,LN,QM | Ad,GF,TL,PM | conforme |
| nachtrag_verlauf | Ad,GF,TL,EL,St,PM,Lo,LN,QM | Ad,GF,TL,PM | conforme |
| netz_echt_alles (vide) | — | — | conforme |
| netz_echt_entscheidung (vide) | — | — | conforme |
| netz_echt_ursprung | — | — | conforme |
| netz_eskalation_ketten (vide) | — | — | conforme |
| netz_eskalation_verantwortung | — | — | conforme |
| netz_eskalation_verantwortung_versionen (vide) | — | — | conforme |
| netz_eskalation_versionen (vide) | — | — | conforme |
| netz_frist_mindest_journal | — | — | conforme |
| netz_funktion_last | — | — | conforme |
| netz_funktion_last_versionen (vide) | — | — | conforme |
| netz_motor_aktionen | — | — | conforme |
| netz_motor_einstellungen (vide) | — | — | conforme |
| netz_motor_einstellungen_verlauf | — | — | conforme |
| netz_motor_stufen | — | — | conforme |
| netz_motor_uhr (vide) | — | — | conforme |
| netz_motor_vorgaenge (vide) | — | — | conforme |
| netz_pause_fragt (vide) | — | — | conforme |
| netz_pause_fragt_verlauf | — | — | conforme |
| netz_perf_lauf (vide) | — | — | conforme |
| netz_profil_verteilung_versionen (vide) | — | — | conforme |
| netz_reglage_versionen (vide) | — | — | conforme |
| netz_schritt_steuerung_versionen (vide) | — | — | conforme |
| netz_schritt_teile_erledigt | — | — | conforme |
| netz_schutz_klassen (vide) | — | — | conforme |
| netz_schutz_klassen_verlauf | — | — | conforme |
| netz_signal_kanaele (vide) | — | — | conforme |
| netz_signal_kanal_uhr (vide) | — | — | conforme |
| netz_signal_kanal_versionen (vide) | — | — | conforme |
| netz_signal_kanal_zustellung | — | — | conforme |
| netz_signal_regler (vide) | — | — | conforme |
| netz_signal_regler_versionen (vide) | — | — | conforme |
| netz_signal_schwelle_versionen (vide) | — | — | conforme |
| netz_signal_schwellen (vide) | — | — | conforme |
| netz_steuerung_freigaben | — | — | conforme |
| netz_steuerung_simulationen (vide) | — | — | conforme |
| netz_steuerung_versionen (vide) | — | — | conforme |
| netz_verteilung_versionen (vide) | — | — | conforme |
| netz_vorgang_eindeutig_journal | — | — | conforme |
| netz_vorschlaege_folgen_uhr (vide) | — | — | conforme |
| notation_kv_eintraege | tous bureau | — | conforme |
| notation_regeln | Ad,GF,TL,EL,QM | Ad,GF,TL | conforme |
| notification_gelesen (vide) | — | — | conforme |
| notification_quittungen | — | — | conforme |
| notifications | MA1 | MA1 | conforme |
| nummern_domaenen | — | — | conforme |
| nummern_vergaben | — | — | conforme |
| nummern_zaehler | — | — | conforme |
| papierkorb | Ad,GF,Vw | — | conforme |
| papierkorb_verfallen | Ad,GF | — | conforme |
| personalakte_dokumente | Ad,GF,Vw | Ad,Vw | conforme |
| personalakte_kv_dokumente | tous bureau | — | conforme |
| plan_bloecke | tous bureau | Ad,GF,TL,EL,KS,FP,Ma,LN | conforme |
| plan_datum_reparatur | — | — | conforme |
| plan_kv_index | tous bureau | — | conforme |
| plan_praesenz | tous bureau | — | conforme |
| plan_spalten_rechte | tous bureau + MA1,MA2,0P | Ad | catalogue ouvert à tout compte (connu) |
| plan_week_kopie_ersetzt | — | — | conforme |
| plan_wochen | tous bureau | Ad,GF,TL,EL,KS,FP,Ma,LN | conforme |
| planung_kv_eintraege | tous bureau | — | conforme |
| planungs_faelle | Ad,GF,TL,EL,QM | Ad,GF,TL,EL | conforme |
| presence | Ad,GF,TL,EL,UK,FG,Lo,Vw,QM | Ad,GF,TL,Vw | conforme |
| profilbilder | tous bureau + MA1,MA2,0P | Ad,GF,TL,EL,Lo,KS,FP,Vw,Ma,LN | catalogue ouvert à tout compte (connu) |
| profiles (vide) | — | — | conforme |
| projekt_anummern | Ad,GF,TL,EL,St,PM,Lo,LN,QM | Ad,GF,PM | conforme |
| projekt_baustellen | Ad,GF,TL,EL,St,PM,Lo,LN,QM | Ad,GF,PM | conforme |
| projekt_preise | Ad,GF,TL,EL,St,PM,Lo,LN,QM | Ad,GF,PM | conforme |
| projekt_soll_material | Ad,GF,TL,EL,St,PM,Lo,LN,QM | Ad,GF,PM | conforme |
| projekt_soll_stunden | Ad,GF,TL,EL,St,PM,Lo,LN,QM | Ad,GF,PM | conforme |
| projekte | — | — | conforme |
| projektierung_siegel_geheim (vide) | — | — | conforme |
| pruefer_zugang (vide) | — | — | conforme |
| psa_artikel | Ad,GF,TL,St,Vw,Ma,QM | Ad,GF,Vw | conforme |
| psa_ausgaben | Ad,GF,TL,St,Vw,Ma,QM,MA1 | — | conforme |
| psa_bestellungen | Ad,GF,TL,St,Vw,Ma,QM | Ad,GF,Vw | conforme |
| psa_quittungen | tous bureau | Ad,GF,TL,EL,Vw | conforme |
| push_dispatch_verbraucht | — | — | conforme |
| push_subscriptions | MA1 | — | conforme |
| push_subscriptions_archiv | — | — | conforme |
| push_uhr (vide) | — | — | conforme |
| q7_sperre_nachzug (vide) | — | — | conforme |
| qm_kv_eintraege | tous bureau | — | conforme |
| rechnung_handzuordnungen | Ad,GF,TL,St,LN,QM | Ad,LN | conforme |
| rechnung_kv_eintraege | tous bureau | — | conforme |
| rechnung_register_importe | Ad,GF,TL,St,Lo,LN,QM | Ad,GF,Lo,LN | conforme |
| rechnung_register_zeilen | — | — | conforme |
| rechnung_zuordnungen | Ad,GF,TL,St,LN,QM | — | conforme |
| rechnungen | Ad,GF,TL,St,LN,QM | — | conforme |
| rechte_je_konto | Ad,MA1 | — | conforme |
| rechte_katalog | tous bureau + MA1,MA2,0P | — | catalogue ouvert à tout compte (connu) |
| reset_protokolle | Ad,GF,TL,QM | — | conforme |
| rest_kv_eintraege | tous bureau | — | conforme |
| role_permissions | tous bureau + MA1,MA2,0P | — | catalogue ouvert à tout compte (connu) |
| sakra_kanal_dateien | Ad,GF,TL,LN,QM,MA1 | Ad,LN | conforme |
| sakra_kanal_empfaenger | Ad,GF,TL,LN,QM | Ad,LN | conforme |
| sakra_kanal_lesungen | Ad,GF,TL,LN,QM,MA1 | MA1 | conforme |
| sakra_kanal_nachrichten | Ad,GF,TL,LN,QM,MA1 | Ad,LN | conforme |
| schicht_bestaetigungen | tous bureau | Ad,GF,TL,EL,KS,FP,Ma,LN | conforme |
| schicht_zeilen | tous bureau | Ad,GF,TL,EL,KS,FP,Ma,LN | conforme |
| schichten | tous bureau | Ad,GF,TL,EL,KS,FP,Ma,LN | conforme |
| schreib_quittungen | MA1 | — | conforme |
| schulungen | Ad,GF,TL,St,Vw,QM | Ad,Vw | conforme |
| sentinelle_konstate | Ad,GF,TL,QM | — | conforme |
| sentinelle_kv_eintraege | tous bureau | — | conforme |
| showroom_antworten | Ad,GF,TL | Ad,GF,TL,MA1 | conforme |
| showroom_beitraege | Ad,GF,TL | Ad,GF,TL,MA1 | conforme |
| sicherung_tabellen | — | — | conforme |
| sicherung_tabellen_teile | — | — | conforme |
| sicherungen | — | — | conforme |
| smart_dauerauftraege (vide) | — | — | conforme |
| smart_konto_ablage | — | — | conforme |
| smart_relais | — | — | conforme |
| smart_vorbereitungen | — | — | conforme |
| sonstige_antraege | Ad,GF,TL,EL,Lo,Vw,QM | Ad,EL,Lo,Vw | conforme |
| statistik_eigene_kosten | — | — | conforme |
| statistik_entscheidung_verlauf | Ad,GF,TL,St,PM,Lo,QM | Ad,GF,St | conforme |
| statistik_entscheidungen | Ad,GF,TL,St,PM,Lo,QM | Ad,GF,St | conforme |
| statistik_kosten_aufteilung | Ad,GF,TL,St,PM,Lo,QM | Ad,GF,St | conforme |
| statistik_kostenmodell | Ad,GF,TL,St,PM,Lo,QM | Ad,GF,St | conforme |
| statistik_kv_eintraege | tous bureau | — | conforme |
| statistik_wirtschaftsregeln | tous bureau + MA1,MA2,0P | Ad,GF | catalogue ouvert à tout compte (connu) |
| stellungnahme_antworten | — | — | conforme |
| stellungnahme_verursacher | Ad,GF,TL,EL,QM | Ad,GF,TL,EL | conforme |
| stellungnahmen | Ad,GF,TL,EL,QM | Ad,GF,TL,EL | conforme |
| steuerfall_antworten | Ad,GF,TL,EL,UK,FG,QM,MA1 | — | conforme |
| tabellen_klassen | tous bureau + MA1,MA2,0P | — | catalogue ouvert à tout compte (connu) |
| tagesbericht_ablaeufe (vide) | — | — | conforme |
| tagesbericht_absagen | — | — | conforme |
| tagesbericht_anhaenge (vide) | — | — | conforme |
| tagesbericht_anhang_loeschauftraege | — | — | conforme |
| tagesbericht_auftraege (vide) | — | — | conforme |
| tagesbericht_auftrag_empfang | — | — | conforme |
| tagesbericht_draht_entscheidungen (vide) | — | — | conforme |
| tagesbericht_einstellungen (vide) | — | — | conforme |
| tagesbericht_eintraege | — | — | conforme |
| tagesbericht_erinnerungen (vide) | — | — | conforme |
| tagesbericht_faden_gelesen | — | — | conforme |
| tagesbericht_fenster | — | — | conforme |
| tagesbericht_frist_erledigt | — | — | conforme |
| tagesbericht_fristen (vide) | — | — | conforme |
| tagesbericht_funktion_abteilungen | — | — | conforme |
| tagesbericht_funktionen | — | — | conforme |
| tagesbericht_gf_punkte (vide) | — | — | conforme |
| tagesbericht_hinweis_angaben | — | — | conforme |
| tagesbericht_lernentscheide (vide) | — | — | conforme |
| tagesbericht_loeschprotokoll | — | — | conforme |
| tagesbericht_netz_uhr (vide) | — | — | conforme |
| tagesbericht_netz_vorschlaege (vide) | — | — | conforme |
| tagesbericht_personen (vide) | — | — | conforme |
| tagesbericht_rueckgaben | — | — | conforme |
| tagesbericht_rueckmeldungen | — | — | conforme |
| tagesbericht_signale | — | — | conforme |
| tagesbericht_tage (vide) | — | — | conforme |
| tagesbericht_themen | — | — | conforme |
| tagesbericht_uebergabe_quittungen | — | — | conforme |
| tagesbericht_uebergaben | — | — | conforme |
| tagesbericht_weitergaben (vide) | — | — | conforme |
| tagesbericht_ziel_messpunkte | — | — | conforme |
| tagesbericht_ziel_schritte | — | — | conforme |
| tagesbericht_ziele (vide) | — | — | conforme |
| tagesbericht_zielgespraech_ziele | — | — | conforme |
| tagesbericht_zielgespraeche (vide) | — | — | conforme |
| tagesbericht_zuordnungen | — | — | conforme |
| tankbeleg_zuordnungen | Ad,GF,TL,St,Lo,KS,LN,QM | Ad,GF,KS,LN | conforme |
| tankbelege | Ad,GF,TL,St,Lo,KS,LN,QM | — | conforme |
| team_alle_erledigt | — | — | conforme |
| team_alle_gelesen | — | — | conforme |
| team_alle_nachrichten (vide) | — | — | conforme |
| team_anforderung | — | — | conforme |
| team_anforderung_empfaenger | — | — | conforme |
| team_anforderung_verlauf | — | — | conforme |
| team_anzeigename | — | — | conforme |
| team_bauleitung_rollen (vide) | — | — | conforme |
| team_chat_archiv | — | — | conforme |
| team_chat_merker | — | — | conforme |
| team_checkin_korrekturen | — | — | conforme |
| team_checkin_pruefungen | — | — | conforme |
| team_eingaenge | — | — | conforme |
| team_einreichen_ziel | — | — | conforme |
| team_gruppen (vide) | — | — | conforme |
| team_gruppen_anhaenge (vide) | — | — | conforme |
| team_gruppen_bestaetigungen | — | — | conforme |
| team_gruppen_gelesen | — | — | conforme |
| team_gruppen_mitglieder | — | — | conforme |
| team_gruppen_nachrichten | — | — | conforme |
| team_markierungen | MA1 | — | conforme |
| team_nachricht_versionen | — | — | conforme |
| team_namen_verlauf | — | — | conforme |
| team_reaktionen | — | — | conforme |
| team_schulungen | — | — | conforme |
| team_tausch (vide) | — | — | conforme |
| team_tausch_verlauf | — | — | conforme |
| todo_dateien | Ad,GF,TL,EL,QM,MA1 | Ad,GF,TL,EL,MA1 | conforme |
| todo_mitwirkende | Ad,GF,TL,EL,QM,MA1 | Ad,GF,TL,EL,MA1 | conforme |
| todo_nachrichten | Ad,GF,TL,EL,QM,MA1 | Ad,GF,TL,EL,MA1 | conforme |
| todo_status_verlauf | Ad,GF,TL,EL,QM,MA1 | Ad,GF,TL,EL,MA1 | conforme |
| todo_unteraufgaben | Ad,GF,TL,EL,QM,MA1 | Ad,GF,TL,EL,MA1 | conforme |
| todos | Ad,GF,TL,EL,QM,MA1 | Ad,GF,TL,EL,MA1 | conforme |
| unterkuenfte | — | — | conforme |
| unterkunft_belegungen | Ad,GF,TL,EL,UK,FG,St,Vw,QM | Ad,GF,EL,UK,Vw | conforme |
| unterkunft_betten | Ad,GF,TL,EL,UK,FG,St,Vw,QM | Ad,GF,EL,UK,Vw | conforme |
| unterkunft_entscheidungen | tous bureau | — | conforme |
| unterkunft_kandidaten | tous bureau | — | conforme |
| unterkunft_kv_eintraege | tous bureau | — | conforme |
| unterkunft_regeln | tous bureau + MA1,MA2,0P | Ad,GF,UK | catalogue ouvert à tout compte (connu) |
| unterkunft_vertraege | — | — | conforme |
| unterkunft_zahlungen | — | — | conforme |
| unterkunft_zahlungseingaenge | Ad,GF,TL,EL,UK,FG,St,Vw,QM | Ad,GF,EL,UK,Vw | conforme |
| unterkunft_zuordnungen | — | — | conforme |
| urlaub_buchungen | Ad,GF,TL,Lo,Vw,QM | Ad,Vw | conforme |
| urlaub_freigaben | Ad,GF,TL,EL,Lo,Vw,QM | Ad,GF,TL,EL,Vw | conforme |
| urlaub_konto | Ad,GF,TL,Lo,Vw,QM | Ad,Vw | conforme |
| verlauf_domaene_recht (vide) | — | — | conforme |
| verlauf_domaenen | — | — | conforme |
| vertrag_kontingent_freigaben | tous bureau | — | conforme |
| waechter_uhr (vide) | — | — | conforme |
| whatsapp_rueckmeldungen (vide) | — | — | conforme |
| whatsapp_rueckmeldungen_17_07 | Ad,GF,TL,EL,QM | — | conforme |
| wiederherstellung_abbrueche | Ad,GF | — | conforme |
| wochen_abschluesse | Ad,GF,TL,EL,St,Lo,LN,QM | Ad,GF,Lo | conforme |
| wochen_abschluss_verlauf | Ad,GF,TL,EL,St,Lo,LN,QM | Ad,GF,Lo | conforme |
| wochen_bestaetigungen | tous bureau | Ad,GF,TL,EL,KS,FP,Ma,LN | conforme |
| wochenplan_versand | tous bureau | Ad,GF,TL,EL | conforme |
| zeitbefunde (vide) | — | — | conforme |
| ziele | Ad,GF,TL | Ad,GF,TL | conforme |
| zuweisungen | tous bureau | Ad,GF,TL,EL,KS,FP,Ma,LN | conforme |
| zwilling_anker | — | — | conforme |
| zwilling_autonomie | — | — | conforme |
| zwilling_autonomie_messung | — | — | conforme |
| zwilling_fakt_klingel | — | — | conforme |
| zwilling_fakten | — | — | conforme |
| zwilling_frist | — | — | conforme |
| zwilling_katalog (vide) | — | — | conforme |
| zwilling_katalog_verlauf | — | — | conforme |
| zwilling_regler_soll | — | — | conforme |
| zwilling_regler_verlauf | — | — | conforme |
| zwilling_soll (vide) | — | — | conforme |
| zwilling_soll_verlauf | — | — | conforme |
| zwilling_szenario | — | — | conforme |
| zwilling_vertretung | — | — | conforme |

528 tables.

## RPC × compte (arguments NULL, compte sans profil et Mitarbeiter MA2)

- 0P : ok 412, 42501 338, 55000 83, 22023 37, P0001 2
- MA2 : ok 426, 42501 307, 55000 83, 22023 54, P0001 2

`ok` = la fonction répond sans erreur (rien ou ses propres données) ; 42501 = refus de droit ; 55000 = fonction éteinte par sa clé ; 22023/P0001 = entrée refusée. Aucune RPC ne rend la ligne de MA1 ; aucune n'écrit hors `app_state_probe` (s'annule elle-même) et `ma_chat_status_setzen` (le statut de MA2 lui-même).

| RPC | sd | 0P | MA2 |
|---|---|---|---|
| `_dispo_dispomsgs_master_weg()` | oui | ok | ok |
| `abschluss_journal_nur_anfuegen_an()` | oui | ok | ok |
| `abwesenheit_aenderung_nach_genehmigung_an()` | oui | ok | ok |
| `akten_zeilen_setzen(text,jsonb)` |  | 22023 | 22023 |
| `aktuelle_rollen()` | oui | ok | ok |
| `aktuelle_rollen_enum()` | oui | ok | ok |
| `alle_kanal_profil_lesen()` | oui | ok | ok |
| `alle_kanal_profil_lesen_schlank()` | oui | ok | ok |
| `alle_kanal_profil_setzen(text,text,text,boolean)` | oui | 42501 | 42501 |
| `als_array(jsonb)` |  | ok | ok |
| `als_objekt(jsonb)` |  | ok | ok |
| `anfrage_ablehnen(uuid,text,text)` | oui | 42501 | 42501 |
| `anfrage_annehmen(uuid,numeric,text,text)` | oui | 42501 | 42501 |
| `app_speicher_statistik()` | oui | 42501 | 42501 |
| `app_state_bereich_droles(text)` | oui | ok | ok |
| `app_state_datei_gesundheit(text)` | oui | ok | ok |
| `app_state_datei_kopf_an()` | oui | ok | ok |
| `app_state_datei_kopf_holen(text,bigint,timestamp with time zone,bigint)` | oui | ok | ok |
| `app_state_datei_leeren_erlaubt(text)` | oui | ok | ok |
| `app_state_datei_meta(text[])` |  | ok | ok |
| `app_state_datei_meta_kopf(text[])` |  | ok | ok |
| `app_state_datei_umschreibbar(text)` | oui | ok | ok |
| `app_state_datei_urteil(text)` | oui | ok | ok |
| `app_state_dispo_schreib_urteil(text)` | oui | ok | ok |
| `app_state_drole()` | oui | ok | ok |
| `app_state_eigen_id(jsonb,jsonb)` |  | ok | ok |
| `app_state_eigen_ist(jsonb,jsonb,text[],text,jsonb,text)` |  | ok | ok |
| `app_state_eigen_lesen(text)` | oui | ok | ok |
| `app_state_eigen_mischen(jsonb,jsonb,jsonb,text[],text)` |  | ok | ok |
| `app_state_eigen_ohne(jsonb,jsonb,jsonb)` | oui | ok | ok |
| `app_state_eigen_ohne(jsonb,jsonb,jsonb,boolean)` | oui | ok | ok |
| `app_state_eigen_projektion(jsonb,jsonb,text[],text)` |  | ok | ok |
| `app_state_eigen_schreiben(text,text,bigint)` | oui | 42501 | 42501 |
| `app_state_eigen_schreiben_eintrag(text,text,bigint,text)` | oui | 42501 | 42501 |
| `app_state_eigen_schreiben_zeile(text,text,bigint,text)` | oui | 42501 | 42501 |
| `app_state_eigen_spec_fuer(jsonb)` | oui | ok | ok |
| `app_state_eigen_viele_lesen(text[])` |  | ok | ok |
| `app_state_eigen_zeigen(jsonb,jsonb,boolean,text[])` |  | ok | ok |
| `app_state_eigene_ids()` | oui | ok | ok |
| `app_state_eigener_name()` | oui | ok | ok |
| `app_state_eintraege_ohne(jsonb,jsonb,jsonb,text[])` |  | ok | ok |
| `app_state_eintrag_getroffen(text,jsonb,jsonb,text[])` |  | ok | ok |
| `app_state_feld_oeffnet(text)` | oui | ok | ok |
| `app_state_feld_scharf(text)` | oui | ok | ok |
| `app_state_felder_ohne(jsonb,jsonb,text[])` |  | ok | ok |
| `app_state_grundschluessel(text)` |  | ok | ok |
| `app_state_hat_eigen(text)` | oui | ok | ok |
| `app_state_ist_lohn(text)` |  | ok | ok |
| `app_state_ist_personal(text)` |  | ok | ok |
| `app_state_key_unveraenderlich_ein()` | oui | ok | ok |
| `app_state_lesbar(text)` | oui | ok | ok |
| `app_state_lese_recht(text)` | oui | ok | ok |
| `app_state_lese_urteil(text)` | oui | ok | ok |
| `app_state_listen_bewacht(text)` | oui | ok | ok |
| `app_state_lohn_enger(text)` | oui | ok | ok |
| `app_state_luecken_rechte(text)` |  | ok | ok |
| `app_state_luecken_urteil(text)` | oui | ok | ok |
| `app_state_ma_karte_norm(jsonb)` |  | ok | ok |
| `app_state_ma_leer(jsonb)` |  | ok | ok |
| `app_state_ma_lesen_urteil(text)` | oui | ok | ok |
| `app_state_ma_namensschluessel(text)` |  | ok | ok |
| `app_state_matrix_urteil(text)` | oui | ok | ok |
| `app_state_ohne_mein(jsonb,jsonb,text[],text)` |  | ok | ok |
| `app_state_pfad_ohne(jsonb,jsonb,text[])` |  | ok | ok |
| `app_state_pfad_ohne(jsonb,jsonb,text[],text[])` |  | ok | ok |
| `app_state_pfad_ohne(jsonb,jsonb,text[],text[],jsonb)` |  | ok | ok |
| `app_state_praefix_lesen(text,integer)` |  | ok | ok |
| `app_state_praefix_marken(text,text[],text,integer)` |  | ok | ok |
| `app_state_praefix_schluessel(text,integer)` |  | ok | ok |
| `app_state_probe(text,text)` |  | ok ✎ | ok ✎ |
| `app_state_probe(text,text,text[])` |  | ok ✎ | ok ✎ |
| `app_state_schalter_an(text)` | oui | ok | ok |
| `app_state_schicht_schluessel(jsonb)` |  | ok | ok |
| `app_state_schreibbar(text)` | oui | ok | ok |
| `app_state_setzen_mit_entfernen(text,text,bigint,text[],text)` |  | 22023 | 22023 |
| `app_state_stammdaten_adresse_nur_recht_an()` | oui | ok | ok |
| `app_state_stammdaten_adresse_recht_offen()` | oui | ok | ok |
| `app_state_stammdaten_loehne_entfernen_lohn_an()` | oui | ok | ok |
| `app_state_stammdaten_ohne_plan_an()` | oui | ok | ok |
| `app_state_stempel_modus()` | oui | ok | ok |
| `app_state_wert_leer(jsonb)` |  | ok | ok |
| `app_state_zeile_nur_teil(text)` | oui | ok | ok |
| `arbeitsunfaelle_eigene()` | oui | 42501 | 42501 |
| `arbeitsunfall_an()` | oui | ok | ok |
| `arbeitsunfall_bearbeitung_an()` | oui | ok | ok |
| `arbeitsunfall_krank_verknuepfen(uuid,text)` | oui | 42501 | 42501 |
| `arbeitsunfall_melden(uuid,timestamp with time zone,text,text,text,text,boolean,boolean,text)` | oui | 42501 | 42501 |
| `arbzg_ausnahme_setzen(uuid,date,text,text)` | oui | 55000 | 55000 |
| `arbzg_ausnahme_setzen_bs(uuid,date,text,text,text)` | oui | 55000 | 55000 |
| `arbzg_ausnahme_setzen_ref(text,date,text,text)` | oui | 42501 | 42501 |
| `arbzg_ausnahme_setzen_ref_bs(text,date,text,text,text)` | oui | 42501 | 42501 |
| `arbzg_ausnahmen_tage(date,date)` | oui | 42501 | 42501 |
| `arbzg_ausnahmen_tage_bs(date,date)` | oui | 42501 | 42501 |
| `arbzg_regelung_setzen(boolean)` | oui | 42501 | 42501 |
| `arbzg_streng_an()` | oui | ok | ok |
| `arbzg_tor_faellig()` | oui | ok | ok |
| `archiv_marken_kandidaten(text,text[],text)` | oui | ok | ok |
| `audit_b_woche_tag_aus_slug(text)` |  | ok | ok |
| `audit_g6_datei_kopf(text)` |  | ok | ok |
| `audit_g6_plan_schreiber_urteil(text,text,text[],text,uuid)` | oui | ok | ok |
| `audit_kette_pruefen()` | oui | 42501 | 42501 |
| `audit_med_verdeckt(jsonb)` | oui | ok | ok |
| `audit_probe_ablegen(text,text,text,jsonb)` | oui | 42501 | 42501 |
| `audit_probe_lage()` | oui | 42501 | 42501 |
| `aufrechnung_freischalten(uuid,boolean,text)` | oui | 42501 | 42501 |
| `authorize(text)` | oui | ok | ok |
| `baustelle_loeschen_vorschau(text)` |  | ok | ok |
| `baustelle_lohnmonate_gesperrt(text)` |  | ok | ok |
| `baustelle_schluessel(text,text)` |  | ok | ok |
| `baustelle_tabellen_loeschen(text,uuid,boolean)` | oui | 42501 | 42501 |
| `baustellen_loeschlauf_oeffnen(text,text,text,text)` | oui | 42501 | 42501 |
| `baustellen_loeschlauf_schliessen(uuid,integer,boolean,text[])` | oui | 42501 | 42501 |
| `bautagebuch_an()` | oui | ok | ok |
| `bautagebuch_freigeben(uuid,text,boolean)` | oui | 42501 | 42501 |
| `bautagebuch_liste(date,date)` | oui | 42501 | 42501 |
| `bautagebuch_schicht_lesen(text,integer,integer)` | oui | 42501 | 42501 |
| `bautagebuch_schreiben(uuid,text,integer,integer,jsonb)` | oui | 42501 | 42501 |
| `befaehigung_fuehrerschein_setzen(text,text,text,text,boolean,text,bigint)` | oui | 42501 | 42501 |
| `bestaetigung_erinnerungen_woche(text)` | oui | 42501 | 42501 |
| `bestaetigung_stellvertretend_nur_app_an()` | oui | ok | ok |
| `betriebsdaten_zaehlen()` | oui | ok | ok |
| `buero_kv_monat_geschlossen(text,text)` | oui | ok | ok |
| `c15_e16_schluessel(text)` |  | ok | ok |
| `c15_e22_14_zu()` | oui | ok | ok |
| `c15_tuer_zu(text)` | oui | ok | ok |
| `chantier_foto_eigen_an()` | oui | ok | ok |
| `chantier_ln_anfrage_empfaenger_an()` | oui | ok | ok |
| `chantier_ln_gf_pruefen_an()` | oui | ok | ok |
| `chantier_spiegel_fest_an()` | oui | ok | ok |
| `chantier_spiegel_lesen_wie_kv_an()` | oui | ok | ok |
| `chat_faden_bilanz(jsonb,text,boolean)` |  | ok | ok |
| `chat_faeden_nebendaten_verschieben(jsonb)` | oui | 42501 | 42501 |
| `chat_ungelesen_tabellen(uuid[])` |  | 42501 | 42501 |
| `client_fehler_uebersicht(integer)` | oui | 42501 | 42501 |
| `client_fehler_zaehlen(jsonb)` | oui | ok | ok |
| `conf2_schicht_ende(jsonb)` |  | ok | ok |
| `d5_rf2_archiv_an()` | oui | ok | ok |
| `d5_schreib_zeile_gleich(text,text,text,text)` | oui | 22023 | 22023 |
| `d5_schreib_zeile_spec(text)` |  | ok | ok |
| `d9_index_kennung(text)` |  | ok | ok |
| `d9_index_setzen(text,jsonb)` |  | 22023 | 22023 |
| `d9_null_leer(jsonb)` |  | ok | ok |
| `d9_plan_empreinten_angleichen(text,jsonb,jsonb)` | oui | ok | ok |
| `d9_plan_tabellen_fuehren()` | oui | ok | ok |
| `dateien_register_lesbar(text,text,uuid)` | oui | ok | ok |
| `db_pflichten_an()` | oui | ok | ok |
| `direkt_konversation_oeffnen(uuid)` | oui | 42501 | 42501 |
| `dispo_anzeige_vorname(text,text)` |  | ok | ok |
| `dispo_chat_angeheftet_lesen()` | oui | 42501 | 42501 |
| `dispo_chat_status_gesehen(text)` | oui | 42501 | 42501 |
| `dispo_chat_status_lesen()` | oui | 42501 | 42501 |
| `dispo_chat_status_setzen(text,text,text)` | oui | 42501 | 42501 |
| `dispo_chat_status_zurueckziehen(text)` | oui | 42501 | 42501 |
| `dispo_chat_termin_absagen(text)` | oui | 42501 | 42501 |
| `dispo_chat_termin_anlegen(text,text,text,timestamp with time zone,text)` | oui | 22023 | 22023 |
| `dispo_chat_termin_zusagen(text,boolean)` | oui | 42501 | 42501 |
| `dispo_chat_termine_lesen(text)` | oui | 22023 | 22023 |
| `dispo_chat_umfrage_abstimmen(text,integer[])` | oui | 42501 | 42501 |
| `dispo_chat_umfrage_anlegen(text,text,text,text[],boolean)` | oui | 22023 | 22023 |
| `dispo_chat_umfrage_schliessen(text)` | oui | 42501 | 42501 |
| `dispo_chat_umfragen_lesen(text)` | oui | 22023 | 22023 |
| `dispo_dm_stumm_lesen()` | oui | 42501 | 42501 |
| `dispo_dm_stumm_setzen(uuid,boolean)` | oui | 42501 | 42501 |
| `dispo_gruppe_anheften(text,boolean)` | oui | 42501 | 42501 |
| `dispo_gruppe_erledigt_setzen(text)` | oui | 42501 | 42501 |
| `dispo_gruppe_lesen(timestamp with time zone)` | oui | ok | ok |
| `dispo_gruppe_lesen_schlank(timestamp with time zone)` | oui | ok | ok |
| `dispo_gruppe_lesen_seite(timestamp with time zone,text,integer)` | oui | ok | ok |
| `dispo_gruppe_profil_setzen(text,text,text,boolean)` | oui | 42501 | 42501 |
| `dispo_gruppe_reagieren(text,text)` | oui | 42501 | 42501 |
| `dispo_gruppe_reagieren(text,text,boolean)` | oui | 42501 | 42501 |
| `dispo_gruppe_seit_lesen(timestamp with time zone)` | oui | ok | ok |
| `dispo_gruppe_senden(text,jsonb)` | oui | 42501 | 42501 |
| `dispo_gruppe_stumm_setzen(boolean)` | oui | 42501 | 42501 |
| `dispo_gruppe_vermerken(text[],boolean)` | oui | 42501 | 42501 |
| `dispo_gruppe_zurueckziehen(text)` | oui | 42501 | 42501 |
| `dispo_nachricht_anheften(text,boolean)` | oui | 42501 | 42501 |
| `dispo_nachricht_feld(text,text,text)` | oui | 42501 | 42501 |
| `dispo_nachricht_grenze_an()` | oui | ok | ok |
| `dispo_nachricht_grenze_pruefen(jsonb)` | oui | ok | ok |
| `dispo_nachricht_reagieren(text,text)` | oui | 42501 | 42501 |
| `dispo_nachricht_senden(jsonb)` | oui | 42501 | 42501 |
| `dispo_nachricht_vermerken(text[],text)` | oui | 42501 | 42501 |
| `dispo_praesenz_broadcast_darf()` | oui | ok | ok |
| `dispo_praesenz_kanal_darf()` | oui | ok | ok |
| `dispo_status_lesen()` | oui | ok | ok |
| `dispo_status_setzen(text,text,timestamp with time zone)` | oui | 42501 | 42501 |
| `dispo_team_konten()` | oui | ok | ok |
| `divergenz_aufheben(text,text,integer)` | oui | 42501 | 42501 |
| `divergenz_marke_aufheben(uuid,text,text)` | oui | 42501 | 42501 |
| `divergenz_quelle_aufheben(text,text,text)` | oui | 42501 | 42501 |
| `divergenz_setzen(text,text,text,jsonb,jsonb,text)` | oui | 42501 | 42501 |
| `dokument_ist_medizinisch(uuid)` | oui | ok | ok |
| `dokument_kette_archiv(text,text,jsonb)` | oui | ok | ok |
| `dokument_kette_lesen(text,boolean)` | oui | ok | ok |
| `dokument_kopf_aus(jsonb)` |  | ok | ok |
| `dokument_lesen(text,boolean)` | oui | ok | ok |
| `dokument_ma_setzen(text,text,bigint)` | oui | 22023 | 22023 |
| `dokument_medizinisch_oeffnen(uuid)` | oui | 42501 | 42501 |
| `dokument_offene_pflicht(jsonb)` |  | ok | ok |
| `dokument_setzen(text,text,bigint)` |  | 22023 | 22023 |
| `dokument_sperrregel()` | oui | ok | ok |
| `dokument_status_wert(date,integer[])` |  | ok | ok |
| `dokument_typ_gedeckt(uuid,uuid)` |  | ok | ok |
| `dokument_version_archivieren(text,text,bigint)` | oui | 22023 | 22023 |
| `dokument_wahl_aus(jsonb)` |  | ok | ok |
| `dokumente_archiv_grund()` |  | ok | ok |
| `dokumente_blob_nachziehen(text)` | oui | 22023 | 22023 |
| `dokumente_blob_zusammensetzen(text)` | oui | ok | ok |
| `dokumente_direkt_bereit(text)` | oui | ok | ok |
| `dokumente_entfernen(text,text[],bigint,text)` |  | 22023 | 22023 |
| `dokumente_fiches_direkt(text,text[],text[],bigint)` |  | 22023 | 22023 |
| `dokumente_fiches_folgen(text,text[],text[],text[],bigint,timestamp with time zone)` | oui | 42501 | 42501 |
| `dokumente_ketten_aus_zeilen(text[],bigint,timestamp with time zone,bigint)` | oui | ok | ok |
| `dokumente_ketten_der_ids(text[])` | oui | ok | ok |
| `dokumente_ketten_filter_vorher_an()` | oui | ok | ok |
| `dokumente_ketten_lesen(text[])` |  | ok | ok |
| `dokumente_koepfe_lesen()` |  | ok | ok |
| `dokumente_koepfe_stand_lesen()` |  | ok | ok |
| `dokumente_koepfe_stand_rechnen()` |  | ok | ok |
| `dokumente_koepfe_stand_seit(bigint)` |  | ok | ok |
| `dokumente_kopf_ausgabe(text,bigint,timestamp with time zone,bigint,bigint)` | oui | ok | ok |
| `dokumente_kopf_je_fiche(text,bigint,timestamp with time zone,bigint)` | oui | ok | ok |
| `dokumente_kopf_liste(text,bigint,timestamp with time zone,bigint,text)` | oui | ok | ok |
| `dokumente_kopf_stand_fiche(text)` |  | ok | ok |
| `dokumente_kopf_zeilen(text,bigint,timestamp with time zone,bigint)` | oui | ok | ok |
| `dokumente_ma_beteiligt_schluessel_an()` | oui | ok | ok |
| `dokumente_ma_eingeschraenkt()` | oui | ok | ok |
| `dokumente_ma_koepfe_lesen()` | oui | ok | ok |
| `dokumente_ma_koepfe_seit(text)` | oui | ok | ok |
| `dokumente_offene_pflicht_zaehlen()` |  | ok | ok |
| `dokumente_versionen_etwas(json)` |  | ok | ok |
| `dokumente_versionen_lesen(text,boolean)` | oui | ok | ok |
| `dokumente_versionen_ts(text)` |  | ok | ok |
| `dokumente_vor_ganzer_geste(text,bigint)` | oui | ok | ok |
| `dokumente_vorversionen_plan(text)` |  | ok | ok |
| `dokumente_vorversionen_plan_text(text)` |  | ok | ok |
| `dokumente_vorversionen_vorschau(text)` |  | 42501 | 42501 |
| `dokumente_wahlkoepfe_lesen()` |  | ok | ok |
| `dokumente_wahlkoepfe_seit(text)` |  | ok | ok |
| `dokumente_zeilen_alt(text,text[])` | oui | ok | ok |
| `dokumente_zeilen_setzen(text,jsonb)` |  | 22023 | 22023 |
| `dossiers_zeilen_setzen(text,jsonb)` |  | 22023 | 22023 |
| `drole_aus_rolle(rolle)` |  | ok | ok |
| `dsgvo_export(uuid)` | oui | 42501 | 42501 |
| `eigene_leser_id()` | oui | ok | ok |
| `eigene_meldungs_kanaele()` | oui | ok | ok |
| `eigene_mitarbeiter_id()` | oui | ok | ok |
| `eigener_namens_schluessel()` | oui | ok | ok |
| `erinnerung_med_verdeckt(text,uuid)` | oui | ok | ok |
| `eventlog_schreib_zeile_an()` | oui | ok | ok |
| `ext28_dokument_cas_basis(text,text[],jsonb,bigint)` | oui | ok | ok |
| `ext28_dokument_kette_wurzel(text,jsonb)` |  | ok | ok |
| `ext28_dokument_struktur(jsonb)` |  | ok | ok |
| `feld_merge_an(text)` | oui | ok | ok |
| `fg_antworten_lesen(date)` | oui | 42501 | 42501 |
| `fuehrerscheine_planung()` | oui | ok | ok |
| `fuhrpark_abzug_entscheid_status(text[])` | oui | 42501 | 42501 |
| `fuhrpark_fs_kosten()` | oui | ok | ok |
| `fuhrpark_fs_voll()` | oui | ok | ok |
| `fuhrpark_protokoll_datum_an()` | oui | ok | ok |
| `fuhrpark_schaden_melden(jsonb)` | oui | 22023 | 22023 |
| `funktion_code_normalisieren_ein()` | oui | ok | ok |
| `funktions_alte_schreibweisen()` |  | ok | ok |
| `funktions_code(text)` |  | ok | ok |
| `funktionszusatz_quelle(text)` |  | ok | ok |
| `geld_sicht_an(text)` | oui | ok | ok |
| `gespraech_termin_absagen(text)` | oui | 55000 | 55000 |
| `gespraech_termin_bestaetigen(text,integer)` | oui | 55000 | 55000 |
| `gespraech_termin_ma_anlegen(text,timestamp with time zone,timestamp with time zone,text)` | oui | 55000 | 55000 |
| `gespraech_termin_ma_anlegen_gewaehlt(text,uuid,timestamp with time zone,timestamp with time zone,text)` | oui | 55000 | 55000 |
| `gespraech_termin_ma_konten()` | oui | 55000 | 55000 |
| `gespraech_termin_verschieben(text,integer,timestamp with time zone,timestamp with time zone,text)` | oui | 55000 | 55000 |
| `gespraech_termine_lesen()` | oui | ok | ok |
| `gespraech_termine_lesen_2()` | oui | 55000 | 55000 |
| `glocke_buero()` | oui | ok | ok |
| `glocke_ist_meine(text,uuid,text[])` | oui | ok | ok |
| `glocke_ist_noetig(text,text,text,timestamp with time zone,text)` |  | ok | ok |
| `glocke_ist_stueck(text,text)` |  | ok | ok |
| `glocke_konto_noetig(text,text,timestamp with time zone)` |  | ok | ok |
| `glocke_lesestand(text,text[],boolean,text[])` | oui | 42501 | 42501 |
| `glocke_med_verdeckt(text,text)` | oui | ok | ok |
| `glocke_meine_ids()` | oui | ok | ok |
| `glocke_meldungen(text[])` | oui | ok | ok |
| `glocke_noetig_kategorie(text)` |  | ok | ok |
| `glocke_senden(jsonb)` | oui | 22023 | 22023 |
| `glocke_unveraendert_lesen(jsonb)` | oui | 22023 | 22023 |
| `glocke_zurueckziehen(text[])` | oui | 42501 | ok |
| `hat_recht(text)` | oui | ok | ok |
| `hat_zuweisung_auf_baustelle(uuid)` | oui | ok | ok |
| `interne_post_ist_absender(uuid)` | oui | ok | ok |
| `interne_post_ist_empfaenger(uuid)` | oui | ok | ok |
| `ist_eigene_fahrgemeinschaft(uuid)` | oui | ok | ok |
| `ist_eigene_fahrt(uuid)` | oui | ok | ok |
| `ist_eigene_kraftstoff_anfrage(uuid)` | oui | ok | ok |
| `ist_eigene_kraftstoff_transaktion(uuid)` | oui | ok | ok |
| `ist_eigene_zuweisung(uuid)` | oui | ok | ok |
| `ist_eigener_name(text,uuid)` | oui | ok | ok |
| `ist_im_gleichen_schicht(uuid)` | oui | ok | ok |
| `ist_kollege(uuid)` | oui | ok | ok |
| `ist_monat(text)` |  | ok | ok |
| `ist_person_zuordnen(bigint,jsonb)` | oui | 42501 | 42501 |
| `ist_sakra_auf_schicht_key(text)` | oui | ok | ok |
| `ist_sakra_funktion(text)` |  | ok | ok |
| `ist_teilnehmer(uuid)` | oui | ok | ok |
| `ist_testkonto(text)` |  | ok | ok |
| `josan_gedaechtnis_an()` | oui | ok | ok |
| `josan_gedaechtnis_lesen(text)` | oui | 42501 | 42501 |
| `josan_gedaechtnis_schreiben(text,jsonb,integer,boolean)` | oui | 42501 | 42501 |
| `josan_lernen_an()` | oui | ok | ok |
| `josan_rueckmeldung_lesen(text)` | oui | 42501 | 42501 |
| `josan_rueckmeldung_setzen(text,text,text,text)` | oui | 42501 | 42501 |
| `josan_rueckmeldung_zuruecksetzen(text,text)` | oui | 42501 | 42501 |
| `jwt_rolle()` |  | ok | ok |
| `jwt_rollen()` |  | ok | ok |
| `kollision_zaehlen(text[])` | oui | ok | ok |
| `konto_gueltig()` | oui | ok | ok |
| `konto_vor_anfrage()` | oui | ok | ok |
| `kosten_zuordnung_ablehnen(uuid,text)` | oui | 42501 | 42501 |
| `kosten_zuordnung_bestaetigen(uuid,text)` | oui | 42501 | 42501 |
| `kosten_zuordnung_manuell(text,text,text)` | oui | 42501 | 42501 |
| `kosten_zuordnung_zuruecksetzen(uuid,text)` | oui | 42501 | 42501 |
| `kraftstoff_anfrage_einreichen(jsonb,text)` | oui | 42501 | 42501 |
| `kraftstoff_anfrage_nummern_lesen(text[])` | oui | ok | ok |
| `kraftstoff_beleg_abl_eigene_ids()` | oui | ok | ok |
| `kraftstoff_beleg_abl_ist_eigen(text,text[])` |  | ok | ok |
| `kraftstoff_beleg_ablehnen_protokollieren(text,text,text)` | oui | 55000 | 55000 |
| `kraftstoff_beleg_geldfelder_fest_an()` | oui | ok | ok |
| `kraftstoff_beleg_stellvertretend_protokollieren(text,text,text,text,bigint,text,text,text,date,date,numeric,numeric,text)` | oui | 55000 | 55000 |
| `kraftstoff_beleg_stv_eigene_ids()` | oui | ok | ok |
| `kraftstoff_beleg_stv_ist_eigen(text,text[])` |  | ok | ok |
| `kraftstoff_beleg_teilannahme_protokollieren(text,text[],numeric,text,text)` | oui | 55000 | 55000 |
| `kraftstoff_geld_einsatzleitung_maske_an()` | oui | ok | ok |
| `kraftstoff_lexoffice_abgleichen()` | oui | 55000 | 55000 |
| `kraftstoff_lexoffice_bearbeiten(text,text,text,numeric)` | oui | 55000 | 55000 |
| `kraftstoff_lexoffice_doch_senden(text,text)` | oui | 55000 | 55000 |
| `kraftstoff_lexoffice_erledigt(text,text)` | oui | 55000 | 55000 |
| `kraftstoff_lexoffice_erneut_freigeben(text,text,text,numeric)` | oui | 55000 | 55000 |
| `kraftstoff_lexoffice_freigeben(text,text,text,numeric)` | oui | 55000 | 55000 |
| `kraftstoff_lexoffice_streng_auftrag(text,text)` | oui | 55000 | 55000 |
| `kraftstoff_ma_doppel_lesen_an()` | oui | ok | ok |
| `kraftstoff_ma_doppel_spec(text,jsonb)` | oui | ok | ok |
| `kraftstoff_motiv_pflicht_an()` | oui | ok | ok |
| `kv_aenderungen(text,text,text)` |  | ok | ok |
| `kv_blob_aus_an(text)` | oui | ok | ok |
| `kv_dateien_foto_urteil(text)` | oui | ok | ok |
| `kv_dateien_fremd_urteil(text)` | oui | ok | ok |
| `kv_dateien_lesbar(text)` | oui | ok | ok |
| `kv_dateien_ma_urteil(text)` | oui | ok | ok |
| `kv_dateien_schreibbar(text)` | oui | ok | ok |
| `kv_doktyp_id(text)` |  | ok | ok |
| `kv_eintraege(text,text)` |  | ok | ok |
| `kv_eintraege_setzen(text,jsonb,bigint)` |  | 22023 | 22023 |
| `kv_eintrag_cas_modus(text)` | oui | ok | ok |
| `kv_eintrag_spec(text)` |  | ok | ok |
| `kv_eintrag_text(text,text,text,text)` |  | 22023 | 22023 |
| `kv_feld_merge_drei(jsonb,text,text,jsonb)` |  | ok | ok |
| `kv_feld_merge_hinweis_buchen(text,text,text,text[],uuid)` | oui | 42501 | 42501 |
| `kv_feld_merge_hinweise_gesehen(bigint)` | oui | ok | ok |
| `kv_feld_merge_hinweise_lesen(timestamp with time zone)` | oui | ok | ok |
| `kv_feld_merge_letzter(text,text,text)` | oui | ok | ok |
| `kv_feld_merge_regel(text,text)` | oui | ok | ok |
| `kv_lesbar(text,text)` |  | ok | ok |
| `kv_madok_id(text)` |  | ok | ok |
| `kv_spiegel_an(text)` | oui | ok | ok |
| `kv_spiegel_lesbare_quellen(regclass)` | oui | ok | ok |
| `kv_tabellen_lesen(text[])` | oui | ok | ok |
| `kv_tabellen_lesen_versioniert(text[],bigint[])` |  | ok | ok |
| `kv_zeilen_basis(text,text,text)` | oui | ok | ok |
| `kv_zeilen_buchen(text,text,jsonb,bigint)` | oui | 42501 | 42501 |
| `kv_zeilen_domaene(text)` | oui | ok | ok |
| `kv_zeilen_eid(jsonb,jsonb)` |  | ok | ok |
| `kv_zeilen_fremd_version(text)` | oui | ok | ok |
| `kv_zeilen_lesen(text[])` | oui | ok | ok |
| `kv_zeilen_liste_text(text,jsonb,text,text)` |  | ok | ok |
| `kv_zeilen_setzen(text,jsonb,jsonb)` |  | 22023 | 22023 |
| `kv_zeilen_setzen_felder(text,jsonb,jsonb)` |  | 22023 | 22023 |
| `kv_zeilen_stand(text,text,text)` | oui | ok | ok |
| `kv_zeilen_waechter_buchen(text,text[],bigint)` | oui | 42501 | 42501 |
| `kv_zeilen_waechter_version(text,text)` | oui | ok | ok |
| `kv_zeilen_wert(text)` | oui | ok | ok |
| `lexoffice_schluessel_loeschen()` | oui | 55000 | 55000 |
| `lexoffice_schluessel_setzen(text)` | oui | 55000 | 55000 |
| `lexoffice_schluessel_status()` | oui | 55000 | 55000 |
| `lies_zeile_an(text)` | oui | ok | ok |
| `ln_einreichen(uuid,uuid,text)` | oui | P0001 | P0001 |
| `ln_erfassen(ln_quelle,uuid,uuid,text)` | oui | 42501 | 42501 |
| `ln_ma_digital_an()` | oui | ok | ok |
| `ln_mail_adressen_ok(text[])` |  | ok | ok |
| `ln_mail_an()` | oui | ok | ok |
| `ln_mail_eingang_erledigen(bigint,text,text)` | oui | 55000 | 55000 |
| `ln_mail_leser()` | oui | ok | ok |
| `ln_neu_zuordnen(uuid,uuid,text)` | oui | 42501 | 42501 |
| `ln_nummer_verloren(text,integer)` | oui | 55000 | 55000 |
| `ln_nummer_ziehen(text,integer)` | oui | 55000 | 55000 |
| `ln_nummer_zuordnen(text,integer,integer,text)` | oui | 55000 | 55000 |
| `ln_pruefen(uuid,boolean,uuid,text,text)` | oui | 42501 | 42501 |
| `ln_zeitraum_vorschlag(uuid,date,date,text)` | oui | 42501 | 42501 |
| `ln_zeitraum_zuordnen(uuid,date,date,text)` | oui | 42501 | 42501 |
| `ln_zuordnung_bestaetigen(uuid,text)` | oui | 42501 | 42501 |
| `ln_zuordnung_manuell(uuid,uuid,date,date,text)` | oui | 42501 | 42501 |
| `lohn_abrechnung_nur_lohn_an()` | oui | ok | ok |
| `lohn_freigabe_monat_garde_an()` | oui | ok | ok |
| `lohn_klaerung_nummer_vergeben(text,text)` | oui | ok | ok |
| `lohn_monat_geschlossen_serveur_an()` | oui | ok | ok |
| `lohn_monat_zu_antraege_an()` | oui | ok | ok |
| `lohn_monat_zu_conf2_ds_an()` | oui | ok | ok |
| `lohn_monatsabschluss_garde_an()` | oui | ok | ok |
| `lohn_sakra_zb_an()` | oui | ok | ok |
| `lohn_umbenennen_empreinte_an()` | oui | ok | ok |
| `lohn_zb_fremd_an()` | oui | ok | ok |
| `lohn_zb_ma_id_an()` | oui | ok | ok |
| `lohnkosten_je_baustelle(text,boolean)` | oui | ok | ok |
| `lohnmonat_geschlossen(text,text)` | oui | ok | ok |
| `lohnmonat_geschlossen_ab(text,text)` | oui | ok | ok |
| `lohnsaetze_zeile_setzen(jsonb,jsonb,jsonb)` |  | ok | ok |
| `lohnsatz_quelle(text,text,text)` |  | ok | ok |
| `lohnsatz_schreiben(jsonb)` | oui | 42501 | 42501 |
| `ma_chat_sprache_ablegen(text,text,text,integer,text,integer[])` | oui | 42501 | 22023 |
| `ma_chat_sprache_archivieren(text)` | oui | 42501 | 42501 |
| `ma_chat_sprache_frist()` |  | ok | ok |
| `ma_chat_sprache_lesen(text)` | oui | 42501 | 42501 |
| `ma_chat_status_lesen(text)` | oui | 42501 | 22023 |
| `ma_chat_status_meiner()` | oui | 42501 | ok |
| `ma_chat_status_setzen(text,text,timestamp with time zone)` | oui | 42501 | ok ✎ |
| `ma_chat_termin_absagen(text)` | oui | 42501 | 42501 |
| `ma_chat_termin_anlegen(text,text,text,timestamp with time zone,text)` | oui | 42501 | 22023 |
| `ma_chat_termin_zusagen(text,boolean)` | oui | 42501 | 42501 |
| `ma_chat_termine_lesen(text)` | oui | 42501 | 22023 |
| `ma_chat_umfrage_abstimmen(text,integer[])` | oui | 42501 | 22023 |
| `ma_chat_umfrage_anlegen(text,text,text,text[],boolean)` | oui | 42501 | 22023 |
| `ma_chat_umfrage_schliessen(text)` | oui | 42501 | 22023 |
| `ma_chat_umfragen_lesen(text)` | oui | 42501 | 22023 |
| `ma_fg_antwort_meine(date)` | oui | 42501 | 42501 |
| `ma_fg_antworten(text,boolean,text)` | oui | 42501 | 42501 |
| `ma_gesperrte_funktionen(uuid)` |  | ok | ok |
| `ma_status_lesen(date)` | oui | 42501 | 42501 |
| `ma_status_melden(text,text,timestamp with time zone,text)` | oui | 42501 | 42501 |
| `ma_voraussetzung_offen(uuid)` |  | ok | ok |
| `material_bs_qr_ergaenzen(jsonb)` |  | ok | ok |
| `material_miete_zeilen_an()` | oui | ok | ok |
| `material_rueckgabe_einreichen(jsonb,jsonb)` | oui | 22023 | 22023 |
| `material_uebergabe_beantworten(text,jsonb,jsonb,jsonb)` | oui | 22023 | 22023 |
| `material_verlust_nachtraeglich(jsonb,jsonb)` | oui | 22023 | 22023 |
| `med_detail_erlaubt()` | oui | ok | ok |
| `med_maske()` | oui | ok | ok |
| `med_stueck_verdeckt(text,text,text,text,boolean)` | oui | ok | ok |
| `meine_dokumente()` | oui | ok | ok |
| `meine_lohnabrechnungen()` | oui | ok | ok |
| `mitarbeiter_delete_zu()` | oui | ok | ok |
| `mitarbeiter_umbenennen(text,text,text)` | oui | 42501 | 42501 |
| `monatsabschluss_ohne_personen(jsonb)` |  | ok | ok |
| `nachrichten_teilnahme_ids()` | oui | ok | ok |
| `namens_schluessel(text)` |  | ok | ok |
| `netz_automatik_heute()` | oui | 55000 | 55000 |
| `netz_cockpit_teil()` | oui | 55000 | 55000 |
| `netz_dossier_profil_lesen(text)` | oui | 55000 | 55000 |
| `netz_echt_fortsetzen()` | oui | 55000 | 55000 |
| `netz_echt_status()` | oui | 55000 | 55000 |
| `netz_eskalation_anwenden(jsonb,text,integer,jsonb)` | oui | 55000 | 55000 |
| `netz_eskalation_lesen()` | oui | 55000 | 55000 |
| `netz_eskalation_zurueck(integer,text)` | oui | 55000 | 55000 |
| `netz_frist_mindest_anwenden(boolean)` | oui | 42501 | 42501 |
| `netz_frist_mindest_zurueck()` | oui | 42501 | 42501 |
| `netz_funktion_last_anwenden(jsonb,text,integer,jsonb)` | oui | 55000 | 55000 |
| `netz_funktion_last_lesen()` | oui | 55000 | 55000 |
| `netz_funktion_last_zurueck(integer,text)` | oui | 55000 | 55000 |
| `netz_leitstand(date)` | oui | 55000 | 55000 |
| `netz_leitung_entscheiden(text,text)` | oui | 55000 | 55000 |
| `netz_leitung_lesen()` | oui | 55000 | 55000 |
| `netz_messung(integer)` | oui | 55000 | 55000 |
| `netz_motor_einstellungen_setzen(jsonb,text,integer)` | oui | 42501 | 42501 |
| `netz_motor_entscheiden(uuid,text)` | oui | 42501 | 42501 |
| `netz_motor_lesen()` | oui | 42501 | 42501 |
| `netz_motor_stufe_setzen(text,text,text,integer,text)` | oui | 42501 | 42501 |
| `netz_paie_schritt_klassen()` | oui | 55000 | 55000 |
| `netz_pause_fragt_fortsetzen()` | oui | 55000 | 55000 |
| `netz_pause_fragt_setzen()` | oui | 55000 | 55000 |
| `netz_pause_fragt_status()` | oui | 55000 | 55000 |
| `netz_profil_empfang(text)` | oui | 55000 | 55000 |
| `netz_profil_verteilung_lesen()` | oui | 55000 | 55000 |
| `netz_profil_verteilung_uebernehmen(text)` | oui | 55000 | 55000 |
| `netz_profil_verteilung_zurueck(integer)` | oui | 55000 | 55000 |
| `netz_qe_saisie_1202()` | oui | 55000 | 55000 |
| `netz_reglage_anwenden(jsonb,text,integer,jsonb)` | oui | 55000 | 55000 |
| `netz_reglage_versionen()` | oui | 55000 | 55000 |
| `netz_reglage_zurueck(integer,text)` | oui | 55000 | 55000 |
| `netz_schritt_ende_lesen()` | oui | 55000 | 55000 |
| `netz_schritt_ende_meine()` | oui | 55000 | 55000 |
| `netz_schritt_erledigt(uuid)` | oui | 55000 | 55000 |
| `netz_schritt_steuerung_anwenden(jsonb,text,integer,jsonb)` | oui | 55000 | 55000 |
| `netz_schritt_steuerung_ende(text,integer,text,text,integer,uuid)` | oui | 55000 | 55000 |
| `netz_schritt_steuerung_lesen()` | oui | 55000 | 55000 |
| `netz_schritt_steuerung_pruefen(jsonb)` | oui | 55000 | 55000 |
| `netz_schritt_steuerung_zurueck(integer,text)` | oui | 55000 | 55000 |
| `netz_schutz_einstufen(text,text,text,integer,boolean,text)` | oui | 55000 | 55000 |
| `netz_schutz_einstufung()` | oui | 42501 | 42501 |
| `netz_schutz_liste()` | oui | 42501 | 42501 |
| `netz_signal_kanal_anwenden(jsonb,text,integer,jsonb)` | oui | 55000 | 55000 |
| `netz_signal_kanal_lesen()` | oui | 55000 | 55000 |
| `netz_signal_kanal_zurueck(integer,text)` | oui | 55000 | 55000 |
| `netz_signal_regler_anwenden(jsonb,text,integer,jsonb)` | oui | 55000 | 55000 |
| `netz_signal_regler_lage()` | oui | 55000 | 55000 |
| `netz_signal_regler_lesen()` | oui | 55000 | 55000 |
| `netz_signal_regler_material_lage()` | oui | 55000 | 55000 |
| `netz_signal_regler_waechter_tage()` | oui | ok | ok |
| `netz_signal_regler_zurueck(integer,text)` | oui | 55000 | 55000 |
| `netz_signal_schwelle_anwenden(jsonb,text,integer,jsonb)` | oui | 55000 | 55000 |
| `netz_signal_schwelle_zurueck(integer,text)` | oui | 55000 | 55000 |
| `netz_signal_schwellen_lesen()` | oui | 55000 | 55000 |
| `netz_steuerung_anwenden(jsonb,jsonb,text,integer,uuid)` | oui | 42501 | 42501 |
| `netz_steuerung_simulation_melden(jsonb,jsonb,integer,jsonb)` | oui | 42501 | 42501 |
| `netz_steuerung_versionen()` | oui | 42501 | 42501 |
| `netz_steuerung_zurueck(integer,text)` | oui | 42501 | 42501 |
| `netz_steuerung_zurueck(integer,text,uuid)` | oui | 42501 | 42501 |
| `netz_stufe3_vorschlag()` | oui | 55000 | 55000 |
| `netz_stufe3_vorschlag_uebernehmen(text,text,integer,uuid)` | oui | 55000 | 55000 |
| `netz_stufe3_vorschlag_zuruecksetzen(text,integer)` | oui | 55000 | 55000 |
| `netz_verantwortung_anwenden(jsonb,text,integer,jsonb)` | oui | 55000 | 55000 |
| `netz_verantwortung_lesen()` | oui | 55000 | 55000 |
| `netz_verantwortung_zurueck(integer,text)` | oui | 55000 | 55000 |
| `netz_verteilung_lesen()` | oui | 55000 | 55000 |
| `netz_verteilung_uebernehmen(jsonb,text,text,jsonb,boolean)` | oui | 55000 | 55000 |
| `netz_verteilung_zurueck(integer,text)` | oui | 55000 | 55000 |
| `netz_vorgang_eindeutig_bereinigen(boolean)` | oui | 42501 | 42501 |
| `netz_vorgang_eindeutig_zurueck(uuid)` | oui | 42501 | 42501 |
| `netz_zwilling_verlauf(integer)` | oui | 42501 | 42501 |
| `nicht_stoeren_lesen()` | oui | ok | ok |
| `nicht_stoeren_setzen(boolean)` | oui | 42501 | 42501 |
| `nummer_ziehen(text,text,bigint,text)` | oui | ok | ok |
| `nummern_server_an()` | oui | ok | ok |
| `papierkorb_darf_lesen(text)` | oui | ok | ok |
| `papierkorb_endgueltig_archivieren(uuid)` | oui | 42501 | 42501 |
| `papierkorb_frist()` |  | ok | ok |
| `papierkorb_leeren(uuid)` | oui | 42501 | 42501 |
| `papierkorb_wiederherstellen(uuid)` | oui | 42501 | 42501 |
| `plan_index_setzen(jsonb,jsonb)` |  | 22023 | 22023 |
| `plan_kasten_hash(jsonb)` |  | ok | ok |
| `plan_monat_zu_kv_pruefen(text,text,text)` | oui | ok | ok |
| `plan_monat_zu_server_ein()` | oui | ok | ok |
| `plan_montag(text)` |  | ok | ok |
| `plan_montag_aus_tag(text)` |  | ok | ok |
| `plan_nur_schreiben_plan_an()` | oui | ok | ok |
| `plan_schreiben_plan_ok(boolean)` | oui | ok | ok |
| `plan_slug(text)` |  | ok | ok |
| `plan_sperre_serveur_ein()` | oui | ok | ok |
| `plan_sperre_tabelle_pruefen(text,uuid,uuid,uuid,text,text,uuid,uuid[],text,text)` | oui | ok | ok |
| `plan_sperre_zeile_pruefen(jsonb,jsonb)` | oui | ok | ok |
| `plan_struktur_hash(jsonb)` |  | ok | ok |
| `plan_ueberschneidungen(date,date)` | oui | 42501 | 42501 |
| `plan_uhrzeit_teile(text)` |  | ok | ok |
| `plan_week_kopie_pruefen(text,text,bigint)` | oui | ok | ok |
| `plan_woche_lesen(text)` | oui | ok | ok |
| `plan_woche_schreiben(text,jsonb,jsonb)` | oui | 42501 | 42501 |
| `plan_woche_schreiben_zeile(text,jsonb,jsonb)` |  | 42501 | 42501 |
| `plan_wochen_lesen(text[])` | oui | ok | ok |
| `planbar_medizinisch(jsonb)` | oui | 42501 | 42501 |
| `planbar_medizinisch_berechtigt()` | oui | ok | ok |
| `planbar_medizinisch_fenster(date)` |  | ok | ok |
| `plansperre_streng_codes(uuid)` | oui | ok | ok |
| `pruefer_aktiv_umfang(uuid,timestamp with time zone)` | oui | 42501 | 42501 |
| `pruefer_lesen(text,timestamp with time zone,timestamp with time zone)` | oui | 42501 | 42501 |
| `pruefer_zugang_erteilen(uuid,text[],timestamp with time zone,text)` | oui | 42501 | 42501 |
| `pruefer_zugang_widerrufen(uuid,text)` | oui | 42501 | 42501 |
| `psa_ausgabe_anlegen(text,text,numeric,text,timestamp with time zone,text)` | oui | 42501 | 42501 |
| `psa_ausgabe_stornieren(uuid,text)` | oui | 55000 | 55000 |
| `psa_ausgabe_unterschreiben(uuid,text)` | oui | 42501 | 42501 |
| `push_abdeckung()` | oui | ok | ok |
| `push_abo_ist_handy(text)` |  | ok | ok |
| `push_erreichbarkeit()` | oui | 42501 | 42501 |
| `push_geraet_austragen(text)` | oui | ok | ok |
| `push_geraet_eintragen(text,text,text,text,boolean)` | oui | 42501 | 22023 |
| `push_kette_bereit()` | oui | ok | ok |
| `push_probe_anfordern(text,text,text)` | oui | ok | ok |
| `r33_umbenennen_karte(jsonb,text,text,text)` |  | ok | ok |
| `realtime_thema_lesbar(text)` | oui | ok | ok |
| `rechte_je_konto_an()` | oui | ok | ok |
| `rechte_je_konto_beenden(uuid,text)` | oui | 42501 | 42501 |
| `rechte_je_konto_gebbar()` |  | ok | ok |
| `rechte_je_konto_geben(uuid,text,timestamp with time zone,text)` | oui | 42501 | 42501 |
| `rechte_setzen(jsonb)` | oui | 42501 | 42501 |
| `rolle_aus_drole(text,text)` |  | ok | ok |
| `s2_geheim_maskieren(jsonb,text[])` |  | ok | ok |
| `s2_pin_text_maskieren(text)` |  | ok | ok |
| `s_paie_spiegel_rest_offen()` | oui | ok | ok |
| `sakra_kanal_empfaenger_nur_an()` | oui | ok | ok |
| `sakra_kanal_hat_empfaenger(uuid)` | oui | ok | ok |
| `sakra_schreiben_fest_an()` | oui | ok | ok |
| `schicht_ablehnen(uuid,text,text)` | oui | 42501 | 42501 |
| `schicht_bestaetigen(uuid,text)` | oui | 42501 | 42501 |
| `schicht_pendeln(uuid,text)` | oui | 42501 | 42501 |
| `schicht_zaehlt(schicht_status)` |  | ok | ok |
| `schreib_quittung(uuid)` | oui | ok | ok |
| `schreib_zeile_an(text)` | oui | ok | ok |
| `sd_bool(jsonb,text)` |  | ok | ok |
| `sd_datum(jsonb,text)` |  | ok | ok |
| `sd_liste(jsonb,text)` |  | ok | ok |
| `sd_objekt(jsonb,text)` |  | ok | ok |
| `sd_text(jsonb,text)` |  | ok | ok |
| `sd_zahl(jsonb,text)` |  | ok | ok |
| `server_heute()` | oui | ok | ok |
| `sicherung_ablegen(sicherung_art,jsonb,text,text,text,text,text,text,integer,integer,text)` | oui | 42501 | 42501 |
| `sicherung_tabellen_schreiben(uuid)` | oui | 42501 | 42501 |
| `sieht_anschlag(uuid)` | oui | ok | ok |
| `smart_auftragsbuch_server_an()` | oui | ok | ok |
| `smart_bilanz_lesen_recht_an()` | oui | ok | ok |
| `smart_dauerauftraege_lesen()` | oui | 42501 | 42501 |
| `smart_dauerauftrag_server_an()` | oui | ok | ok |
| `smart_dauerauftrag_setzen(text,text,jsonb,text)` | oui | 42501 | 42501 |
| `smart_ki_setzen(boolean)` | oui | 42501 | 42501 |
| `smart_konto_lesen(text)` | oui | 42501 | 42501 |
| `smart_konto_schreiben(text,jsonb,integer)` | oui | 42501 | 42501 |
| `smart_radar_lage_an()` | oui | ok | ok |
| `smart_relais_beantworten(text,text)` | oui | 42501 | 42501 |
| `smart_relais_lage()` | oui | 42501 | 42501 |
| `smart_relais_stellen(text,text,text)` | oui | 42501 | 42501 |
| `smart_staffelstab_lage_an()` | oui | ok | ok |
| `smart_vorbereitung_antworten(text,timestamp with time zone,boolean)` | oui | 42501 | 42501 |
| `smart_vorbereitungen_lesen()` | oui | 42501 | 42501 |
| `stammdaten_buero_zeilen_nachziehen(text[])` | oui | 42501 | 42501 |
| `stammdaten_fiche_schreiben(jsonb)` | oui | 42501 | 42501 |
| `stammdaten_fichen_lesen(text[])` | oui | 42501 | 42501 |
| `stammdaten_regel(text)` |  | ok | ok |
| `stammdaten_warnliste()` | oui | 42501 | 42501 |
| `statistik_regeln_lesen_an()` | oui | ok | ok |
| `tagesbericht_ablaeufe_lesen()` | oui | 42501 | 42501 |
| `tagesbericht_ablauf_empfaenger(text,date)` | oui | 42501 | 42501 |
| `tagesbericht_ablauf_schreiben(jsonb)` | oui | 42501 | 42501 |
| `tagesbericht_ablauf_weitergabe_eintragen(text,integer)` | oui | 42501 | 42501 |
| `tagesbericht_anhaenge_lesen(uuid,date,date)` | oui | 42501 | 42501 |
| `tagesbericht_anhang_ablegbar(text)` | oui | ok | ok |
| `tagesbericht_anhang_anmelden(date,text,text,bigint)` | oui | 42501 | 42501 |
| `tagesbericht_anhang_archivieren(uuid)` | oui | 42501 | 42501 |
| `tagesbericht_anhang_bestaetigen(uuid)` | oui | 42501 | 42501 |
| `tagesbericht_anhang_lesbar(text)` | oui | ok | ok |
| `tagesbericht_auftraege_lesen(date)` | oui | 42501 | 42501 |
| `tagesbericht_auftrag_abteilung_setzen(text,text)` | oui | 42501 | 42501 |
| `tagesbericht_auftrag_anlegen(text,text,timestamp with time zone)` | oui | 42501 | 42501 |
| `tagesbericht_auftrag_auskunft()` | oui | 42501 | 42501 |
| `tagesbericht_auftrag_uebernehmen(text)` | oui | 42501 | 42501 |
| `tagesbericht_auskunft(integer)` | oui | 42501 | 42501 |
| `tagesbericht_dialog_lesen(uuid,date,date)` | oui | 42501 | 42501 |
| `tagesbericht_draehte_lesen()` | oui | 42501 | 42501 |
| `tagesbericht_draht_entscheiden(text,text,integer,integer)` | oui | 42501 | 42501 |
| `tagesbericht_erinnern(uuid,date[])` | oui | 42501 | 42501 |
| `tagesbericht_erinnerung_kanal(uuid,text)` | oui | 42501 | 42501 |
| `tagesbericht_faden_gelesen(uuid,date)` | oui | 42501 | 42501 |
| `tagesbericht_fenster_schreiben(jsonb,integer)` | oui | 42501 | 42501 |
| `tagesbericht_frist_erledigen(uuid,date,boolean)` | oui | 42501 | 42501 |
| `tagesbericht_frist_regeln()` | oui | 42501 | 42501 |
| `tagesbericht_frist_schreiben(jsonb,integer)` | oui | 42501 | 42501 |
| `tagesbericht_fristen_lesen()` | oui | 42501 | 42501 |
| `tagesbericht_fristen_woche(date)` | oui | 42501 | 42501 |
| `tagesbericht_gf_punkt_erledigen(uuid,boolean)` | oui | 42501 | 42501 |
| `tagesbericht_gf_punkt_setzen(date,uuid,boolean,text,text)` | oui | 42501 | 42501 |
| `tagesbericht_gf_punkt_zurueckziehen(uuid)` | oui | 42501 | 42501 |
| `tagesbericht_gf_punkte_offen()` | oui | 42501 | 42501 |
| `tagesbericht_herkunft_lesen(date)` | oui | 42501 | 42501 |
| `tagesbericht_herkunft_setzen(date,uuid,text,text)` | oui | 42501 | 42501 |
| `tagesbericht_hindernis_auszuege(text,text,date,date)` | oui | 42501 | 42501 |
| `tagesbericht_hinweis_angaben_lesen()` | oui | 42501 | 42501 |
| `tagesbericht_hinweis_angaben_schreiben(jsonb,integer)` | oui | 42501 | 42501 |
| `tagesbericht_hinweis_bestaetigen(integer)` | oui | 42501 | 42501 |
| `tagesbericht_hinweis_bestaetigen(integer,integer)` | oui | 42501 | 42501 |
| `tagesbericht_hinweis_lesen()` | oui | 42501 | 42501 |
| `tagesbericht_import(uuid,jsonb)` | oui | 42501 | 42501 |
| `tagesbericht_kann_nicht(text,date,boolean)` | oui | 42501 | 42501 |
| `tagesbericht_konten_namen()` | oui | 42501 | 42501 |
| `tagesbericht_lernen_ablehnen(text,text,text)` | oui | 42501 | 42501 |
| `tagesbericht_lernen_annehmen(text,text,text,date)` | oui | 42501 | 42501 |
| `tagesbericht_lernen_lesen()` | oui | 42501 | 42501 |
| `tagesbericht_lesen(uuid,date,date)` | oui | 42501 | 42501 |
| `tagesbericht_mein_zwilling_lesen()` | oui | 42501 | 42501 |
| `tagesbericht_messpunkt_schreiben(uuid,date,integer,text)` | oui | 42501 | 42501 |
| `tagesbericht_netz_stand()` | oui | 42501 | 42501 |
| `tagesbericht_netz_vorschlaege_lesen()` | oui | 42501 | 42501 |
| `tagesbericht_netz_vorschlag_entscheiden(uuid,text)` | oui | 42501 | 42501 |
| `tagesbericht_rueckgabe_lesen()` | oui | 42501 | 42501 |
| `tagesbericht_rueckgabe_schreiben(jsonb,integer)` | oui | 42501 | 42501 |
| `tagesbericht_rueckmeldung_korrigieren(uuid,text)` | oui | 42501 | 42501 |
| `tagesbericht_rueckmeldung_schreiben(uuid,date,uuid,text,text,text,text,boolean)` | oui | 42501 | 42501 |
| `tagesbericht_rueckmeldung_zuruecknehmen(uuid)` | oui | 42501 | 42501 |
| `tagesbericht_stamm_lesen()` | oui | 42501 | 42501 |
| `tagesbericht_stamm_schreiben(jsonb)` | oui | 42501 | 42501 |
| `tagesbericht_stand(date,date)` | oui | 42501 | 42501 |
| `tagesbericht_stufen_schwaerzen(text,uuid,text,integer)` | oui | 42501 | 42501 |
| `tagesbericht_tag_schreiben(date,jsonb,integer)` | oui | 42501 | 42501 |
| `tagesbericht_team(date,date)` | oui | 42501 | 42501 |
| `tagesbericht_text_schwaerzen(uuid,date,uuid,text,integer)` | oui | 42501 | 42501 |
| `tagesbericht_uebergabe_lesen()` | oui | 42501 | 42501 |
| `tagesbericht_uebergabe_quittieren(uuid)` | oui | 42501 | 42501 |
| `tagesbericht_uebergabe_quittungen_lesen()` | oui | 42501 | 42501 |
| `tagesbericht_uebergabe_schreiben(jsonb,integer)` | oui | 42501 | 42501 |
| `tagesbericht_vertretung_lesen(date,date)` | oui | 42501 | 42501 |
| `tagesbericht_vertretungsplan(date,date)` | oui | 42501 | 42501 |
| `tagesbericht_vorrat_lesen()` | oui | 42501 | 42501 |
| `tagesbericht_vorrat_ruhe()` | oui | 42501 | 42501 |
| `tagesbericht_vorschlag_abwahl(boolean)` | oui | 42501 | 42501 |
| `tagesbericht_vorschlag_lesen(date)` | oui | 42501 | 42501 |
| `tagesbericht_weitergabe_anbieten(uuid,date,uuid,text,text)` | oui | 42501 | 42501 |
| `tagesbericht_weitergabe_entscheiden(uuid,boolean)` | oui | 42501 | 42501 |
| `tagesbericht_weitergabe_zurueckziehen(uuid)` | oui | 42501 | 42501 |
| `tagesbericht_zielbezug_schreiben(date,jsonb)` | oui | 42501 | 42501 |
| `tagesbericht_ziele_jauge(date,date)` | oui | 42501 | 42501 |
| `tagesbericht_ziele_lesen(date,date)` | oui | 42501 | 42501 |
| `tagesbericht_ziele_schreiben(jsonb)` | oui | 42501 | 42501 |
| `tagesbericht_zielgespraech_lesen(uuid)` | oui | 42501 | 42501 |
| `tagesbericht_zielgespraech_schreiben(jsonb)` | oui | 42501 | 42501 |
| `tagesbericht_zielgespraeche_uebersicht()` | oui | 42501 | 42501 |
| `tankbeleg_baustelle_zuordnen(uuid,uuid,text,text)` | oui | 42501 | 42501 |
| `tankbeleg_doppel_gelesen(jsonb,text)` |  | ok | ok |
| `tankbeleg_doppel_zahl(jsonb)` |  | ok | ok |
| `tankbeleg_einreichen(uuid,uuid,numeric,numeric,text)` | oui | P0001 | P0001 |
| `tankbeleg_pruefen(uuid,numeric,boolean,text)` | oui | 42501 | 42501 |
| `team_abwesenheit_erfassen(text,text,text,date,date,text)` | oui | 42501 | 42501 |
| `team_abwesenheit_erfassen(text,uuid,text,date,date,text)` | oui | 42501 | 42501 |
| `team_alle_entfernen(text,text)` | oui | 42501 | 42501 |
| `team_alle_erledigt_setzen(text)` | oui | 42501 | 22023 |
| `team_alle_geburtstage_heute()` | oui | ok | ok |
| `team_alle_gelesen_setzen(text[])` | oui | 42501 | ok |
| `team_alle_lesen(timestamp with time zone)` | oui | ok | ok |
| `team_alle_lesen_seite(timestamp with time zone,text,integer)` | oui | ok | ok |
| `team_alle_senden(text,jsonb)` | oui | 42501 | 22023 |
| `team_alle_senden(text,text)` | oui | 42501 | 22023 |
| `team_alle_zitat_senden(text,jsonb,text)` | oui | 42501 | 22023 |
| `team_alle_zitate(timestamp with time zone)` | oui | ok | ok |
| `team_alle_zurueckziehen(text)` | oui | 42501 | ok |
| `team_anforderung_antworten(text,jsonb)` | oui | 42501 | 42501 |
| `team_anforderung_erinnern(text[])` | oui | 42501 | 42501 |
| `team_anforderung_fluss(text)` |  | ok | ok |
| `team_anforderung_stellen(text,text,timestamp with time zone,text[],jsonb)` | oui | 42501 | 42501 |
| `team_anforderung_titel(text)` |  | ok | ok |
| `team_anforderung_zurueckziehen(text)` | oui | 42501 | 42501 |
| `team_anforderungen_lesen(boolean)` | oui | ok | ok |
| `team_anforderungen_lesen_seite(boolean,timestamp with time zone,text,integer)` | oui | ok | ok |
| `team_anhaenge_lesen(text,timestamp with time zone)` | oui | 22023 | 22023 |
| `team_anhang_lesen(text,text)` | oui | 22023 | 22023 |
| `team_anhang_senden(text,text,jsonb,jsonb)` | oui | 22023 | 22023 |
| `team_anzeige_name(text,text)` |  | ok | ok |
| `team_bearbeiten_frist(timestamp with time zone)` |  | ok | ok |
| `team_bearbeitet_lesen(text,uuid)` | oui | 22023 | 22023 |
| `team_bilder_lesen(uuid[],boolean,boolean)` | oui | ok | ok |
| `team_buendel_lesen(jsonb)` |  | 22023 | 22023 |
| `team_chat_archiv_lesen()` | oui | ok | ok |
| `team_chat_archiv_setzen(text,boolean)` | oui | 42501 | 42501 |
| `team_chat_merker_lesen()` | oui | ok | ok |
| `team_chat_merker_setzen(text,text,boolean)` | oui | 42501 | 42501 |
| `team_chat_zeile_gueltig(text)` |  | ok | ok |
| `team_checkin_korrigieren(text,text,text,text,timestamp with time zone,text)` | oui | 42501 | 42501 |
| `team_checkin_korrigieren(text,uuid,text,text,timestamp with time zone,text)` | oui | 42501 | 42501 |
| `team_checkin_protokoll(text,date)` | oui | 42501 | ok |
| `team_checkin_protokoll(uuid,date)` | oui | 42501 | ok |
| `team_checkin_pruefung_entscheiden(text,text,text)` | oui | 42501 | 42501 |
| `team_checkin_pruefung_offen(boolean)` | oui | 42501 | 42501 |
| `team_eingaenge_lesen(timestamp with time zone)` | oui | ok | ok |
| `team_eingang_melden(text,text,text)` | oui | 42501 | 22023 |
| `team_einreichen_abteilung(text)` | oui | ok | ok |
| `team_faden_runde(text)` | oui | 22023 | 22023 |
| `team_faelligkeit(timestamp with time zone,timestamp with time zone)` |  | ok | ok |
| `team_fahrzeuge_lesen()` | oui | ok | ok |
| `team_frist_text(timestamp with time zone)` |  | ok | ok |
| `team_fuer_dich_lesen()` | oui | ok | ok |
| `team_gruppe_anlegen(text,text,uuid[])` | oui | 42501 | 42501 |
| `team_gruppe_anlegen_einmal(text,text,uuid[],uuid)` | oui | 42501 | 42501 |
| `team_gruppe_bestaetigen(text)` | oui | 42501 | 42501 |
| `team_gruppe_bild_setzen(uuid,text)` | oui | 42501 | 42501 |
| `team_gruppe_dringend_senden(uuid,text,text)` | oui | 42501 | 42501 |
| `team_gruppe_gelesen_setzen(uuid)` | oui | 42501 | 42501 |
| `team_gruppe_kandidaten(uuid)` | oui | 42501 | 42501 |
| `team_gruppe_lesen(uuid)` | oui | 42501 | 42501 |
| `team_gruppe_lesen_seite(uuid,timestamp with time zone,text,integer)` | oui | 42501 | 42501 |
| `team_gruppe_mitglieder_setzen(uuid,uuid[],uuid[],uuid[])` | oui | 42501 | 42501 |
| `team_gruppe_nachricht_info(text)` | oui | 42501 | 42501 |
| `team_gruppe_schlank_lesen(uuid)` | oui | 42501 | 42501 |
| `team_gruppe_senden(uuid,text,text,boolean)` | oui | 42501 | 42501 |
| `team_gruppe_umbenennen(uuid,text)` | oui | 42501 | 42501 |
| `team_gruppe_verlassen(uuid)` | oui | 42501 | 42501 |
| `team_gruppe_zitat_senden(uuid,text,text,text,boolean)` | oui | 42501 | 42501 |
| `team_gruppe_zitate(uuid)` | oui | 42501 | 42501 |
| `team_gruppe_zurueckziehen(text)` | oui | 42501 | 42501 |
| `team_gruppen_meine()` | oui | 42501 | ok |
| `team_gruppen_meine_nachweise()` | oui | 42501 | ok |
| `team_gruppen_meine_schlank()` | oui | 42501 | ok |
| `team_kollege(uuid)` | oui | ok | ok |
| `team_markierte_lesen()` | oui | 42501 | ok |
| `team_nachricht_bearbeiten(text,text,text)` | oui | 22023 | 22023 |
| `team_nachricht_entmarkieren(text,text)` | oui | 42501 | ok |
| `team_nachricht_markieren(text,text)` | oui | 42501 | 22023 |
| `team_name_setzen(uuid,text)` | oui | 42501 | 42501 |
| `team_namen_lesen(text,uuid)` | oui | 22023 | 22023 |
| `team_reaktion_setzen(text,text,text)` | oui | 42501 | 22023 |
| `team_reaktionen_lesen(text)` | oui | 42501 | 22023 |
| `team_schulung_archivieren(text)` | oui | 42501 | 42501 |
| `team_schulung_zuweisen(text,text,text,date,text)` | oui | 42501 | 42501 |
| `team_schulung_zuweisen(text,uuid,text,date,text)` | oui | 42501 | 42501 |
| `team_schulungen_lesen(text)` | oui | 42501 | ok |
| `team_schulungen_lesen(uuid)` | oui | 42501 | ok |
| `team_schulungen_verwaltung_lesen(date,boolean)` | oui | 42501 | 42501 |
| `team_voller_name(text,text,text,text,jsonb)` |  | ok | ok |
| `team_zitat_text(text)` |  | ok | ok |
| `umzug_d6_tag_ende(text)` |  | ok | ok |
| `umzug_d6_zeile(text,text,text)` | oui | 22023 | 22023 |
| `umzug_d6_ziel(text)` |  | ok | ok |
| `unterkunft_monat_garde_an()` | oui | ok | ok |
| `urlaub_hausfeiertage_lesen()` | oui | 42501 | 42501 |
| `verbandbuch_bearbeiten(uuid,text,date)` | oui | 42501 | 42501 |
| `verbandbuch_lesen()` | oui | 42501 | 42501 |
| `verlauf_anhaengen(jsonb)` | oui | 22023 | 22023 |
| `verlauf_antraege_an()` | oui | ok | ok |
| `verlauf_antraege_bedingung(text)` |  | ok | ok |
| `verlauf_antraege_sicht()` | oui | ok | ok |
| `verlauf_archiv_tage_lesen(text,text,text[])` | oui | ok | ok |
| `verlauf_austritt_satz_maske_an()` | oui | ok | ok |
| `verlauf_austritt_satz_zeile(text,jsonb)` |  | ok | ok |
| `verlauf_direkt_verdeckt(text,jsonb)` | oui | ok | ok |
| `verlauf_gezielt(text[],text[],timestamp with time zone,timestamp with time zone,integer)` |  | ok | ok |
| `verlauf_korrektur_med_verdeckt(text,jsonb)` | oui | ok | ok |
| `verlauf_korrigierte_aktion(text,jsonb)` |  | ok | ok |
| `verlauf_lesbare_domaenen()` | oui | ok | ok |
| `verlauf_lohn_bedingung(text)` |  | ok | ok |
| `verlauf_lohn_frei()` | oui | ok | ok |
| `verlauf_lohn_maske_an()` | oui | ok | ok |
| `verlauf_lohn_zeile(text,text,text,text)` |  | ok | ok |
| `verlauf_lohnsatz_maske_an()` | oui | ok | ok |
| `verlauf_lohnsatz_zeile(text,jsonb)` |  | ok | ok |
| `verlauf_med_verdeckt(text,text,jsonb)` |  | ok | ok |
| `verlauf_med_verdeckt(text,text,jsonb,text)` |  | ok | ok |
| `verlauf_med_verdeckt_pruefen(text,jsonb)` | oui | ok | ok |
| `verlauf_nutzung(text,timestamp with time zone,text[])` | oui | ok | ok |
| `verlauf_richtigstellungen(text,integer,text[])` | oui | ok | ok |
| `verlauf_seite(text,timestamp with time zone,timestamp with time zone,text,timestamp with time zone,bigint,integer)` | oui | ok | ok |
| `verlauf_seite_brut(text,timestamp with time zone,timestamp with time zone,text,timestamp with time zone,bigint,integer)` | oui | ok | ok |
| `verlauf_stundensatz_aktion(text)` |  | ok | ok |
| `verlauf_zu_refs(text[],integer)` | oui | ok | ok |
| `vertrag_kontingent_freigabe_setzen(text,text,text,integer,integer,text)` | oui | ok | ok |
| `vertrag_kontingent_freigabe_zuruecknehmen(text,text,text)` | oui | ok | ok |
| `vertrag_kontingent_freigaben_lesen(text[])` | oui | ok | ok |
| `vertrag_kontingent_regelung_setzen(text,text)` | oui | ok | ok |
| `verwaiste_verweise()` | oui | 42501 | 42501 |
| `waechter_glocke_recht(text)` |  | ok | ok |
| `waechter_uhr_stand()` | oui | ok | ok |
| `werksreset_tabellen(text,text,boolean)` | oui | 42501 | 42501 |
| `whatsapp_rueckmeldung_erfassen(uuid,whatsapp_antwort,timestamp with time zone,text,text)` | oui | 42501 | 42501 |
| `whatsapp_rueckmeldung_validieren(uuid,boolean,text)` | oui | 42501 | 42501 |
| `wiederherstellung_pruefen(uuid)` | oui | 42501 | 42501 |
| `wiederherstellung_tabellen(uuid,boolean)` | oui | 42501 | 42501 |
| `woche_bestaetigen(integer,integer,text)` | oui | 42501 | 42501 |
| `zeitbefund_abrechnung_eintraege(jsonb)` |  | ok | ok |
| `zwilling_ablauf_kontrolle()` | oui | 42501 | 42501 |
| `zwilling_autonomie_lesen()` | oui | 42501 | 42501 |
| `zwilling_autonomie_setzen(text,integer,text)` | oui | 42501 | 42501 |
| `zwilling_darf_schliessen(text,integer)` | oui | 42501 | 42501 |
| `zwilling_ereignis_melden(text,text,text,text,date)` | oui | 42501 | 42501 |
| `zwilling_fakt_schliessen(text)` | oui | 42501 | 42501 |
| `zwilling_fakten_lesen()` | oui | 42501 | 42501 |
| `zwilling_fakten_melden(text,text[],jsonb)` | oui | 42501 | 42501 |
| `zwilling_frist_setzen(text,text,text,text,numeric,text,text)` | oui | 42501 | 42501 |
| `zwilling_katalog_lesen()` | oui | 42501 | 42501 |
| `zwilling_katalog_setzen(text,text[],text)` | oui | 42501 | 42501 |
| `zwilling_katalog_stand()` | oui | 42501 | 42501 |
| `zwilling_meine_ablaeufe()` | oui | 42501 | 42501 |
| `zwilling_regler_lesen()` | oui | 42501 | 42501 |
| `zwilling_regler_soll_setzen(text,numeric,text)` | oui | 42501 | 42501 |
| `zwilling_regler_ziel(text)` | oui | 42501 | 42501 |
| `zwilling_soll_lesen()` | oui | 42501 | 42501 |
| `zwilling_soll_setzen(text,text,numeric,text,jsonb)` | oui | 42501 | 42501 |
| `zwilling_szenario_annehmen(uuid)` | oui | 42501 | 42501 |
| `zwilling_szenario_speichern(text,text,text,jsonb)` | oui | 42501 | 42501 |
| `zwilling_szenario_verwerfen(uuid)` | oui | 42501 | 42501 |
| `zwilling_szenario_vorschau(text,jsonb)` | oui | 42501 | 42501 |
| `zwilling_verteilung(text)` | oui | 42501 | 42501 |
| `zwilling_vertretung_setzen(text,text)` | oui | 42501 | 42501 |
