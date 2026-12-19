# AUDIT-CLÉS — fiches, ETAT-CIBLE, Rückweg, banc AUS (C, 19.12.2026)

> Généré par `node docs/plan-1217/outils/audit-cles.mjs` (lecture seule ; `--check` vérifie que ce fichier est à jour). Ne pas modifier à la main.

## Méthode

- **Clés** : celles des fiches `docs/schalter/*.md` (titre H1 : clé en `code`, `read_from["…"]` ou en tête du titre) ∪ celles que le CODE lit, méthode du manifeste (`scripts/messung-schalter-manifest.mjs`) : `read_from/value ->> '<clé>'` dans les migrations, `schalterAn…("<clé>")` et `…SCHALTER… = "<clé>"` dans `src` hors tests.
- **Fiche** : la fiche dont le titre nomme la clé, sinon `docs/schalter/<clé : . _ → ->.md`, sinon une fiche qui cite la clé en entier.
- **ETAT-CIBLE** : exigé pour les seules clés SERVEUR (lues par une migration) ; entrée de `docs/schalter/ETAT-CIBLE.json`, fiche citée existante, valeurs prod/staging ∈ {null, false, valeur_ein}. Le fichier se dit lui-même « NON TENU » pour prod/staging : ces valeurs ne sont pas l'état réel (COORD le lit en prod).
- **Rückweg** : la fiche nomme le chemin d'arrêt (AUS, Rückweg, retour, inverse, rollback) — même règle que le manifeste.
- **Banc AUS** : au moins un banc (`*.test.*` sous src, tests, scripts) qui NOMME la clé et parle de AUS / « à l'octet » / identique / unverändert. Heuristique : un banc trouvé n'est pas relu ici assertion par assertion.
- **Clé morte** : nommée par une fiche, lue nulle part (ni `src` hors tests, ni migrations).
- **Paie** : aucun fichier de paie ouvert (filtre par chemin avant lecture). 105 fiche(s) au nom de paie non lue(s) ; une clé lue SEULEMENT dans un fichier de paie peut sortir « morte » — à confirmer par qui a le droit de lire.
- **Paie (non audité)** : clé au nom de paie (`lohn…`) ou dont la fiche porte un nom de paie : la fiche est cherchée par son NOM seulement (jamais ouverte) ; ni Rückweg, ni banc, ni lecture vérifiés — à auditer par qui a le droit de lire la paie. Ce ne sont pas des défauts.
- Classe principale = première qui s'applique dans l'ordre : paie (non audité) → paie (non audité, fiche introuvable par le nom) → clé morte → fiche manquante → sans ETAT-CIBLE → ETAT-CIBLE incohérent (fiche absente) → ETAT-CIBLE incohérent (valeur) → sans Rückweg → sans banc AUS → OK. Les autres défauts d'une clé sont listés à côté.

## Compte

1443 clés (1181 lues par le code, dont 386 serveur ; 1273 nommées par une fiche). 1335 fiches lues, 65 sans clé identifiable dans le titre.

| Classe principale | Clés | Défaut présent (toutes classes) |
|---|---:|---:|
| OK | 1244 | — |
| paie (non audité) | 34 | 34 |
| paie (non audité, fiche introuvable par le nom) | 3 | 3 |
| clé morte | 11 | 11 |
| fiche manquante | 75 | 75 |
| sans ETAT-CIBLE | 2 | 3 |
| ETAT-CIBLE incohérent (fiche absente) | 0 | 0 |
| ETAT-CIBLE incohérent (valeur) | 0 | 0 |
| sans Rückweg | 2 | 2 |
| sans banc AUS | 72 | 108 |

## Défauts et clés de paie, par classe principale

### paie (non audité) (34)

