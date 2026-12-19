# AUDIT-CLÉS — fiches, ETAT-CIBLE, Rückweg, banc AUS (C, 19.12.2026)

> Généré par `node docs/plan-1217/outils/audit-cles.mjs` (lecture seule ; `--check` vérifie que ce fichier est à jour). Ne pas modifier à la main.

## Méthode

- **Clés** : celles des fiches `docs/schalter/*.md` (titre H1 : clé en `code`, `read_from["…"]` ou en tête du titre) ∪ celles que le CODE lit, méthode du manifeste (`scripts/messung-schalter-manifest.mjs`) : `read_from/value ->> '<clé>'` dans les migrations, `schalterAn…("<clé>")` et `…SCHALTER… = "<clé>"` dans `src` hors tests.
- **Fiche** : la fiche dont le titre nomme la clé, sinon `docs/schalter/<clé : . _ → ->.md`, sinon une fiche qui cite la clé en entier.
- **ETAT-CIBLE** : exigé pour les seules clés SERVEUR (lues par une migration) ; entrée de `docs/schalter/ETAT-CIBLE.json`, fiche citée existante, valeurs prod/staging ∈ {null, false, valeur_ein}. Le fichier se dit lui-même « NON TENU » pour prod/staging : ces valeurs ne sont pas l'état réel (COORD le lit en prod).
- **Rückweg** : la fiche nomme le chemin d'arrêt (AUS, Rückweg, retour, inverse, rollback) — même règle que le manifeste.
- **Banc AUS** : au moins un banc (`*.test.*` sous src, tests, scripts) qui NOMME la clé et parle de AUS / « à l'octet » / identique / unverändert. Heuristique : un banc trouvé n'est pas relu ici assertion par assertion.
- **Prod** : relevé `docs/plan-1217/PROD-CLES-0519.tsv` (COORD, read_from) — an (« an », « ein », true) · aus · valeur (autre réglage, actif) · absente (= AUS par défaut).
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

## URGENT — actives en prod (docs/plan-1217/PROD-CLES-0519.tsv) avec fiche manquante, sans Rückweg ou sans banc AUS (112)