| Clé | Fiche | Serveur | Autres défauts |
|---|---|---|---|
| `lohn.abschluss_journal_nur_anfuegen` | `lohn-abschluss-journal-nur-anfuegen.md` | oui | — |
| `lohn.abzug_folgemonat` | `lohn-abzug-folgemonat.md` | oui | — |
| `lohn.abzug_vorschuss_monat` | `lohn-abzug-vorschuss-monat.md` | oui | — |
| `lohn.monat_geschlossen_serveur` | `lohn-monat-geschlossen-serveur.md` | oui | — |
| `lohn.monat_schluessel_zuerst` | `lohn-monat-schluessel-zuerst.md` | oui | — |
| `lohn.monatsabschluss_garde` | `lohn-monatsabschluss-garde.md` | oui | — |
| `lohn:abrechnung_nur_lohn` | `lohn-abrechnung-nur-lohn.md` | oui | — |
| `lohn:austritt_urlaubsabgeltung_1130` | `lohn-austritt-urlaubsabgeltung-1130.md` | non | — |
| `lohn:buero_ueberlappung_server` | `lohn-buero-ueberlappung-server.md` | oui | — |
| `lohn:feiertag_arbeitsort` | `lohn-feiertag-arbeitsort.md` | non | — |
| `lohn:feiertag_stundengenau` | `lohn-feiertag-stundengenau.md` | non | — |
| `lohn:freigabe_monat_garde` | `lohn-freigabe-monat-garde.md` | oui | — |
| `lohn:fz_beginn_plantag_1117` | `lohn-fz-beginn-plantag-1117.md` | non | — |
| `lohn:fz_ganze_schicht_okt_1117` | `lohn-fz-ganze-schicht-okt-1117.md` | non | — |
| `lohn:ist_durchfuehrung_schreiben_1118` | `lohn-ist-durchfuehrung-schreiben-1118.md` | non | — |
| `lohn:ist_schritte_schreiben_1117` | `lohn-ist-schritte-schreiben-1117.md` | non | — |
| `lohn:monat_zu_antraege_1118` | `lohn-monat-zu-antraege-1118.md` | oui | — |
| `lohn:monat_zu_conf2_durchfuehrung_1118` | `lohn-monat-zu-conf2-durchfuehrung-1118.md` | oui | — |
| `lohn:nz_ohne_pause_1117` | `lohn-nz-ohne-pause-1117.md` | non | — |
| `lohn:ohne_pause_schicht` | `lohn-ohne-pause-schicht.md` | non | — |
| `lohn:sakra_abrechnung_knapp_1118` | `lohn-sakra-abrechnung-knapp-1118.md` | non | — |
| `lohn:sakra_zeitbefunde_server_1118` | `lohn-sakra-zeitbefunde-server-1118.md` | oui | — |
| `lohn:sperre_failclosed` | `lohn-sperre-failclosed.md` | non | — |
| `lohn:teamleiter_lesen` | `lohn-teamleiter-lesen.md` | oui | — |
| `lohn:toggleab_garde_1119` | `lohn-toggleab-garde-1119.md` | non | — |
| `lohn:urlaub_feiertage_einstellungen_1128` | `lohn-urlaub-feiertage-einstellungen-1128.md` | oui | — |
| `lohn:urlaub_kuerzung_entscheidung` | `lohn-urlaub-kuerzung-entscheidung.md` | oui | — |
| `lohn:urlaub_mois_clos_fige_1128` | `lohn-urlaub-mois-clos-fige-1128.md` | non | — |
| `lohn:urlaub_ohne_vertrag_unbezahlt` | `lohn-urlaub-ohne-vertrag-unbezahlt.md` | non | — |
| `lohn:urlaub_regel` | `lohn-urlaub-regel.md` | non | — |
| `lohn:urlaub_regel_tage` | `lohn-urlaub-regel-tage.md` | non | — |
| `lohn:zb_fremd_schreiben_1118` | `lohn-zb-fremd-schreiben-1118.md` | oui | — |
| `lohn:zb_ma_id_1118` | `lohn-zb-ma-id-1118.md` | oui | — |
| `lohn:zb_team_nur_sakra_1119` | `lohn-zb-team-nur-sakra-1119.md` | oui | — |

### paie (non audité, fiche introuvable par le nom) (3)