Prod : an 1179 · valeur 6 · aus 50 · absente 208 (sur les 1443 clés de l'audit) ; 533 clés du relevé prod ne sont ni lues par le code ni nommées par une fiche.

| Clé | Prod | Fiche | Serveur | Défauts |
|---|---|---|---|---|
| `abwesenheit:auswirkungen_urlaub` | an | `abwesenheit-auswirkungen-urlaub.md` | non | sans banc AUS |
| `anschlaege:anforderung_aus_aushang_1130` | an | `anschlaege-anforderung-aus-aushang-1130.md` | non | sans banc AUS |
| `audit:mappe_pdf` | an | — | non | fiche manquante |
| `autopilot:terrain_1214` | an | — | oui | fiche manquante |
| `backfill:nur_leere` | an | — | oui | fiche manquante |
| `bestaetigung:erinnerung_server` | an | — | oui | fiche manquante · sans banc AUS |
| `c15:e23` | an | — | non | fiche manquante |
| `chantier:doku_linie_einmal` | an | `chantier-doku-linie-einmal.md` | non | sans banc AUS |
| `datei:eigene_mit_rolle` | an | — | oui | fiche manquante |
| `datencenter:fakt_ohne_ids` | an | `datencenter-fakt-ohne-ids.md` | non | sans banc AUS |
| `datencenter:nur_sichtbare_quellen` | an | `datencenter-nur-sichtbare-quellen.md` | non | sans banc AUS |
| `datencenter:plan_erledigt_bleibt` | an | `datencenter-plan-erledigt-bleibt.md` | non | sans banc AUS |
| `dokumente:blob` | valeur "nachzug" | — | oui | fiche manquante |
| `dokumente:ma_direkt` | an | — | oui | fiche manquante |
| `dokumente:schon_unterwegs_streng` | an | `dokumente-schon-unterwegs-streng.md` | non | sans banc AUS |
| `entscheidungen:anforderung_ueberfaellig` | an | `entscheidungen-anforderung_ueberfaellig.md` | non | sans banc AUS |
| `entscheidungen:bestand_niedrig` | an | `entscheidungen-bestand_niedrig.md` | non | sans banc AUS |
| `entscheidungen:fahrzeug_bedarf` | an | `entscheidungen-fahrzeug_bedarf.md` | non | sans banc AUS |
| `fahrgemeinschaft:vorschlag_glocke_weg_1121` | an | `fahrgemeinschaft-vorschlag-glocke-weg-1121.md` | non | sans banc AUS |
| `fehler:klartext_breit` | an | — | non | fiche manquante |
| `fehler:leere_liste_erneut_laden` | an | — | non | fiche manquante |
| `flotte:fuelwk_treffpunkt` | an | `flotte-fuelwk-treffpunkt.md` | non | sans banc AUS |
| `josan:buero_auftraege_1121` | an | `josan-buero-auftraege-1121.md` | non | sans banc AUS |
| `josan:frage_lesbar_1121` | an | `josan-frage-lesbar-1121.md` | non | sans banc AUS |
| `josan:ort_teilname_1121` | an | `josan-ort-teilname-1121.md` | non | sans banc AUS |
| `josan:plan_updater_warten_1122` | an | `josan-plan-updater-warten-1122.md` | non | sans banc AUS |
| `josan:plan_vorab_1121` | an | `josan-plan-vorab-1121.md` | non | sans banc AUS |
| `josan:zeit_wort_1121` | an | `josan-zeit-wort-1121.md` | non | sans banc AUS |
| `josan:ziel_antrag_1121` | an | `josan-ziel-antrag-1121.md` | non | sans banc AUS |
| `kraftstoff:beleg_nur_eigene` | an | — | non | fiche manquante |
| `kraftstoff:beleg_teilannahme_1128` | an | — | non | fiche manquante |
| `kraftstoff:start_abweichung_grund_1210` | an | `kraftstoff-start-abweichung-grund-1210.md` | non | sans banc AUS |
| `kv.spiegel_fehler_alarm` | an | — | oui | fiche manquante |
| `kvs:dispomsgs` | valeur "tables" | `kvs-dispomsgs.md` | non | sans banc AUS |
| `lies_zeile:zeile_fehlt_1122` | an | `lies-zeile-zeile-fehlt-1122.md` | non | sans banc AUS |
| `ln:glocken_nach_entscheidung_1121` | an | `ln-glocken-nach-entscheidung-1121.md` | non | sans banc AUS |
| `ln:kompass_nur_gelesen` | an | `ln-kompass-nur-gelesen.md` | non | sans banc AUS |
| `ln:rechnung_rueckweg` | an | `ln-rechnung-rueckweg.md` | non | sans banc AUS |
| `ma:lohn_neu_marke_1121` | an | `ma-lohn-neu-marke-1121.md` | non | sans banc AUS |
| `ma:nav_grossziel` | an | `ma-nav-grossziel.md` | non | sans banc AUS |
| `ma:status_ehrlich` | an | `ma-status-ehrlich.md` | non | sans banc AUS |
| `ma:wa_ohne_verbergen` | an | — | oui | fiche manquante |
| `material:baustellen_qr` | an | — | non | fiche manquante |
| `netz:eskalation_katalog_1213` | an | — | oui | fiche manquante · sans ETAT-CIBLE |
| `notation:dispo_ohne_stellungnahme` | an | — | oui | fiche manquante |
| `notation:objektiv_mit_punkten` | an | `notation-objektiv-mit-punkten.md` | non | sans banc AUS |
| `notation:vorschlag_null_weglassen` | an | — | oui | fiche manquante |
| `notifications:rueckzug_warteschlange_1121` | an | `notifications-rueckzug-warteschlange-1121.md` | non | sans banc AUS |
| `plan:schicht_entfernt_maid_1122` | an | `plan-schicht-entfernt-maid-1122.md` | non | sans banc AUS |
| `planung:archivierte_woche_gesperrt` | an | — | oui | fiche manquante · sans banc AUS |
| `planung:fahrer_kandidaten` | an | `planung-fahrer-kandidaten.md` | non | sans banc AUS |
| `planung:fond_lesen_ohne_cas_1204` | an | `planung-fond-lesen-ohne-cas-1204.md` | non | sans banc AUS |
| `planung:globale_demo_kv` | an | `planung-globale-demo-kv.md` | non | sans banc AUS |
| `planung:nur_schreiben_plan` | an | — | oui | fiche manquante |
| `planung:zutun_abgelehnt` | an | `planung-zutun-abgelehnt.md` | non | sans banc AUS |
| `projekte:ist_korrektur_perioden` | an | — | non | fiche manquante |
| `projekte:nachtrag_premium_1213` | an | `projekte-nachtrag-premium-1213.md` | non | sans banc AUS |
| `projekte:nachtrag_storno` | an | — | non | fiche manquante |
| `projektierung:abgleich_melden` | an | — | non | fiche manquante · sans banc AUS |
| `projektierung:besetzung_vorschlag` | an | — | non | fiche manquante · sans banc AUS |
| `projektierung:fa_abschnitt1` | an | `projektierung-fa-abschnitt1.md` | non | sans banc AUS |
| `projektierung:fa_telefon_merken` | an | `projektierung-fa-abschnitt1.md` | non | sans banc AUS |
| `projektierung:heute_zu_tun` | an | — | non | fiche manquante · sans banc AUS |
| `projektierung:hinweis_bearbeiten` | an | — | non | fiche manquante · sans banc AUS |
| `projektierung:kasten_sipla` | an | — | non | fiche manquante · sans banc AUS |
| `projektierung:km_dreistellig` | an | `projektierung-km-dreistellig.md` | non | sans banc AUS |
| `projektierung:lageplan_behalten` | an | — | non | fiche manquante |
| `projektierung:lageplan_haus_1117` | an | — | non | fiche manquante · sans banc AUS |
| `projektierung:lesung_erweitert` | an | — | non | fiche manquante |
| `projektierung:lf_abschnitt1` | an | `projektierung-lf-abschnitt1.md` | non | sans banc AUS |
| `projektierung:material_hausregeln` | an | — | non | fiche manquante · sans banc AUS |
| `projektierung:neue_fassung` | an | — | non | fiche manquante · sans banc AUS |
| `projektierung:schichten_serie` | an | — | non | fiche manquante · sans banc AUS |
| `projektierung:unterschriften` | an | — | non | fiche manquante · sans banc AUS |
| `pwa:neuladen_nur_fremder_build` | an | — | non | fiche manquante · sans banc AUS |
| `schicht:nach_versand_streng` | an | — | oui | fiche manquante |
| `statistik:alarm_glocken_raeumen_1121` | an | — | non | fiche manquante |
| `tagesbericht:auto_erinnerung_1128` | an | — | oui | fiche manquante |
| `tagesbericht:stand_letzte_7_tage_1201` | an | `tagesbericht-stand-letzte-7-tage-1201.md` | non | sans Rückweg |
| `tagesbericht:stand_monat_erster_1201` | an | `tagesbericht-stand-monat-erster-1201.md` | non | sans Rückweg |
| `tagesbericht:status_allein_1128` | an | — | non | fiche manquante |
| `team:entwurf_je_person` | an | `team-entwurf-je-person.md` | non | sans banc AUS |
| `team:machat_glocke_gelesen_1121` | an | `team-machat-glocke-gelesen-1121.md` | non | sans banc AUS |
| `ui:fehlerzustand` | an | — | non | fiche manquante |
| `ui:knopf_grund_1204` | an | — | non | fiche manquante |
| `ui:plan_leer_neu_laden` | an | `ui-plan-leer-neu-laden.md` | non | sans banc AUS |
| `unterkunft:austritt_monat_zu` | an | — | non | fiche manquante · sans banc AUS |
| `unterkunft:kaution_lohn_entscheid_1130` | an | `unterkunft-kaution-lohn-entscheid-1130.md` | oui | sans banc AUS |
| `unterkunft:melden_nur_mit_haus_1122` | an | `unterkunft-melden-nur-mit-haus-1122.md` | non | sans banc AUS |
| `unterkunft:meldung_status` | an | — | non | fiche manquante |
| `unterkunft:miete_anteilig` | an | — | non | fiche manquante |
| `unterkunft:problem_keine_dublette` | an | `unterkunft-problem-keine-dublette.md` | non | sans banc AUS |
| `unterkunft:schreibrechte` | an | — | non | fiche manquante · sans banc AUS |
| `unterkunft:zahlung_monat_fallback` | an | — | non | fiche manquante · sans banc AUS |
| `vernetzung:entwurf_objekt_1217` | an | `vernetzung-entwurf-objekt-1217.md` | non | sans banc AUS |
| `vernetzung:luecken_geld_1217` | an | `vernetzung-luecken-1217.md` | oui | sans banc AUS |
| `vernetzung:luecken_komm_1217` | an | `vernetzung-luecken-1217.md` | oui | sans banc AUS |
| `vernetzung:luecken_ln_1217` | an | `vernetzung-luecken-1217.md` | oui | sans banc AUS |
| `vernetzung:luecken_netz_1217` | an | `vernetzung-luecken-1217.md` | oui | sans banc AUS |
| `vernetzung:luecken_notation_1217` | an | `vernetzung-luecken-1217.md` | oui | sans banc AUS |
| `vernetzung:luecken_plan_1217` | an | `vernetzung-luecken-1217.md` | oui | sans banc AUS |
| `vernetzung:luecken_projekte_1217` | an | `vernetzung-luecken-1217.md` | oui | sans banc AUS |
| `vernetzung:luecken_res_1217` | an | `vernetzung-luecken-1217.md` | oui | sans banc AUS |
| `vernetzung:luecken_terrain_1217` | an | `vernetzung-luecken-1217.md` | oui | sans banc AUS |
| `vernetzung:luecken_verw_1217` | an | `vernetzung-luecken-1217.md` | oui | sans banc AUS |
| `vernetzung:wirkung_netz_1217` | an | `vernetzung-wirkung-1217.md` | oui | sans banc AUS |
| `vernetzung:wirkung_notation_1217` | an | `vernetzung-wirkung-1217.md` | oui | sans banc AUS |
| `versions_tout:gezielt` | an | — | non | fiche manquante · sans banc AUS |
| `zeit:lohn_pause_deklariert_1122` | an | `zeit-lohn-pause-deklariert-1122.md` | non | sans banc AUS |
| `zeitbefund:ma_lohn_glocke_1130` | an | — | non | fiche manquante |
| `zeitbefund:zf06_restrisiken` | an | `zeitbefund-zf06-restrisiken.md` | non | sans banc AUS |
| `zwilling:material_warum_1213` | an | `zwilling-material-warum-1213.md` | non | sans banc AUS |

## Défauts et clés de paie, par classe principale

### paie (non audité) (34)

| Clé | Prod | Fiche | Serveur | Autres défauts |
|---|---|---|---|---|
| `lohn.abschluss_journal_nur_anfuegen` | an | `lohn-abschluss-journal-nur-anfuegen.md` | oui | — |
| `lohn.abzug_folgemonat` | an | `lohn-abzug-folgemonat.md` | oui | — |
| `lohn.abzug_vorschuss_monat` | an | `lohn-abzug-vorschuss-monat.md` | oui | — |
| `lohn.monat_geschlossen_serveur` | an | `lohn-monat-geschlossen-serveur.md` | oui | — |
| `lohn.monat_schluessel_zuerst` | an | `lohn-monat-schluessel-zuerst.md` | oui | — |
| `lohn.monatsabschluss_garde` | an | `lohn-monatsabschluss-garde.md` | oui | — |
| `lohn:abrechnung_nur_lohn` | an | `lohn-abrechnung-nur-lohn.md` | oui | — |
| `lohn:austritt_urlaubsabgeltung_1130` | an | `lohn-austritt-urlaubsabgeltung-1130.md` | non | — |
| `lohn:buero_ueberlappung_server` | an | `lohn-buero-ueberlappung-server.md` | oui | — |
| `lohn:feiertag_arbeitsort` | an | `lohn-feiertag-arbeitsort.md` | non | — |
| `lohn:feiertag_stundengenau` | an | `lohn-feiertag-stundengenau.md` | non | — |
| `lohn:freigabe_monat_garde` | an | `lohn-freigabe-monat-garde.md` | oui | — |
| `lohn:fz_beginn_plantag_1117` | an | `lohn-fz-beginn-plantag-1117.md` | non | — |
| `lohn:fz_ganze_schicht_okt_1117` | an | `lohn-fz-ganze-schicht-okt-1117.md` | non | — |
| `lohn:ist_durchfuehrung_schreiben_1118` | an | `lohn-ist-durchfuehrung-schreiben-1118.md` | non | — |
| `lohn:ist_schritte_schreiben_1117` | absente | `lohn-ist-schritte-schreiben-1117.md` | non | — |
| `lohn:monat_zu_antraege_1118` | an | `lohn-monat-zu-antraege-1118.md` | oui | — |
| `lohn:monat_zu_conf2_durchfuehrung_1118` | an | `lohn-monat-zu-conf2-durchfuehrung-1118.md` | oui | — |
| `lohn:nz_ohne_pause_1117` | an | `lohn-nz-ohne-pause-1117.md` | non | — |
| `lohn:ohne_pause_schicht` | an | `lohn-ohne-pause-schicht.md` | non | — |
| `lohn:sakra_abrechnung_knapp_1118` | an | `lohn-sakra-abrechnung-knapp-1118.md` | non | — |
| `lohn:sakra_zeitbefunde_server_1118` | an | `lohn-sakra-zeitbefunde-server-1118.md` | oui | — |
| `lohn:sperre_failclosed` | an | `lohn-sperre-failclosed.md` | non | — |
| `lohn:teamleiter_lesen` | an | `lohn-teamleiter-lesen.md` | oui | — |
| `lohn:toggleab_garde_1119` | an | `lohn-toggleab-garde-1119.md` | non | — |
| `lohn:urlaub_feiertage_einstellungen_1128` | an | `lohn-urlaub-feiertage-einstellungen-1128.md` | oui | — |
| `lohn:urlaub_kuerzung_entscheidung` | an | `lohn-urlaub-kuerzung-entscheidung.md` | oui | — |
| `lohn:urlaub_mois_clos_fige_1128` | an | `lohn-urlaub-mois-clos-fige-1128.md` | non | — |
| `lohn:urlaub_ohne_vertrag_unbezahlt` | an | `lohn-urlaub-ohne-vertrag-unbezahlt.md` | non | — |
| `lohn:urlaub_regel` | an | `lohn-urlaub-regel.md` | non | — |
| `lohn:urlaub_regel_tage` | an | `lohn-urlaub-regel-tage.md` | non | — |
| `lohn:zb_fremd_schreiben_1118` | an | `lohn-zb-fremd-schreiben-1118.md` | oui | — |
| `lohn:zb_ma_id_1118` | an | `lohn-zb-ma-id-1118.md` | oui | — |
| `lohn:zb_team_nur_sakra_1119` | absente | `lohn-zb-team-nur-sakra-1119.md` | oui | — |

### paie (non audité, fiche introuvable par le nom) (3)

| Clé | Prod | Fiche | Serveur | Autres défauts |
|---|---|---|---|---|
| `kvs:lohnsaetze` | absente | — | oui | — |
| `lohn:austritt_glocke_1130` | an | — | non | — |
| `lohn:umbenennen_empreinte_1128` | an | — | oui | — |

### clé morte (11)

| Clé | Prod | Fiche | Serveur | Autres défauts |
|---|---|---|---|---|
| `admin.passwort_nur_rechte` | an | `admin-passwort-nur-rechte.md` | non | — |
| `bestaetigung.homonyme_getrennt` | absente | `bestaetigung-homonyme-getrennt.md` | non | sans banc AUS |
| `buero:datev_vermerk_monat` | an | `buero-datev-vermerk-monat.md` | non | — |
| `buero:monat_uebernehmen_sammel` | an | `buero-monat-uebernehmen-sammel.md` | non | — |
| `ics:alt_uid_bereinigung_1122` | an | `ics-alt-uid-bereinigung-1122.md` | non | — |
| `notify.ohne_recht_nur_eigene` | an | `notify-ohne-recht-nur-eigene.md` | non | — |
| `notify:id_stabil` | an | `notify-id-stabil.md` | non | — |
| `perf:huelle_leitstand_1123` | absente | `perf-huelle-leitstand-1123.md` | non | — |
| `plan.woche_archivieren` | absente | `plan-woche-archivieren.md` | non | sans banc AUS |
| `statistik.quartal_sprung` | absente | `statistik-quartal-sprung.md` | non | sans banc AUS |
| `verwaltung:loehne_nicht_purgen` | an | `verwaltung-loehne-nicht-purgen.md` | non | — |

### fiche manquante (75)

| Clé | Prod | Fiche | Serveur | Autres défauts |
|---|---|---|---|---|
| `audit:mappe_pdf` | an | — | non | — |
| `autopilot:terrain_1214` | an | — | oui | — |
| `backfill:nur_leere` | an | — | oui | — |
| `bestaetigung:erinnerung_ep_server` | absente | — | oui | sans banc AUS |
| `bestaetigung:erinnerung_server` | an | — | oui | sans banc AUS |
| `c15:e23` | an | — | non | — |
| `datei:eigene_mit_rolle` | an | — | oui | — |
| `dokumente:blob` | valeur "nachzug" | — | oui | — |
| `dokumente:fristen_server` | absente | — | oui | sans banc AUS |
| `dokumente:ma_direkt` | an | — | oui | — |
| `fehler:klartext_breit` | an | — | non | — |
| `fehler:leere_liste_erneut_laden` | an | — | non | — |
| `kraftstoff:beleg_nur_eigene` | an | — | non | — |
| `kraftstoff:beleg_teilannahme_1128` | an | — | non | — |
| `kv.spiegel_fehler_alarm` | an | — | oui | — |
| `ln:unterschrift_server` | absente | — | oui | sans banc AUS |
| `ma:wa_ohne_verbergen` | an | — | oui | — |
| `material:baustellen_qr` | an | — | non | — |
| `netz:eskalation_katalog_1213` | an | — | oui | sans ETAT-CIBLE |
| `notation:dispo_ohne_stellungnahme` | an | — | oui | — |
| `notation:vorschlag_null_weglassen` | an | — | oui | — |
| `planspiel:audit_1218` | absente | — | non | — |
| `planspiel:innen_antraege_1218` | absente | — | non | sans banc AUS |
| `planspiel:innen_baustelle_1218` | absente | — | non | — |
| `planspiel:innen_berichte_1218` | absente | — | non | sans banc AUS |
| `planspiel:innen_fahrgemeinschaft_1218` | absente | — | non | sans banc AUS |
| `planspiel:innen_finanzen_1218` | absente | — | non | — |
| `planspiel:innen_fuhrpark_1218` | absente | — | non | — |
| `planspiel:innen_kommunikation_1218` | absente | — | non | sans banc AUS |
| `planspiel:innen_kraftstoff_1218` | absente | — | non | — |
| `planspiel:innen_material_1218` | absente | — | non | — |
| `planspiel:innen_mitarbeiter_1218` | absente | — | non | — |
| `planspiel:innen_profile_1218` | absente | — | non | sans banc AUS |
| `planspiel:innen_projekte_1218` | absente | — | non | sans banc AUS |
| `planspiel:innen_qm_1218` | absente | — | non | sans banc AUS |
| `planspiel:innen_unterkunft_1218` | absente | — | non | sans banc AUS |
| `planspiel:innen_verwaltung_1218` | absente | — | non | sans banc AUS |
| `planspiel:innen_wochenplan_1218` | absente | — | non | sans banc AUS |
| `planspiel:innen_zwilling_1218` | absente | — | non | — |
| `planspiel:ohne_maquette_1218` | absente | — | non | — |
| `planung:archivierte_woche_gesperrt` | an | — | oui | sans banc AUS |
| `planung:nur_schreiben_plan` | an | — | oui | — |
| `planung:woche_archivieren` | aus | — | oui | — |
| `projekte:ist_korrektur_perioden` | an | — | non | — |
| `projekte:nachtrag_storno` | an | — | non | — |
| `projektierung:abgleich_melden` | an | — | non | sans banc AUS |
| `projektierung:besetzung_vorschlag` | an | — | non | sans banc AUS |
| `projektierung:heute_zu_tun` | an | — | non | sans banc AUS |
| `projektierung:hinweis_bearbeiten` | an | — | non | sans banc AUS |
| `projektierung:kasten_sipla` | an | — | non | sans banc AUS |
| `projektierung:lageplan_behalten` | an | — | non | — |
| `projektierung:lageplan_haus_1117` | an | — | non | sans banc AUS |
| `projektierung:lesung_erweitert` | an | — | non | — |
| `projektierung:material_hausregeln` | an | — | non | sans banc AUS |
| `projektierung:neue_fassung` | an | — | non | sans banc AUS |
| `projektierung:schichten_serie` | an | — | non | sans banc AUS |
| `projektierung:unterschriften` | an | — | non | sans banc AUS |
| `push:abo_erinnerung` | absente | — | oui | sans banc AUS |
| `pwa:neuladen_nur_fremder_build` | an | — | non | sans banc AUS |
| `schicht:nach_versand_streng` | an | — | oui | — |
| `statistik:alarm_glocken_raeumen_1121` | an | — | non | — |
| `tagesbericht:auto_erinnerung_1128` | an | — | oui | — |
| `tagesbericht:status_allein_1128` | an | — | non | — |
| `ui:fehlerzustand` | an | — | non | — |
| `ui:knopf_grund_1204` | an | — | non | — |
| `unterkunft:austritt_monat_zu` | an | — | non | sans banc AUS |
| `unterkunft:fristen_server` | absente | — | oui | sans banc AUS |
| `unterkunft:meldung_status` | an | — | non | — |
| `unterkunft:miete_anteilig` | an | — | non | — |
| `unterkunft:schreibrechte` | an | — | non | sans banc AUS |
| `unterkunft:zahlung_monat_fallback` | an | — | non | sans banc AUS |
| `unterweisung:fristen_server` | absente | — | oui | sans banc AUS |
| `v2:outbox_idb` | absente | — | non | — |
| `versions_tout:gezielt` | an | — | non | sans banc AUS |
| `zeitbefund:ma_lohn_glocke_1130` | an | — | non | — |

### sans ETAT-CIBLE (2)

| Clé | Prod | Fiche | Serveur | Autres défauts |
|---|---|---|---|---|
| `schreib_zeile.eventlog` | absente | `tagesbericht-aufbewahrung-loeschen.md` | oui | — |
| `verlauf:kv` | aus | `verlauf-nur-insert.md` | oui | — |

### sans Rückweg (2)

| Clé | Prod | Fiche | Serveur | Autres défauts |
|---|---|---|---|---|
| `tagesbericht:stand_letzte_7_tage_1201` | an | `tagesbericht-stand-letzte-7-tage-1201.md` | non | — |
| `tagesbericht:stand_monat_erster_1201` | an | `tagesbericht-stand-monat-erster-1201.md` | non | — |

### sans banc AUS (72)

| Clé | Prod | Fiche | Serveur | Autres défauts |
|---|---|---|---|---|
| `abwesenheit:auswirkungen_urlaub` | an | `abwesenheit-auswirkungen-urlaub.md` | non | — |
| `anschlaege:anforderung_aus_aushang_1130` | an | `anschlaege-anforderung-aus-aushang-1130.md` | non | — |
| `chantier:doku_linie_einmal` | an | `chantier-doku-linie-einmal.md` | non | — |
| `concept:v2_ecran_modi_1218` | absente | `concept-v2-ecran-modi-1218.md` | non | — |
| `datencenter:fakt_ohne_ids` | an | `datencenter-fakt-ohne-ids.md` | non | — |
| `datencenter:nur_sichtbare_quellen` | an | `datencenter-nur-sichtbare-quellen.md` | non | — |
| `datencenter:plan_erledigt_bleibt` | an | `datencenter-plan-erledigt-bleibt.md` | non | — |
| `dokumente:schon_unterwegs_streng` | an | `dokumente-schon-unterwegs-streng.md` | non | — |
| `entscheidungen:anforderung_ueberfaellig` | an | `entscheidungen-anforderung_ueberfaellig.md` | non | — |
| `entscheidungen:bestand_niedrig` | an | `entscheidungen-bestand_niedrig.md` | non | — |
| `entscheidungen:fahrzeug_bedarf` | an | `entscheidungen-fahrzeug_bedarf.md` | non | — |
| `fahrgemeinschaft:vorschlag_glocke_weg_1121` | an | `fahrgemeinschaft-vorschlag-glocke-weg-1121.md` | non | — |
| `fix:v2_eskalation_katalog_1219` | absente | `fix-v2-eskalation-katalog-1219.md` | non | — |
| `fix:v2_leitung_kennung_1219` | absente | `fix-v2-leitung-kennung-1219.md` | non | — |
| `fix:v2_signal_domaenen_1219` | absente | `fix-v2-signal-domaenen-1219.md` | non | — |
| `fix:v2_signal_was_text_1219` | absente | `fix-v2-signal-was-text-1219.md` | non | — |
| `fix:vertretung_ende_1219` | absente | `fix-vertretung-ende-1219.md` | non | — |
| `flotte:fuelwk_treffpunkt` | an | `flotte-fuelwk-treffpunkt.md` | non | — |
| `josan:buero_auftraege_1121` | an | `josan-buero-auftraege-1121.md` | non | — |
| `josan:frage_lesbar_1121` | an | `josan-frage-lesbar-1121.md` | non | — |
| `josan:ort_teilname_1121` | an | `josan-ort-teilname-1121.md` | non | — |
| `josan:plan_updater_warten_1122` | an | `josan-plan-updater-warten-1122.md` | non | — |
| `josan:plan_vorab_1121` | an | `josan-plan-vorab-1121.md` | non | — |
| `josan:zeit_wort_1121` | an | `josan-zeit-wort-1121.md` | non | — |
| `josan:ziel_antrag_1121` | an | `josan-ziel-antrag-1121.md` | non | — |
| `kraftstoff:start_abweichung_grund_1210` | an | `kraftstoff-start-abweichung-grund-1210.md` | non | — |
| `kvs:dispomsgs` | valeur "tables" | `kvs-dispomsgs.md` | non | — |
| `lies_zeile:zeile_fehlt_1122` | an | `lies-zeile-zeile-fehlt-1122.md` | non | — |
| `ln:glocken_nach_entscheidung_1121` | an | `ln-glocken-nach-entscheidung-1121.md` | non | — |
| `ln:kompass_nur_gelesen` | an | `ln-kompass-nur-gelesen.md` | non | — |
| `ln:rechnung_rueckweg` | an | `ln-rechnung-rueckweg.md` | non | — |
| `ma.team` | absente | `app-fix-tranche4-1208.md` | non | — |
| `ma:lohn_neu_marke_1121` | an | `ma-lohn-neu-marke-1121.md` | non | — |
| `ma:nav_grossziel` | an | `ma-nav-grossziel.md` | non | — |
| `ma:status_ehrlich` | an | `ma-status-ehrlich.md` | non | — |
| `notation:objektiv_mit_punkten` | an | `notation-objektiv-mit-punkten.md` | non | — |
| `notifications:rueckzug_warteschlange_1121` | an | `notifications-rueckzug-warteschlange-1121.md` | non | — |
| `plan:schicht_entfernt_maid_1122` | an | `plan-schicht-entfernt-maid-1122.md` | non | — |
| `planung:fahrer_kandidaten` | an | `planung-fahrer-kandidaten.md` | non | — |
| `planung:fond_lesen_ohne_cas_1204` | an | `planung-fond-lesen-ohne-cas-1204.md` | non | — |
| `planung:globale_demo_kv` | an | `planung-globale-demo-kv.md` | non | — |
| `planung:zutun_abgelehnt` | an | `planung-zutun-abgelehnt.md` | non | — |
| `projekte:nachtrag_premium_1213` | an | `projekte-nachtrag-premium-1213.md` | non | — |
| `projektierung:fa_abschnitt1` | an | `projektierung-fa-abschnitt1.md` | non | — |
| `projektierung:fa_telefon_merken` | an | `projektierung-fa-abschnitt1.md` | non | — |
| `projektierung:km_dreistellig` | an | `projektierung-km-dreistellig.md` | non | — |
| `projektierung:lf_abschnitt1` | an | `projektierung-lf-abschnitt1.md` | non | — |
| `state:fuelreq.chats` | absente | `eigen-eintrag-chats-autor.md` | non | — |
| `team:entwurf_je_person` | an | `team-entwurf-je-person.md` | non | — |
| `team:machat_glocke_gelesen_1121` | an | `team-machat-glocke-gelesen-1121.md` | non | — |
| `ui:plan_leer_neu_laden` | an | `ui-plan-leer-neu-laden.md` | non | — |
| `unterkunft:kaution_lohn_entscheid_1130` | an | `unterkunft-kaution-lohn-entscheid-1130.md` | oui | — |
| `unterkunft:melden_nur_mit_haus_1122` | an | `unterkunft-melden-nur-mit-haus-1122.md` | non | — |
| `unterkunft:problem_keine_dublette` | an | `unterkunft-problem-keine-dublette.md` | non | — |
| `v2:boot_auto_neu_laden` | absente | `boot-auto-neu-laden.md` | non | — |
| `vernetzung:entwurf_objekt_1217` | an | `vernetzung-entwurf-objekt-1217.md` | non | — |
| `vernetzung:luecken_geld_1217` | an | `vernetzung-luecken-1217.md` | oui | — |
| `vernetzung:luecken_komm_1217` | an | `vernetzung-luecken-1217.md` | oui | — |
| `vernetzung:luecken_ln_1217` | an | `vernetzung-luecken-1217.md` | oui | — |
| `vernetzung:luecken_netz_1217` | an | `vernetzung-luecken-1217.md` | oui | — |
| `vernetzung:luecken_notation_1217` | an | `vernetzung-luecken-1217.md` | oui | — |
| `vernetzung:luecken_plan_1217` | an | `vernetzung-luecken-1217.md` | oui | — |
| `vernetzung:luecken_projekte_1217` | an | `vernetzung-luecken-1217.md` | oui | — |
| `vernetzung:luecken_res_1217` | an | `vernetzung-luecken-1217.md` | oui | — |
| `vernetzung:luecken_terrain_1217` | an | `vernetzung-luecken-1217.md` | oui | — |
| `vernetzung:luecken_verw_1217` | an | `vernetzung-luecken-1217.md` | oui | — |
| `vernetzung:wirkung_netz_1217` | an | `vernetzung-wirkung-1217.md` | oui | — |
| `vernetzung:wirkung_notation_1217` | an | `vernetzung-wirkung-1217.md` | oui | — |
| `vernetzung:wirkung_projekte_1217` | absente | `vernetzung-wirkung-1217.md` | oui | — |
| `zeit:lohn_pause_deklariert_1122` | an | `zeit-lohn-pause-deklariert-1122.md` | non | — |
| `zeitbefund:zf06_restrisiken` | an | `zeitbefund-zf06-restrisiken.md` | non | — |
| `zwilling:material_warum_1213` | an | `zwilling-material-warum-1213.md` | non | — |

## Fiches sans clé identifiable dans le titre (65)

`assets-ohne-luecke.md` · `berliner-tag.md` · `bestaetigung-umbenennen-warueck-verwaltung.md` · `boot-auto-neu-laden.md` · `c15-e19-01-chat-abteilung-schreiben.md` · `c15-e21-entscheiden.md` · `chat-nebendaten.md` · `datei-kopf.md` · `datum-streng.md` · `dispo-import-alias-aus-daten.md` · `dokumente-work-mem-1216.md` · `duplikat-nach-speichern.md` · `edge-backfill-streng.md` · `eigen-eintrag.md` · `eigen-lesen-viele.md` · `eigen-zeile.md` · `einfuegen-nur-lesbar.md` · `f2-gruppe8-lohn-buero.md` · `f2.md` · `fahrgemeinschaft-register-recht.md` · `fautes-serveur-1112.md` · `feld-merge.md` · `fuhrpark-fahrzeug-akte-lot2-plan.md` · `gate-sweep-refus-am-zustand-1122.md` · `geld-sicht.md` · `hotfix-dark-inline-1112.md` · `kasten-kraftstoff-betrag.md` · `konto-gueltig.md` · `ln-ma-digital.md` · `ln-mail-einrichtung-1204.md` · `lo-setzen-nur-schreiber.md` · `lot-l-antraege-eigen-strikt.md` · `lot-l-sicherheit.md` · `ma_wochen_index.md` · `material-inventarfeld-recht.md` · `material-tagesnachricht-schreibrecht.md` · `material-teilannahme-fehlt.md` · `nummern-server.md` · `offline-sensibel.md` · `pflichten-audit-fix-modA-1208.md` · `plansperre-ecran-avant-allumage.md` · `planspiel-montagen-1218.md` · `planspiel-zeit-1218.md` · `projekte-loeschen-nur-mit-nachtrag.md` · `projekte-revue-1111.md` · `rechte-ma-eigene.md` · `rechte-nur-aktives-profil.md` · `rechte-rt-sitzung.md` · `rouges-1202.md` · `schreib-ohne-lesen.md` · `schreib-quittung.md` · `spiegel-nur-trigger.md` · `staging-pruefung-of2-of3.md` · `start_wache_netz_tot.md` · `tuer-nachtschicht-ende.md` · `umzug-kern.md` · `umzug-u5.md` · `umzug-u6.md` · `umzug-u7.md` · `umzug-u8.md` · `umzug-u9.md` · `vertrag-komma.md` · `zeile-lesen.md` · `zeitbefund-ba03-abzb1.md` · `zeitbefund-ba03-l25.md`

## Fiches au nom de paie, non lues (105)

`lohn-abrechnung-fenster-nur-ok-1117.md` · `lohn-abrechnung-gilt-bestaetigt-1117.md` · `lohn-abrechnung-loeschen-glocke-1121.md` · `lohn-abrechnung-nur-lohn.md` · `lohn-abrechnungen-gruppen.md` · `lohn-abschluss-journal-nur-anfuegen.md` · `lohn-abzug-folgemonat.md` · `lohn-abzug-verfuegbar-alles-1117.md` · `lohn-abzug-vorschuss-monat.md` · `lohn-algo-okt-1114.md` · `lohn-audit-fix-1208.md` · `lohn-aussendienst-monatssperre.md` · `lohn-austritt-urlaubsabgeltung-1130.md` · `lohn-azk-journal-berlintag-1117.md` · `lohn-azk-kette-befund-1117.md` · `lohn-ba03-l04.md` · `lohn-ba03-l11.md` · `lohn-ba03-l14-l15.md` · `lohn-ba03-l17.md` · `lohn-bestaetigt-ein-richter.md` · `lohn-brutto-hinweis.md` · `lohn-buero-arbeit-vor-urlaub-1117.md` · `lohn-buero-einsatz-rueckfrage-1114.md` · `lohn-buero-fixgehalt-unbezahlt.md` · `lohn-buero-satz-ein-ort.md` · `lohn-buero-ueberlappung-server.md` · `lohn-bulletin-bis-heute.md` · `lohn-c-lohn1-1111.md` · `lohn-doppelzeile-einmal-1117.md` · `lohn-einstellungen.md` · `lohn-entscheide-1111.md` · `lohn-export-gesamt-csv.md` · `lohn-feiertag-alteditor-kalender-1117.md` · `lohn-feiertag-arbeitsort.md` · `lohn-feiertag-im-urlaub-1117.md` · `lohn-feiertag-stundengenau.md` · `lohn-feiertag-zusatz-behaelt-kalender-1117.md` · `lohn-freigabe-monat-garde.md` · `lohn-freigabe-sperre-401-1122.md` · `lohn-fuhrpark-abzug-glocke-1121.md` · `lohn-fz-beginn-plantag-1117.md` · `lohn-fz-ganze-schicht-okt-1117.md` · `lohn-gilt-case-nach-plan-1119.md` · `lohn-glocken-nur-lohn.md` · `lohn-grundlage-ausgleich.md` · `lohn-grundlohn-je-satz.md` · `lohn-gruppe-maid-1122-releve-noms.md` · `lohn-gruppe-maid-1122.md` · `lohn-gutschrift-personentage.md` · `lohn-ist-durchfuehrung-schreiben-1118.md` · `lohn-ist-gilt-bestaetigt-1117.md` · `lohn-ist-schritte-schreiben-1117.md` · `lohn-klaerung-monat-real.md` · `lohn-krank-kette-feiertag-1117.md` · `lohn-ln-versionen-marke-1117.md` · `lohn-ln-versionen-uez-schutz-1117.md` · `lohn-lnw-bis-2400.md` · `lohn-lnw-zuschlaege-wie-paie.md` · `lohn-ma-uuid-eindeutig.md` · `lohn-minijob-baustelle-mindest.md` · `lohn-minuten-seit-basis-berlin.md` · `lohn-monat-export-geldspalten-1117.md` · `lohn-monat-geschlossen-serveur.md` · `lohn-monat-geteilt.md` · `lohn-monat-liste-lueckenlos-1118.md` · `lohn-monat-schluessel-zuerst.md` · `lohn-monat-zu-antraege-1118.md` · `lohn-monat-zu-conf2-durchfuehrung-1118.md` · `lohn-monatsabschluss-garde.md` · `lohn-nachtschicht-gestern-1117.md` · `lohn-nachweis-eigene-zeilen-1114.md` · `lohn-nachweis-festsatz-zeile.md` · `lohn-nachweis-pause-abrechnung-1117.md` · `lohn-netminutes-24h-null.md` · `lohn-nz-ohne-pause-1117.md` · `lohn-ohne-pause-schicht.md` · `lohn-pruef-vorschuss-faellig.md` · `lohn-pruefassistent-mineurs.md` · `lohn-rentabilitaet-wie-paie.md` · `lohn-revue-lib.md` · `lohn-sakra-abrechnung-knapp-1118.md` · `lohn-sakra-zeitbefunde-server-1118.md` · `lohn-segment-merken.md` · `lohn-sperre-failclosed.md` · `lohn-teamleiter-lesen.md` · `lohn-toggleab-garde-1119.md` · `lohn-uez-editor-sperre-1118.md` · `lohn-uez-je-tag.md` · `lohn-uez-wochentag-sperre-1118.md` · `lohn-urlaub-arbeit-mit-ist-1117.md` · `lohn-urlaub-feiertage-einstellungen-1128.md` · `lohn-urlaub-kuerzung-ausblenden.md` · `lohn-urlaub-kuerzung-entscheidung.md` · `lohn-urlaub-mois-clos-fige-1128.md` · `lohn-urlaub-ohne-vertrag-unbezahlt.md` · `lohn-urlaub-regel-tage.md` · `lohn-urlaub-regel.md` · `lohn-verlauf-jahr-monatssumme-1117.md` · `lohn-vertrag-verlauf-nachtrag.md` · `lohn-vertragwechsel-rueckwirkend.md` · `lohn-vws-zeile-eingabe-1121.md` · `lohn-wartezeit-krank-baustelle.md` · `lohn-zb-fremd-schreiben-1118.md` · `lohn-zb-ma-id-1118.md` · `lohn-zb-team-nur-sakra-1119.md`