| Clé | Fiche | Serveur | Autres défauts |
|---|---|---|---|
| `kvs:lohnsaetze` | — | oui | — |
| `lohn:austritt_glocke_1130` | — | non | — |
| `lohn:umbenennen_empreinte_1128` | — | oui | — |

### clé morte (11)

| Clé | Fiche | Serveur | Autres défauts |
|---|---|---|---|
| `admin.passwort_nur_rechte` | `admin-passwort-nur-rechte.md` | non | — |
| `bestaetigung.homonyme_getrennt` | `bestaetigung-homonyme-getrennt.md` | non | sans banc AUS |
| `buero:datev_vermerk_monat` | `buero-datev-vermerk-monat.md` | non | — |
| `buero:monat_uebernehmen_sammel` | `buero-monat-uebernehmen-sammel.md` | non | — |
| `ics:alt_uid_bereinigung_1122` | `ics-alt-uid-bereinigung-1122.md` | non | — |
| `notify.ohne_recht_nur_eigene` | `notify-ohne-recht-nur-eigene.md` | non | — |
| `notify:id_stabil` | `notify-id-stabil.md` | non | — |
| `perf:huelle_leitstand_1123` | `perf-huelle-leitstand-1123.md` | non | — |
| `plan.woche_archivieren` | `plan-woche-archivieren.md` | non | sans banc AUS |
| `statistik.quartal_sprung` | `statistik-quartal-sprung.md` | non | sans banc AUS |
| `verwaltung:loehne_nicht_purgen` | `verwaltung-loehne-nicht-purgen.md` | non | — |

### fiche manquante (75)

| Clé | Fiche | Serveur | Autres défauts |
|---|---|---|---|
| `audit:mappe_pdf` | — | non | — |
| `autopilot:terrain_1214` | — | oui | — |
| `backfill:nur_leere` | — | oui | — |
| `bestaetigung:erinnerung_ep_server` | — | oui | sans banc AUS |
| `bestaetigung:erinnerung_server` | — | oui | sans banc AUS |
| `c15:e23` | — | non | — |
| `datei:eigene_mit_rolle` | — | oui | — |
| `dokumente:blob` | — | oui | — |
| `dokumente:fristen_server` | — | oui | sans banc AUS |
| `dokumente:ma_direkt` | — | oui | — |
| `fehler:klartext_breit` | — | non | — |
| `fehler:leere_liste_erneut_laden` | — | non | — |
| `kraftstoff:beleg_nur_eigene` | — | non | — |
| `kraftstoff:beleg_teilannahme_1128` | — | non | — |
| `kv.spiegel_fehler_alarm` | — | oui | — |
| `ln:unterschrift_server` | — | oui | sans banc AUS |
| `ma:wa_ohne_verbergen` | — | oui | — |
| `material:baustellen_qr` | — | non | — |
| `netz:eskalation_katalog_1213` | — | oui | sans ETAT-CIBLE |
| `notation:dispo_ohne_stellungnahme` | — | oui | — |
| `notation:vorschlag_null_weglassen` | — | oui | — |
| `planspiel:audit_1218` | — | non | — |
| `planspiel:innen_antraege_1218` | — | non | sans banc AUS |
| `planspiel:innen_baustelle_1218` | — | non | — |
| `planspiel:innen_berichte_1218` | — | non | sans banc AUS |
| `planspiel:innen_fahrgemeinschaft_1218` | — | non | sans banc AUS |
| `planspiel:innen_finanzen_1218` | — | non | — |
| `planspiel:innen_fuhrpark_1218` | — | non | — |
| `planspiel:innen_kommunikation_1218` | — | non | sans banc AUS |
| `planspiel:innen_kraftstoff_1218` | — | non | — |
| `planspiel:innen_material_1218` | — | non | — |
| `planspiel:innen_mitarbeiter_1218` | — | non | — |
| `planspiel:innen_profile_1218` | — | non | sans banc AUS |
| `planspiel:innen_projekte_1218` | — | non | sans banc AUS |
| `planspiel:innen_qm_1218` | — | non | sans banc AUS |
| `planspiel:innen_unterkunft_1218` | — | non | sans banc AUS |
| `planspiel:innen_verwaltung_1218` | — | non | sans banc AUS |
| `planspiel:innen_wochenplan_1218` | — | non | sans banc AUS |
| `planspiel:innen_zwilling_1218` | — | non | — |
| `planspiel:ohne_maquette_1218` | — | non | — |
| `planung:archivierte_woche_gesperrt` | — | oui | sans banc AUS |
| `planung:nur_schreiben_plan` | — | oui | — |
| `planung:woche_archivieren` | — | oui | — |
| `projekte:ist_korrektur_perioden` | — | non | — |
| `projekte:nachtrag_storno` | — | non | — |
| `projektierung:abgleich_melden` | — | non | sans banc AUS |
| `projektierung:besetzung_vorschlag` | — | non | sans banc AUS |
| `projektierung:heute_zu_tun` | — | non | sans banc AUS |
| `projektierung:hinweis_bearbeiten` | — | non | sans banc AUS |
| `projektierung:kasten_sipla` | — | non | sans banc AUS |
| `projektierung:lageplan_behalten` | — | non | — |
| `projektierung:lageplan_haus_1117` | — | non | sans banc AUS |
| `projektierung:lesung_erweitert` | — | non | — |
| `projektierung:material_hausregeln` | — | non | sans banc AUS |
| `projektierung:neue_fassung` | — | non | sans banc AUS |
| `projektierung:schichten_serie` | — | non | sans banc AUS |
| `projektierung:unterschriften` | — | non | sans banc AUS |
| `push:abo_erinnerung` | — | oui | sans banc AUS |
| `pwa:neuladen_nur_fremder_build` | — | non | sans banc AUS |
| `schicht:nach_versand_streng` | — | oui | — |
| `statistik:alarm_glocken_raeumen_1121` | — | non | — |
| `tagesbericht:auto_erinnerung_1128` | — | oui | — |
| `tagesbericht:status_allein_1128` | — | non | — |
| `ui:fehlerzustand` | — | non | — |
| `ui:knopf_grund_1204` | — | non | — |
| `unterkunft:austritt_monat_zu` | — | non | sans banc AUS |
| `unterkunft:fristen_server` | — | oui | sans banc AUS |
| `unterkunft:meldung_status` | — | non | — |
| `unterkunft:miete_anteilig` | — | non | — |
| `unterkunft:schreibrechte` | — | non | sans banc AUS |
| `unterkunft:zahlung_monat_fallback` | — | non | sans banc AUS |
| `unterweisung:fristen_server` | — | oui | sans banc AUS |
| `v2:outbox_idb` | — | non | — |
| `versions_tout:gezielt` | — | non | sans banc AUS |
| `zeitbefund:ma_lohn_glocke_1130` | — | non | — |

### sans ETAT-CIBLE (2)

| Clé | Fiche | Serveur | Autres défauts |
|---|---|---|---|
| `schreib_zeile.eventlog` | `tagesbericht-aufbewahrung-loeschen.md` | oui | — |
| `verlauf:kv` | `verlauf-nur-insert.md` | oui | — |

### sans Rückweg (2)

| Clé | Fiche | Serveur | Autres défauts |
|---|---|---|---|
| `tagesbericht:stand_letzte_7_tage_1201` | `tagesbericht-stand-letzte-7-tage-1201.md` | non | — |
| `tagesbericht:stand_monat_erster_1201` | `tagesbericht-stand-monat-erster-1201.md` | non | — |

### sans banc AUS (72)

| Clé | Fiche | Serveur | Autres défauts |
|---|---|---|---|
| `abwesenheit:auswirkungen_urlaub` | `abwesenheit-auswirkungen-urlaub.md` | non | — |
| `anschlaege:anforderung_aus_aushang_1130` | `anschlaege-anforderung-aus-aushang-1130.md` | non | — |
| `chantier:doku_linie_einmal` | `chantier-doku-linie-einmal.md` | non | — |
| `concept:v2_ecran_modi_1218` | `concept-v2-ecran-modi-1218.md` | non | — |
| `datencenter:fakt_ohne_ids` | `datencenter-fakt-ohne-ids.md` | non | — |
| `datencenter:nur_sichtbare_quellen` | `datencenter-nur-sichtbare-quellen.md` | non | — |
| `datencenter:plan_erledigt_bleibt` | `datencenter-plan-erledigt-bleibt.md` | non | — |
| `dokumente:schon_unterwegs_streng` | `dokumente-schon-unterwegs-streng.md` | non | — |
| `entscheidungen:anforderung_ueberfaellig` | `entscheidungen-anforderung_ueberfaellig.md` | non | — |
| `entscheidungen:bestand_niedrig` | `entscheidungen-bestand_niedrig.md` | non | — |
| `entscheidungen:fahrzeug_bedarf` | `entscheidungen-fahrzeug_bedarf.md` | non | — |
| `fahrgemeinschaft:vorschlag_glocke_weg_1121` | `fahrgemeinschaft-vorschlag-glocke-weg-1121.md` | non | — |
| `fix:v2_eskalation_katalog_1219` | `fix-v2-eskalation-katalog-1219.md` | non | — |
| `fix:v2_leitung_kennung_1219` | `fix-v2-leitung-kennung-1219.md` | non | — |
| `fix:v2_signal_domaenen_1219` | `fix-v2-signal-domaenen-1219.md` | non | — |
| `fix:v2_signal_was_text_1219` | `fix-v2-signal-was-text-1219.md` | non | — |
| `fix:vertretung_ende_1219` | `fix-vertretung-ende-1219.md` | non | — |
| `flotte:fuelwk_treffpunkt` | `flotte-fuelwk-treffpunkt.md` | non | — |
| `josan:buero_auftraege_1121` | `josan-buero-auftraege-1121.md` | non | — |
| `josan:frage_lesbar_1121` | `josan-frage-lesbar-1121.md` | non | — |
| `josan:ort_teilname_1121` | `josan-ort-teilname-1121.md` | non | — |
| `josan:plan_updater_warten_1122` | `josan-plan-updater-warten-1122.md` | non | — |
| `josan:plan_vorab_1121` | `josan-plan-vorab-1121.md` | non | — |
| `josan:zeit_wort_1121` | `josan-zeit-wort-1121.md` | non | — |
| `josan:ziel_antrag_1121` | `josan-ziel-antrag-1121.md` | non | — |
| `kraftstoff:start_abweichung_grund_1210` | `kraftstoff-start-abweichung-grund-1210.md` | non | — |
| `kvs:dispomsgs` | `kvs-dispomsgs.md` | non | — |
| `lies_zeile:zeile_fehlt_1122` | `lies-zeile-zeile-fehlt-1122.md` | non | — |
| `ln:glocken_nach_entscheidung_1121` | `ln-glocken-nach-entscheidung-1121.md` | non | — |
| `ln:kompass_nur_gelesen` | `ln-kompass-nur-gelesen.md` | non | — |
| `ln:rechnung_rueckweg` | `ln-rechnung-rueckweg.md` | non | — |
| `ma.team` | `app-fix-tranche4-1208.md` | non | — |
| `ma:lohn_neu_marke_1121` | `ma-lohn-neu-marke-1121.md` | non | — |
| `ma:nav_grossziel` | `ma-nav-grossziel.md` | non | — |
| `ma:status_ehrlich` | `ma-status-ehrlich.md` | non | — |
| `notation:objektiv_mit_punkten` | `notation-objektiv-mit-punkten.md` | non | — |
| `notifications:rueckzug_warteschlange_1121` | `notifications-rueckzug-warteschlange-1121.md` | non | — |
| `plan:schicht_entfernt_maid_1122` | `plan-schicht-entfernt-maid-1122.md` | non | — |
| `planung:fahrer_kandidaten` | `planung-fahrer-kandidaten.md` | non | — |
| `planung:fond_lesen_ohne_cas_1204` | `planung-fond-lesen-ohne-cas-1204.md` | non | — |
| `planung:globale_demo_kv` | `planung-globale-demo-kv.md` | non | — |
| `planung:zutun_abgelehnt` | `planung-zutun-abgelehnt.md` | non | — |
| `projekte:nachtrag_premium_1213` | `projekte-nachtrag-premium-1213.md` | non | — |
| `projektierung:fa_abschnitt1` | `projektierung-fa-abschnitt1.md` | non | — |
| `projektierung:fa_telefon_merken` | `projektierung-fa-abschnitt1.md` | non | — |
| `projektierung:km_dreistellig` | `projektierung-km-dreistellig.md` | non | — |
| `projektierung:lf_abschnitt1` | `projektierung-lf-abschnitt1.md` | non | — |
| `state:fuelreq.chats` | `eigen-eintrag-chats-autor.md` | non | — |
| `team:entwurf_je_person` | `team-entwurf-je-person.md` | non | — |
| `team:machat_glocke_gelesen_1121` | `team-machat-glocke-gelesen-1121.md` | non | — |
| `ui:plan_leer_neu_laden` | `ui-plan-leer-neu-laden.md` | non | — |
| `unterkunft:kaution_lohn_entscheid_1130` | `unterkunft-kaution-lohn-entscheid-1130.md` | oui | — |
| `unterkunft:melden_nur_mit_haus_1122` | `unterkunft-melden-nur-mit-haus-1122.md` | non | — |
| `unterkunft:problem_keine_dublette` | `unterkunft-problem-keine-dublette.md` | non | — |
| `v2:boot_auto_neu_laden` | `boot-auto-neu-laden.md` | non | — |
| `vernetzung:entwurf_objekt_1217` | `vernetzung-entwurf-objekt-1217.md` | non | — |
| `vernetzung:luecken_geld_1217` | `vernetzung-luecken-1217.md` | oui | — |
| `vernetzung:luecken_komm_1217` | `vernetzung-luecken-1217.md` | oui | — |
| `vernetzung:luecken_ln_1217` | `vernetzung-luecken-1217.md` | oui | — |
| `vernetzung:luecken_netz_1217` | `vernetzung-luecken-1217.md` | oui | — |
| `vernetzung:luecken_notation_1217` | `vernetzung-luecken-1217.md` | oui | — |
| `vernetzung:luecken_plan_1217` | `vernetzung-luecken-1217.md` | oui | — |
| `vernetzung:luecken_projekte_1217` | `vernetzung-luecken-1217.md` | oui | — |
| `vernetzung:luecken_res_1217` | `vernetzung-luecken-1217.md` | oui | — |
| `vernetzung:luecken_terrain_1217` | `vernetzung-luecken-1217.md` | oui | — |
| `vernetzung:luecken_verw_1217` | `vernetzung-luecken-1217.md` | oui | — |
| `vernetzung:wirkung_netz_1217` | `vernetzung-wirkung-1217.md` | oui | — |
| `vernetzung:wirkung_notation_1217` | `vernetzung-wirkung-1217.md` | oui | — |
| `vernetzung:wirkung_projekte_1217` | `vernetzung-wirkung-1217.md` | oui | — |
| `zeit:lohn_pause_deklariert_1122` | `zeit-lohn-pause-deklariert-1122.md` | non | — |
| `zeitbefund:zf06_restrisiken` | `zeitbefund-zf06-restrisiken.md` | non | — |
| `zwilling:material_warum_1213` | `zwilling-material-warum-1213.md` | non | — |

## Fiches sans clé identifiable dans le titre (65)

`assets-ohne-luecke.md` · `berliner-tag.md` · `bestaetigung-umbenennen-warueck-verwaltung.md` · `boot-auto-neu-laden.md` · `c15-e19-01-chat-abteilung-schreiben.md` · `c15-e21-entscheiden.md` · `chat-nebendaten.md` · `datei-kopf.md` · `datum-streng.md` · `dispo-import-alias-aus-daten.md` · `dokumente-work-mem-1216.md` · `duplikat-nach-speichern.md` · `edge-backfill-streng.md` · `eigen-eintrag.md` · `eigen-lesen-viele.md` · `eigen-zeile.md` · `einfuegen-nur-lesbar.md` · `f2-gruppe8-lohn-buero.md` · `f2.md` · `fahrgemeinschaft-register-recht.md` · `fautes-serveur-1112.md` · `feld-merge.md` · `fuhrpark-fahrzeug-akte-lot2-plan.md` · `gate-sweep-refus-am-zustand-1122.md` · `geld-sicht.md` · `hotfix-dark-inline-1112.md` · `kasten-kraftstoff-betrag.md` · `konto-gueltig.md` · `ln-ma-digital.md` · `ln-mail-einrichtung-1204.md` · `lo-setzen-nur-schreiber.md` · `lot-l-antraege-eigen-strikt.md` · `lot-l-sicherheit.md` · `ma_wochen_index.md` · `material-inventarfeld-recht.md` · `material-tagesnachricht-schreibrecht.md` · `material-teilannahme-fehlt.md` · `nummern-server.md` · `offline-sensibel.md` · `pflichten-audit-fix-modA-1208.md` · `plansperre-ecran-avant-allumage.md` · `planspiel-montagen-1218.md` · `planspiel-zeit-1218.md` · `projekte-loeschen-nur-mit-nachtrag.md` · `projekte-revue-1111.md` · `rechte-ma-eigene.md` · `rechte-nur-aktives-profil.md` · `rechte-rt-sitzung.md` · `rouges-1202.md` · `schreib-ohne-lesen.md` · `schreib-quittung.md` · `spiegel-nur-trigger.md` · `staging-pruefung-of2-of3.md` · `start_wache_netz_tot.md` · `tuer-nachtschicht-ende.md` · `umzug-kern.md` · `umzug-u5.md` · `umzug-u6.md` · `umzug-u7.md` · `umzug-u8.md` · `umzug-u9.md` · `vertrag-komma.md` · `zeile-lesen.md` · `zeitbefund-ba03-abzb1.md` · `zeitbefund-ba03-l25.md`

## Fiches au nom de paie, non lues (105)

`lohn-abrechnung-fenster-nur-ok-1117.md` · `lohn-abrechnung-gilt-bestaetigt-1117.md` · `lohn-abrechnung-loeschen-glocke-1121.md` · `lohn-abrechnung-nur-lohn.md` · `lohn-abrechnungen-gruppen.md` · `lohn-abschluss-journal-nur-anfuegen.md` · `lohn-abzug-folgemonat.md` · `lohn-abzug-verfuegbar-alles-1117.md` · `lohn-abzug-vorschuss-monat.md` · `lohn-algo-okt-1114.md` · `lohn-audit-fix-1208.md` · `lohn-aussendienst-monatssperre.md` · `lohn-austritt-urlaubsabgeltung-1130.md` · `lohn-azk-journal-berlintag-1117.md` · `lohn-azk-kette-befund-1117.md` · `lohn-ba03-l04.md` · `lohn-ba03-l11.md` · `lohn-ba03-l14-l15.md` · `lohn-ba03-l17.md` · `lohn-bestaetigt-ein-richter.md` · `lohn-brutto-hinweis.md` · `lohn-buero-arbeit-vor-urlaub-1117.md` · `lohn-buero-einsatz-rueckfrage-1114.md` · `lohn-buero-fixgehalt-unbezahlt.md` · `lohn-buero-satz-ein-ort.md` · `lohn-buero-ueberlappung-server.md` · `lohn-bulletin-bis-heute.md` · `lohn-c-lohn1-1111.md` · `lohn-doppelzeile-einmal-1117.md` · `lohn-einstellungen.md` · `lohn-entscheide-1111.md` · `lohn-export-gesamt-csv.md` · `lohn-feiertag-alteditor-kalender-1117.md` · `lohn-feiertag-arbeitsort.md` · `lohn-feiertag-im-urlaub-1117.md` · `lohn-feiertag-stundengenau.md` · `lohn-feiertag-zusatz-behaelt-kalender-1117.md` · `lohn-freigabe-monat-garde.md` · `lohn-freigabe-sperre-401-1122.md` · `lohn-fuhrpark-abzug-glocke-1121.md` · `lohn-fz-beginn-plantag-1117.md` · `lohn-fz-ganze-schicht-okt-1117.md` · `lohn-gilt-case-nach-plan-1119.md` · `lohn-glocken-nur-lohn.md` · `lohn-grundlage-ausgleich.md` · `lohn-grundlohn-je-satz.md` · `lohn-gruppe-maid-1122-releve-noms.md` · `lohn-gruppe-maid-1122.md` · `lohn-gutschrift-personentage.md` · `lohn-ist-durchfuehrung-schreiben-1118.md` · `lohn-ist-gilt-bestaetigt-1117.md` · `lohn-ist-schritte-schreiben-1117.md` · `lohn-klaerung-monat-real.md` · `lohn-krank-kette-feiertag-1117.md` · `lohn-ln-versionen-marke-1117.md` · `lohn-ln-versionen-uez-schutz-1117.md` · `lohn-lnw-bis-2400.md` · `lohn-lnw-zuschlaege-wie-paie.md` · `lohn-ma-uuid-eindeutig.md` · `lohn-minijob-baustelle-mindest.md` · `lohn-minuten-seit-basis-berlin.md` · `lohn-monat-export-geldspalten-1117.md` · `lohn-monat-geschlossen-serveur.md` · `lohn-monat-geteilt.md` · `lohn-monat-liste-lueckenlos-1118.md` · `lohn-monat-schluessel-zuerst.md` · `lohn-monat-zu-antraege-1118.md` · `lohn-monat-zu-conf2-durchfuehrung-1118.md` · `lohn-monatsabschluss-garde.md` · `lohn-nachtschicht-gestern-1117.md` · `lohn-nachweis-eigene-zeilen-1114.md` · `lohn-nachweis-festsatz-zeile.md` · `lohn-nachweis-pause-abrechnung-1117.md` · `lohn-netminutes-24h-null.md` · `lohn-nz-ohne-pause-1117.md` · `lohn-ohne-pause-schicht.md` · `lohn-pruef-vorschuss-faellig.md` · `lohn-pruefassistent-mineurs.md` · `lohn-rentabilitaet-wie-paie.md` · `lohn-revue-lib.md` · `lohn-sakra-abrechnung-knapp-1118.md` · `lohn-sakra-zeitbefunde-server-1118.md` · `lohn-segment-merken.md` · `lohn-sperre-failclosed.md` · `lohn-teamleiter-lesen.md` · `lohn-toggleab-garde-1119.md` · `lohn-uez-editor-sperre-1118.md` · `lohn-uez-je-tag.md` · `lohn-uez-wochentag-sperre-1118.md` · `lohn-urlaub-arbeit-mit-ist-1117.md` · `lohn-urlaub-feiertage-einstellungen-1128.md` · `lohn-urlaub-kuerzung-ausblenden.md` · `lohn-urlaub-kuerzung-entscheidung.md` · `lohn-urlaub-mois-clos-fige-1128.md` · `lohn-urlaub-ohne-vertrag-unbezahlt.md` · `lohn-urlaub-regel-tage.md` · `lohn-urlaub-regel.md` · `lohn-verlauf-jahr-monatssumme-1117.md` · `lohn-vertrag-verlauf-nachtrag.md` · `lohn-vertragwechsel-rueckwirkend.md` · `lohn-vws-zeile-eingabe-1121.md` · `lohn-wartezeit-krank-baustelle.md` · `lohn-zb-fremd-schreiben-1118.md` · `lohn-zb-ma-id-1118.md` · `lohn-zb-team-nur-sakra-1119.md`
