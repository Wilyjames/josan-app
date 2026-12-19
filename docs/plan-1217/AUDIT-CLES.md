# AUDIT-CLÉS — fiches, ETAT-CIBLE, Rückweg, banc AUS (C, 19.12.2026)

> Généré par `node docs/plan-1217/outils/audit-cles.mjs` (lecture seule ; `--check` vérifie que ce fichier est à jour). Ne pas modifier à la main.

## Méthode

- **Clés** : celles des fiches `docs/schalter/*.md` (titre H1 : clé en `code`, `read_from["…"]` ou en tête du titre) ∪ celles que le CODE lit, méthode du manifeste (`scripts/messung-schalter-manifest.mjs`) : `read_from/value ->> '<clé>'` dans les migrations, `schalterAn…("<clé>")` et `…SCHALTER… = "<clé>"` dans `src` hors tests.
- **Fiche** : la fiche dont le titre nomme la clé, sinon `docs/schalter/<clé : . _ → ->.md`, sinon une fiche qui cite la clé en entier.
- **ETAT-CIBLE** : exigé pour les seules clés SERVEUR (lues par une migration) ; entrée de `docs/schalter/ETAT-CIBLE.json`, fiche citée existante, valeurs prod/staging ∈ {null, false, valeur_ein}. Le fichier se dit lui-même « NON TENU » pour prod/staging : ces valeurs ne sont pas l'état réel (COORD le lit en prod).
- **Rückweg** : la fiche nomme le chemin d'arrêt (AUS, Rückweg, retour, inverse, rollback) — même règle que le manifeste.
- **Banc AUS** : au moins un banc (`*.test.*` sous src, tests, scripts) qui NOMME la clé et parle de AUS / « à l'octet » / identique / unverändert. Heuristique : un banc trouvé n'est pas relu ici assertion par assertion.
- **Défaut AUS prouvé** (sous-colonne, n'enlève aucun défaut) : pour une clé « sans banc AUS », un banc qui la nomme prouve-t-il au moins qu'elle DÉMARRE éteinte (« éteinte par défaut », « Standard AUS ») ? Ce n'est pas la preuve « AUS = identique à hier » exigée : la clé reste « sans banc AUS » (arbitrage COORD 19.12 05:38Z).
- **Prod** : relevé `docs/plan-1217/PROD-CLES-0519.tsv` (COORD, read_from) — an (« an », « ein », true) · aus · valeur (autre réglage, actif) · absente (= AUS par défaut).
- **Clé morte** : nommée par une fiche, lue nulle part (ni `src` hors tests, ni migrations).
- **Paie** : aucun fichier de paie ouvert (filtre par chemin avant lecture). 105 fiche(s) au nom de paie non lue(s) ; une clé lue SEULEMENT dans un fichier de paie peut sortir « morte » — à confirmer par qui a le droit de lire.
- **Paie (non audité)** : clé au nom de paie (`lohn…`) ou dont la fiche porte un nom de paie : la fiche est cherchée par son NOM seulement (jamais ouverte) ; ni Rückweg, ni banc, ni lecture vérifiés — à auditer par qui a le droit de lire la paie. Ce ne sont pas des défauts.
- Classe principale = première qui s'applique dans l'ordre : paie (non audité) → paie (non audité, fiche introuvable par le nom) → clé morte → fiche manquante → sans ETAT-CIBLE → ETAT-CIBLE incohérent (fiche absente) → ETAT-CIBLE incohérent (valeur) → sans Rückweg → sans banc AUS → OK. Les autres défauts d'une clé sont listés à côté.

## Compte

1443 clés (1181 lues par le code, dont 386 serveur ; 1320 nommées par une fiche). 1382 fiches lues, 65 sans clé identifiable dans le titre.

| Classe principale | Clés | Défaut présent (toutes classes) |
|---|---:|---:|
| OK | 1274 | — |
| paie (non audité) | 34 | 34 |
| paie (non audité, fiche introuvable par le nom) | 3 | 3 |
| clé morte | 11 | 11 |
| fiche manquante | 27 | 27 |
| sans ETAT-CIBLE | 3 | 3 |
| ETAT-CIBLE incohérent (fiche absente) | 0 | 0 |
| ETAT-CIBLE incohérent (valeur) | 0 | 0 |
| sans Rückweg | 2 | 2 |
| sans banc AUS | 89 | 108 |

Parmi les 108 clés « sans banc AUS » (toutes classes) : défaut AUS prouvé 13 · rien 95.

## URGENT — actives en prod (docs/plan-1217/PROD-CLES-0519.tsv) avec fiche manquante, sans Rückweg ou sans banc AUS (82)

Prod : an 1179 · valeur 6 · aus 50 · absente 208 (sur les 1443 clés de l'audit) ; 533 clés du relevé prod ne sont ni lues par le code ni nommées par une fiche.

| Clé | Prod | Fiche | Serveur | Défauts | Défaut AUS prouvé |
|---|---|---|---|---|---|
| `abwesenheit:auswirkungen_urlaub` | an | `abwesenheit-auswirkungen-urlaub.md` | non | sans banc AUS | non |
| `anschlaege:anforderung_aus_aushang_1130` | an | `anschlaege-anforderung-aus-aushang-1130.md` | non | sans banc AUS | non |
| `bestaetigung:erinnerung_server` | an | `bestaetigung-erinnerung-server.md` | oui | sans banc AUS | non |
| `chantier:doku_linie_einmal` | an | `chantier-doku-linie-einmal.md` | non | sans banc AUS | non |
| `datencenter:fakt_ohne_ids` | an | `datencenter-fakt-ohne-ids.md` | non | sans banc AUS | non |
| `datencenter:nur_sichtbare_quellen` | an | `datencenter-nur-sichtbare-quellen.md` | non | sans banc AUS | non |
| `datencenter:plan_erledigt_bleibt` | an | `datencenter-plan-erledigt-bleibt.md` | non | sans banc AUS | non |
| `dokumente:schon_unterwegs_streng` | an | `dokumente-schon-unterwegs-streng.md` | non | sans banc AUS | non |
| `entscheidungen:anforderung_ueberfaellig` | an | `entscheidungen-anforderung_ueberfaellig.md` | non | sans banc AUS | non |
| `entscheidungen:bestand_niedrig` | an | `entscheidungen-bestand_niedrig.md` | non | sans banc AUS | non |
| `entscheidungen:fahrzeug_bedarf` | an | `entscheidungen-fahrzeug_bedarf.md` | non | sans banc AUS | non |
| `fahrgemeinschaft:vorschlag_glocke_weg_1121` | an | `fahrgemeinschaft-vorschlag-glocke-weg-1121.md` | non | sans banc AUS | non |
| `flotte:fuelwk_treffpunkt` | an | `flotte-fuelwk-treffpunkt.md` | non | sans banc AUS | non |
| `josan:buero_auftraege_1121` | an | `josan-buero-auftraege-1121.md` | non | sans banc AUS | non |
| `josan:frage_lesbar_1121` | an | `josan-frage-lesbar-1121.md` | non | sans banc AUS | non |
| `josan:ort_teilname_1121` | an | `josan-ort-teilname-1121.md` | non | sans banc AUS | non |
| `josan:plan_updater_warten_1122` | an | `josan-plan-updater-warten-1122.md` | non | sans banc AUS | oui |
| `josan:plan_vorab_1121` | an | `josan-plan-vorab-1121.md` | non | sans banc AUS | non |
| `josan:zeit_wort_1121` | an | `josan-zeit-wort-1121.md` | non | sans banc AUS | non |
| `josan:ziel_antrag_1121` | an | `josan-ziel-antrag-1121.md` | non | sans banc AUS | non |
| `kraftstoff:start_abweichung_grund_1210` | an | `kraftstoff-start-abweichung-grund-1210.md` | non | sans banc AUS | non |
| `kvs:dispomsgs` | valeur "tables" | `kvs-dispomsgs.md` | non | sans banc AUS | non |
| `lies_zeile:zeile_fehlt_1122` | an | `lies-zeile-zeile-fehlt-1122.md` | non | sans banc AUS | non |
| `ln:glocken_nach_entscheidung_1121` | an | `ln-glocken-nach-entscheidung-1121.md` | non | sans banc AUS | non |
| `ln:kompass_nur_gelesen` | an | `ln-kompass-nur-gelesen.md` | non | sans banc AUS | non |
| `ln:rechnung_rueckweg` | an | `ln-rechnung-rueckweg.md` | non | sans banc AUS | non |
| `ma:lohn_neu_marke_1121` | an | `ma-lohn-neu-marke-1121.md` | non | sans banc AUS | non |
| `ma:nav_grossziel` | an | `ma-nav-grossziel.md` | non | sans banc AUS | non |
| `ma:status_ehrlich` | an | `ma-status-ehrlich.md` | non | sans banc AUS | non |
| `notation:objektiv_mit_punkten` | an | `notation-objektiv-mit-punkten.md` | non | sans banc AUS | non |
| `notifications:rueckzug_warteschlange_1121` | an | `notifications-rueckzug-warteschlange-1121.md` | non | sans banc AUS | non |
| `plan:schicht_entfernt_maid_1122` | an | `plan-schicht-entfernt-maid-1122.md` | non | sans banc AUS | non |
| `planung:archivierte_woche_gesperrt` | an | `planung-archivierte-woche-gesperrt.md` | oui | sans banc AUS | non |
| `planung:fahrer_kandidaten` | an | `planung-fahrer-kandidaten.md` | non | sans banc AUS | non |
| `planung:fond_lesen_ohne_cas_1204` | an | `planung-fond-lesen-ohne-cas-1204.md` | non | sans banc AUS | non |
| `planung:globale_demo_kv` | an | `planung-globale-demo-kv.md` | non | sans banc AUS | non |
| `planung:zutun_abgelehnt` | an | `planung-zutun-abgelehnt.md` | non | sans banc AUS | non |
| `projekte:nachtrag_premium_1213` | an | `projekte-nachtrag-premium-1213.md` | non | sans banc AUS | non |
| `projektierung:abgleich_melden` | an | `projektierung-abgleich-melden.md` | non | sans banc AUS | oui |
| `projektierung:besetzung_vorschlag` | an | `projektierung-besetzung-vorschlag.md` | non | sans banc AUS | oui |
| `projektierung:fa_abschnitt1` | an | `projektierung-fa-abschnitt1.md` | non | sans banc AUS | oui |
| `projektierung:fa_telefon_merken` | an | `projektierung-fa-abschnitt1.md` | non | sans banc AUS | oui |
| `projektierung:heute_zu_tun` | an | `projektierung-heute-zu-tun.md` | non | sans banc AUS | oui |
| `projektierung:hinweis_bearbeiten` | an | `projektierung-hinweis-bearbeiten.md` | non | sans banc AUS | oui |
| `projektierung:kasten_sipla` | an | `projektierung-kasten-sipla.md` | non | sans banc AUS | non |
| `projektierung:km_dreistellig` | an | `projektierung-km-dreistellig.md` | non | sans banc AUS | non |
| `projektierung:lageplan_haus_1117` | an | `projektierung-lageplan-haus-1117.md` | non | sans banc AUS | oui |
| `projektierung:lf_abschnitt1` | an | `projektierung-lf-abschnitt1.md` | non | sans banc AUS | oui |
| `projektierung:material_hausregeln` | an | `projektierung-material-hausregeln.md` | non | sans banc AUS | oui |
| `projektierung:neue_fassung` | an | `projektierung-neue-fassung.md` | non | sans banc AUS | oui |
| `projektierung:schichten_serie` | an | `projektierung-schichten-serie.md` | non | sans banc AUS | oui |
| `projektierung:unterschriften` | an | `projektierung-unterschriften.md` | non | sans banc AUS | oui |
| `pwa:neuladen_nur_fremder_build` | an | `pwa-neuladen-nur-fremder-build.md` | non | sans banc AUS | non |
| `tagesbericht:stand_letzte_7_tage_1201` | an | `tagesbericht-stand-letzte-7-tage-1201.md` | non | sans Rückweg | — |
| `tagesbericht:stand_monat_erster_1201` | an | `tagesbericht-stand-monat-erster-1201.md` | non | sans Rückweg | — |
| `team:entwurf_je_person` | an | `team-entwurf-je-person.md` | non | sans banc AUS | non |
| `team:machat_glocke_gelesen_1121` | an | `team-machat-glocke-gelesen-1121.md` | non | sans banc AUS | non |
| `ui:plan_leer_neu_laden` | an | `ui-plan-leer-neu-laden.md` | non | sans banc AUS | non |
| `unterkunft:austritt_monat_zu` | an | `unterkunft-austritt-monat-zu.md` | non | sans banc AUS | non |
| `unterkunft:kaution_lohn_entscheid_1130` | an | `unterkunft-kaution-lohn-entscheid-1130.md` | oui | sans banc AUS | non |
| `unterkunft:melden_nur_mit_haus_1122` | an | `unterkunft-melden-nur-mit-haus-1122.md` | non | sans banc AUS | non |
| `unterkunft:problem_keine_dublette` | an | `unterkunft-problem-keine-dublette.md` | non | sans banc AUS | non |
| `unterkunft:schreibrechte` | an | `unterkunft-schreibrechte.md` | non | sans banc AUS | non |
| `unterkunft:zahlung_monat_fallback` | an | `unterkunft-zahlung-monat-fallback.md` | non | sans banc AUS | non |
| `vernetzung:entwurf_objekt_1217` | an | `vernetzung-entwurf-objekt-1217.md` | non | sans banc AUS | non |
| `vernetzung:luecken_geld_1217` | an | `vernetzung-luecken-1217.md` | oui | sans banc AUS | non |
| `vernetzung:luecken_komm_1217` | an | `vernetzung-luecken-1217.md` | oui | sans banc AUS | non |
| `vernetzung:luecken_ln_1217` | an | `vernetzung-luecken-1217.md` | oui | sans banc AUS | non |
| `vernetzung:luecken_netz_1217` | an | `vernetzung-luecken-1217.md` | oui | sans banc AUS | non |
| `vernetzung:luecken_notation_1217` | an | `vernetzung-luecken-1217.md` | oui | sans banc AUS | non |
| `vernetzung:luecken_plan_1217` | an | `vernetzung-luecken-1217.md` | oui | sans banc AUS | non |
| `vernetzung:luecken_projekte_1217` | an | `vernetzung-luecken-1217.md` | oui | sans banc AUS | non |
| `vernetzung:luecken_res_1217` | an | `vernetzung-luecken-1217.md` | oui | sans banc AUS | non |
| `vernetzung:luecken_terrain_1217` | an | `vernetzung-luecken-1217.md` | oui | sans banc AUS | non |
| `vernetzung:luecken_verw_1217` | an | `vernetzung-luecken-1217.md` | oui | sans banc AUS | non |
| `vernetzung:wirkung_netz_1217` | an | `vernetzung-wirkung-1217.md` | oui | sans banc AUS | non |
| `vernetzung:wirkung_notation_1217` | an | `vernetzung-wirkung-1217.md` | oui | sans banc AUS | non |
| `versions_tout:gezielt` | an | `versions-tout-gezielt.md` | non | sans banc AUS | non |
| `zeit:lohn_pause_deklariert_1122` | an | `zeit-lohn-pause-deklariert-1122.md` | non | sans banc AUS | non |
| `zeitbefund:ma_lohn_glocke_1130` | an | — | non | fiche manquante | — |
| `zeitbefund:zf06_restrisiken` | an | `zeitbefund-zf06-restrisiken.md` | non | sans banc AUS | non |
| `zwilling:material_warum_1213` | an | `zwilling-material-warum-1213.md` | non | sans banc AUS | non |

## Défauts et clés de paie, par classe principale

### paie (non audité) (34)

| Clé | Prod | Fiche | Serveur | Autres défauts | Défaut AUS prouvé |
|---|---|---|---|---|---|
| `lohn.abschluss_journal_nur_anfuegen` | an | `lohn-abschluss-journal-nur-anfuegen.md` | oui | — | — |
| `lohn.abzug_folgemonat` | an | `lohn-abzug-folgemonat.md` | oui | — | — |
| `lohn.abzug_vorschuss_monat` | an | `lohn-abzug-vorschuss-monat.md` | oui | — | — |
| `lohn.monat_geschlossen_serveur` | an | `lohn-monat-geschlossen-serveur.md` | oui | — | — |
| `lohn.monat_schluessel_zuerst` | an | `lohn-monat-schluessel-zuerst.md` | oui | — | — |
| `lohn.monatsabschluss_garde` | an | `lohn-monatsabschluss-garde.md` | oui | — | — |
| `lohn:abrechnung_nur_lohn` | an | `lohn-abrechnung-nur-lohn.md` | oui | — | — |
| `lohn:austritt_urlaubsabgeltung_1130` | an | `lohn-austritt-urlaubsabgeltung-1130.md` | non | — | — |
| `lohn:buero_ueberlappung_server` | an | `lohn-buero-ueberlappung-server.md` | oui | — | — |
| `lohn:feiertag_arbeitsort` | an | `lohn-feiertag-arbeitsort.md` | non | — | — |
| `lohn:feiertag_stundengenau` | an | `lohn-feiertag-stundengenau.md` | non | — | — |
| `lohn:freigabe_monat_garde` | an | `lohn-freigabe-monat-garde.md` | oui | — | — |
| `lohn:fz_beginn_plantag_1117` | an | `lohn-fz-beginn-plantag-1117.md` | non | — | — |
| `lohn:fz_ganze_schicht_okt_1117` | an | `lohn-fz-ganze-schicht-okt-1117.md` | non | — | — |
| `lohn:ist_durchfuehrung_schreiben_1118` | an | `lohn-ist-durchfuehrung-schreiben-1118.md` | non | — | — |
| `lohn:ist_schritte_schreiben_1117` | absente | `lohn-ist-schritte-schreiben-1117.md` | non | — | — |
| `lohn:monat_zu_antraege_1118` | an | `lohn-monat-zu-antraege-1118.md` | oui | — | — |
| `lohn:monat_zu_conf2_durchfuehrung_1118` | an | `lohn-monat-zu-conf2-durchfuehrung-1118.md` | oui | — | — |
| `lohn:nz_ohne_pause_1117` | an | `lohn-nz-ohne-pause-1117.md` | non | — | — |
| `lohn:ohne_pause_schicht` | an | `lohn-ohne-pause-schicht.md` | non | — | — |
| `lohn:sakra_abrechnung_knapp_1118` | an | `lohn-sakra-abrechnung-knapp-1118.md` | non | — | — |
| `lohn:sakra_zeitbefunde_server_1118` | an | `lohn-sakra-zeitbefunde-server-1118.md` | oui | — | — |
| `lohn:sperre_failclosed` | an | `lohn-sperre-failclosed.md` | non | — | — |
| `lohn:teamleiter_lesen` | an | `lohn-teamleiter-lesen.md` | oui | — | — |
| `lohn:toggleab_garde_1119` | an | `lohn-toggleab-garde-1119.md` | non | — | — |
| `lohn:urlaub_feiertage_einstellungen_1128` | an | `lohn-urlaub-feiertage-einstellungen-1128.md` | oui | — | — |
| `lohn:urlaub_kuerzung_entscheidung` | an | `lohn-urlaub-kuerzung-entscheidung.md` | oui | — | — |
| `lohn:urlaub_mois_clos_fige_1128` | an | `lohn-urlaub-mois-clos-fige-1128.md` | non | — | — |
| `lohn:urlaub_ohne_vertrag_unbezahlt` | an | `lohn-urlaub-ohne-vertrag-unbezahlt.md` | non | — | — |
| `lohn:urlaub_regel` | an | `lohn-urlaub-regel.md` | non | — | — |
| `lohn:urlaub_regel_tage` | an | `lohn-urlaub-regel-tage.md` | non | — | — |
| `lohn:zb_fremd_schreiben_1118` | an | `lohn-zb-fremd-schreiben-1118.md` | oui | — | — |
| `lohn:zb_ma_id_1118` | an | `lohn-zb-ma-id-1118.md` | oui | — | — |
| `lohn:zb_team_nur_sakra_1119` | absente | `lohn-zb-team-nur-sakra-1119.md` | oui | — | — |

### paie (non audité, fiche introuvable par le nom) (3)

| Clé | Prod | Fiche | Serveur | Autres défauts | Défaut AUS prouvé |
|---|---|---|---|---|---|
| `kvs:lohnsaetze` | absente | — | oui | — | — |
| `lohn:austritt_glocke_1130` | an | — | non | — | — |
| `lohn:umbenennen_empreinte_1128` | an | — | oui | — | — |

### clé morte (11)

| Clé | Prod | Fiche | Serveur | Autres défauts | Défaut AUS prouvé |
|---|---|---|---|---|---|
| `admin.passwort_nur_rechte` | an | `admin-passwort-nur-rechte.md` | non | — | — |
| `bestaetigung.homonyme_getrennt` | absente | `bestaetigung-homonyme-getrennt.md` | non | sans banc AUS | non |
| `buero:datev_vermerk_monat` | an | `buero-datev-vermerk-monat.md` | non | — | — |
| `buero:monat_uebernehmen_sammel` | an | `buero-monat-uebernehmen-sammel.md` | non | — | — |
| `ics:alt_uid_bereinigung_1122` | an | `ics-alt-uid-bereinigung-1122.md` | non | — | — |
| `notify.ohne_recht_nur_eigene` | an | `notify-ohne-recht-nur-eigene.md` | non | — | — |
| `notify:id_stabil` | an | `notify-id-stabil.md` | non | — | — |
| `perf:huelle_leitstand_1123` | absente | `perf-huelle-leitstand-1123.md` | non | — | — |
| `plan.woche_archivieren` | absente | `plan-woche-archivieren.md` | non | sans banc AUS | non |
| `statistik.quartal_sprung` | absente | `statistik-quartal-sprung.md` | non | sans banc AUS | non |
| `verwaltung:loehne_nicht_purgen` | an | `verwaltung-loehne-nicht-purgen.md` | non | — | — |

### fiche manquante (27)

| Clé | Prod | Fiche | Serveur | Autres défauts | Défaut AUS prouvé |
|---|---|---|---|---|---|
| `bestaetigung:erinnerung_ep_server` | absente | — | oui | sans banc AUS | non |
| `dokumente:fristen_server` | absente | — | oui | sans banc AUS | non |
| `ln:unterschrift_server` | absente | — | oui | sans banc AUS | non |
| `planspiel:audit_1218` | absente | — | non | — | — |
| `planspiel:innen_antraege_1218` | absente | — | non | sans banc AUS | non |
| `planspiel:innen_baustelle_1218` | absente | — | non | — | — |
| `planspiel:innen_berichte_1218` | absente | — | non | sans banc AUS | non |
| `planspiel:innen_fahrgemeinschaft_1218` | absente | — | non | sans banc AUS | non |
| `planspiel:innen_finanzen_1218` | absente | — | non | — | — |
| `planspiel:innen_fuhrpark_1218` | absente | — | non | — | — |
| `planspiel:innen_kommunikation_1218` | absente | — | non | sans banc AUS | non |
| `planspiel:innen_kraftstoff_1218` | absente | — | non | — | — |
| `planspiel:innen_material_1218` | absente | — | non | — | — |
| `planspiel:innen_mitarbeiter_1218` | absente | — | non | — | — |
| `planspiel:innen_profile_1218` | absente | — | non | sans banc AUS | non |
| `planspiel:innen_projekte_1218` | absente | — | non | sans banc AUS | non |
| `planspiel:innen_qm_1218` | absente | — | non | sans banc AUS | non |
| `planspiel:innen_unterkunft_1218` | absente | — | non | sans banc AUS | non |
| `planspiel:innen_verwaltung_1218` | absente | — | non | sans banc AUS | non |
| `planspiel:innen_wochenplan_1218` | absente | — | non | sans banc AUS | non |
| `planspiel:innen_zwilling_1218` | absente | — | non | — | — |
| `planspiel:ohne_maquette_1218` | absente | — | non | — | — |
| `push:abo_erinnerung` | absente | — | oui | sans banc AUS | non |
| `unterkunft:fristen_server` | absente | — | oui | sans banc AUS | non |
| `unterweisung:fristen_server` | absente | — | oui | sans banc AUS | non |
| `v2:outbox_idb` | absente | — | non | — | — |
| `zeitbefund:ma_lohn_glocke_1130` | an | — | non | — | — |

### sans ETAT-CIBLE (3)

| Clé | Prod | Fiche | Serveur | Autres défauts | Défaut AUS prouvé |
|---|---|---|---|---|---|
| `netz:eskalation_katalog_1213` | an | `netz-eskalation-katalog-1213.md` | oui | — | — |
| `schreib_zeile.eventlog` | absente | `tagesbericht-aufbewahrung-loeschen.md` | oui | — | — |
| `verlauf:kv` | aus | `verlauf-nur-insert.md` | oui | — | — |

### sans Rückweg (2)

| Clé | Prod | Fiche | Serveur | Autres défauts | Défaut AUS prouvé |
|---|---|---|---|---|---|
| `tagesbericht:stand_letzte_7_tage_1201` | an | `tagesbericht-stand-letzte-7-tage-1201.md` | non | — | — |
| `tagesbericht:stand_monat_erster_1201` | an | `tagesbericht-stand-monat-erster-1201.md` | non | — | — |

### sans banc AUS (89)

| Clé | Prod | Fiche | Serveur | Autres défauts | Défaut AUS prouvé |
|---|---|---|---|---|---|
| `abwesenheit:auswirkungen_urlaub` | an | `abwesenheit-auswirkungen-urlaub.md` | non | — | non |
| `anschlaege:anforderung_aus_aushang_1130` | an | `anschlaege-anforderung-aus-aushang-1130.md` | non | — | non |
| `bestaetigung:erinnerung_server` | an | `bestaetigung-erinnerung-server.md` | oui | — | non |
| `chantier:doku_linie_einmal` | an | `chantier-doku-linie-einmal.md` | non | — | non |
| `concept:v2_ecran_modi_1218` | absente | `concept-v2-ecran-modi-1218.md` | non | — | non |
| `datencenter:fakt_ohne_ids` | an | `datencenter-fakt-ohne-ids.md` | non | — | non |
| `datencenter:nur_sichtbare_quellen` | an | `datencenter-nur-sichtbare-quellen.md` | non | — | non |
| `datencenter:plan_erledigt_bleibt` | an | `datencenter-plan-erledigt-bleibt.md` | non | — | non |
| `dokumente:schon_unterwegs_streng` | an | `dokumente-schon-unterwegs-streng.md` | non | — | non |
| `entscheidungen:anforderung_ueberfaellig` | an | `entscheidungen-anforderung_ueberfaellig.md` | non | — | non |
| `entscheidungen:bestand_niedrig` | an | `entscheidungen-bestand_niedrig.md` | non | — | non |
| `entscheidungen:fahrzeug_bedarf` | an | `entscheidungen-fahrzeug_bedarf.md` | non | — | non |
| `fahrgemeinschaft:vorschlag_glocke_weg_1121` | an | `fahrgemeinschaft-vorschlag-glocke-weg-1121.md` | non | — | non |
| `fix:v2_eskalation_katalog_1219` | absente | `fix-v2-eskalation-katalog-1219.md` | non | — | non |
| `fix:v2_leitung_kennung_1219` | absente | `fix-v2-leitung-kennung-1219.md` | non | — | non |
| `fix:v2_signal_domaenen_1219` | absente | `fix-v2-signal-domaenen-1219.md` | non | — | non |
| `fix:v2_signal_was_text_1219` | absente | `fix-v2-signal-was-text-1219.md` | non | — | non |
| `fix:vertretung_ende_1219` | absente | `fix-vertretung-ende-1219.md` | non | — | non |
| `flotte:fuelwk_treffpunkt` | an | `flotte-fuelwk-treffpunkt.md` | non | — | non |
| `josan:buero_auftraege_1121` | an | `josan-buero-auftraege-1121.md` | non | — | non |
| `josan:frage_lesbar_1121` | an | `josan-frage-lesbar-1121.md` | non | — | non |
| `josan:ort_teilname_1121` | an | `josan-ort-teilname-1121.md` | non | — | non |
| `josan:plan_updater_warten_1122` | an | `josan-plan-updater-warten-1122.md` | non | — | oui |
| `josan:plan_vorab_1121` | an | `josan-plan-vorab-1121.md` | non | — | non |
| `josan:zeit_wort_1121` | an | `josan-zeit-wort-1121.md` | non | — | non |
| `josan:ziel_antrag_1121` | an | `josan-ziel-antrag-1121.md` | non | — | non |
| `kraftstoff:start_abweichung_grund_1210` | an | `kraftstoff-start-abweichung-grund-1210.md` | non | — | non |
| `kvs:dispomsgs` | valeur "tables" | `kvs-dispomsgs.md` | non | — | non |
| `lies_zeile:zeile_fehlt_1122` | an | `lies-zeile-zeile-fehlt-1122.md` | non | — | non |
| `ln:glocken_nach_entscheidung_1121` | an | `ln-glocken-nach-entscheidung-1121.md` | non | — | non |
| `ln:kompass_nur_gelesen` | an | `ln-kompass-nur-gelesen.md` | non | — | non |
| `ln:rechnung_rueckweg` | an | `ln-rechnung-rueckweg.md` | non | — | non |
| `ma.team` | absente | `app-fix-tranche4-1208.md` | non | — | non |
| `ma:lohn_neu_marke_1121` | an | `ma-lohn-neu-marke-1121.md` | non | — | non |
| `ma:nav_grossziel` | an | `ma-nav-grossziel.md` | non | — | non |
| `ma:status_ehrlich` | an | `ma-status-ehrlich.md` | non | — | non |
| `notation:objektiv_mit_punkten` | an | `notation-objektiv-mit-punkten.md` | non | — | non |
| `notifications:rueckzug_warteschlange_1121` | an | `notifications-rueckzug-warteschlange-1121.md` | non | — | non |
| `plan:schicht_entfernt_maid_1122` | an | `plan-schicht-entfernt-maid-1122.md` | non | — | non |
| `planung:archivierte_woche_gesperrt` | an | `planung-archivierte-woche-gesperrt.md` | oui | — | non |
| `planung:fahrer_kandidaten` | an | `planung-fahrer-kandidaten.md` | non | — | non |
| `planung:fond_lesen_ohne_cas_1204` | an | `planung-fond-lesen-ohne-cas-1204.md` | non | — | non |
| `planung:globale_demo_kv` | an | `planung-globale-demo-kv.md` | non | — | non |
| `planung:zutun_abgelehnt` | an | `planung-zutun-abgelehnt.md` | non | — | non |
| `projekte:nachtrag_premium_1213` | an | `projekte-nachtrag-premium-1213.md` | non | — | non |
| `projektierung:abgleich_melden` | an | `projektierung-abgleich-melden.md` | non | — | oui |
| `projektierung:besetzung_vorschlag` | an | `projektierung-besetzung-vorschlag.md` | non | — | oui |
| `projektierung:fa_abschnitt1` | an | `projektierung-fa-abschnitt1.md` | non | — | oui |
| `projektierung:fa_telefon_merken` | an | `projektierung-fa-abschnitt1.md` | non | — | oui |
| `projektierung:heute_zu_tun` | an | `projektierung-heute-zu-tun.md` | non | — | oui |
| `projektierung:hinweis_bearbeiten` | an | `projektierung-hinweis-bearbeiten.md` | non | — | oui |
| `projektierung:kasten_sipla` | an | `projektierung-kasten-sipla.md` | non | — | non |
| `projektierung:km_dreistellig` | an | `projektierung-km-dreistellig.md` | non | — | non |
| `projektierung:lageplan_haus_1117` | an | `projektierung-lageplan-haus-1117.md` | non | — | oui |
| `projektierung:lf_abschnitt1` | an | `projektierung-lf-abschnitt1.md` | non | — | oui |
| `projektierung:material_hausregeln` | an | `projektierung-material-hausregeln.md` | non | — | oui |
| `projektierung:neue_fassung` | an | `projektierung-neue-fassung.md` | non | — | oui |
| `projektierung:schichten_serie` | an | `projektierung-schichten-serie.md` | non | — | oui |
| `projektierung:unterschriften` | an | `projektierung-unterschriften.md` | non | — | oui |
| `pwa:neuladen_nur_fremder_build` | an | `pwa-neuladen-nur-fremder-build.md` | non | — | non |
| `state:fuelreq.chats` | absente | `eigen-eintrag-chats-autor.md` | non | — | non |
| `team:entwurf_je_person` | an | `team-entwurf-je-person.md` | non | — | non |
| `team:machat_glocke_gelesen_1121` | an | `team-machat-glocke-gelesen-1121.md` | non | — | non |
| `ui:plan_leer_neu_laden` | an | `ui-plan-leer-neu-laden.md` | non | — | non |
| `unterkunft:austritt_monat_zu` | an | `unterkunft-austritt-monat-zu.md` | non | — | non |
| `unterkunft:kaution_lohn_entscheid_1130` | an | `unterkunft-kaution-lohn-entscheid-1130.md` | oui | — | non |
| `unterkunft:melden_nur_mit_haus_1122` | an | `unterkunft-melden-nur-mit-haus-1122.md` | non | — | non |
| `unterkunft:problem_keine_dublette` | an | `unterkunft-problem-keine-dublette.md` | non | — | non |
| `unterkunft:schreibrechte` | an | `unterkunft-schreibrechte.md` | non | — | non |
| `unterkunft:zahlung_monat_fallback` | an | `unterkunft-zahlung-monat-fallback.md` | non | — | non |
| `v2:boot_auto_neu_laden` | absente | `boot-auto-neu-laden.md` | non | — | non |
| `vernetzung:entwurf_objekt_1217` | an | `vernetzung-entwurf-objekt-1217.md` | non | — | non |
| `vernetzung:luecken_geld_1217` | an | `vernetzung-luecken-1217.md` | oui | — | non |
| `vernetzung:luecken_komm_1217` | an | `vernetzung-luecken-1217.md` | oui | — | non |
| `vernetzung:luecken_ln_1217` | an | `vernetzung-luecken-1217.md` | oui | — | non |
| `vernetzung:luecken_netz_1217` | an | `vernetzung-luecken-1217.md` | oui | — | non |
| `vernetzung:luecken_notation_1217` | an | `vernetzung-luecken-1217.md` | oui | — | non |
| `vernetzung:luecken_plan_1217` | an | `vernetzung-luecken-1217.md` | oui | — | non |
| `vernetzung:luecken_projekte_1217` | an | `vernetzung-luecken-1217.md` | oui | — | non |
| `vernetzung:luecken_res_1217` | an | `vernetzung-luecken-1217.md` | oui | — | non |
| `vernetzung:luecken_terrain_1217` | an | `vernetzung-luecken-1217.md` | oui | — | non |
| `vernetzung:luecken_verw_1217` | an | `vernetzung-luecken-1217.md` | oui | — | non |
| `vernetzung:wirkung_netz_1217` | an | `vernetzung-wirkung-1217.md` | oui | — | non |
| `vernetzung:wirkung_notation_1217` | an | `vernetzung-wirkung-1217.md` | oui | — | non |
| `vernetzung:wirkung_projekte_1217` | absente | `vernetzung-wirkung-1217.md` | oui | — | non |
| `versions_tout:gezielt` | an | `versions-tout-gezielt.md` | non | — | non |
| `zeit:lohn_pause_deklariert_1122` | an | `zeit-lohn-pause-deklariert-1122.md` | non | — | non |
| `zeitbefund:zf06_restrisiken` | an | `zeitbefund-zf06-restrisiken.md` | non | — | non |
| `zwilling:material_warum_1213` | an | `zwilling-material-warum-1213.md` | non | — | non |

## RELIQUES PROD — clés du relevé prod ni lues par le code ni nommées par une fiche (533)

Relevé seulement : rien n'est retiré (décision COORD). « Lue » = méthode du manifeste (voir Méthode) ; une clé lue sous un autre nom, par un motif construit, ou seulement dans un fichier de paie (non ouvert) peut figurer ici.

| Clé | Prod |
|---|---|
| `anschlaege` | valeur "kv" |
| `antraege` | valeur "kv" |
| `antraege_daten_nur_ansicht` | an |
| `antraege_eigen_strikt` | an |
| `auth:einladung_tokenhash_1218` | an |
| `baustelle_adresse_nur_param` | an |
| `berliner_tag` | an |
| `boot_auto_neu_laden` | an |
| `buero` | valeur "kv" |
| `chat` | valeur "kv" |
| `chat:archiv_verrou` | an |
| `chat:bilanz` | valeur "server" |
| `chat_nebendaten` | an |
| `datei_kopf` | an |
| `datei_name_eindeutig` | an |
| `dateien` | valeur "dual" |
| `dateien_file` | valeur "dual" |
| `dateien_foto` | valeur "dual" |
| `diagnose:nicht_gelesen_magazine` | an |
| `dispoprofile_fremd_fest` | an |
| `dokumente:archiv` | an |
| `eigen_eintrag` | an |
| `eigen_eintrag.state:antraege` | an |
| `eigen_eintrag.state:fuelreq` | an |
| `eigen_eintrag.state:sonstige_antraege` | an |
| `eigen_lesen_viele` | an |
| `eigen_zeile` | an |
| `eigen_zeile.state:anwesen` | an |
| `eigen_zeile.state:conf` | an |
| `eigen_zeile.state:conf2` | an |
| `eigen_zeile.state:durchfuehrung` | an |
| `eigen_zeile.state:ist` | an |
| `eigen_zeile.state:msgs` | an |
| `eigen_zeile.state:psaq` | an |
| `eigen_zeile.state:verf` | an |
| `eigen_zeile.state:wa` | an |
| `einreichen_garde_ohne_claim` | an |
| `fahrgemeinschaft` | valeur "kv" |
| `fahrgemeinschaft_register_recht` | an |
| `fehler:lesefehler_kanal` | an |
| `finanzen` | valeur "kv" |
| `geld_sicht.doku` | an |
| `geld_sicht.material` | an |
| `geld_sicht.potenzial` | an |
| `geld_sicht.vorschuss` | an |
| `glocke_fremde_fest` | an |
| `inaktiv_ohne_identitaet` | an |
| `ist_ohne_schicht_zu` | an |
| `kaskade` | valeur "kv" |
| `kasten_kraftstoff_betrag` | an |
| `kraftstoff` | valeur "kv" |
| `kvs:akten` | valeur "tables" |
| `kvs:akten:seit` | valeur "2026-10-27 20:38:58.882684+00" |
| `kvs:antraege` | valeur "tables" |
| `kvs:antraege:seit` | valeur "2026-10-27 21:43:47.080962+00" |
| `kvs:bareme` | valeur "tables" |
| `kvs:bareme:seit` | valeur "2026-10-27 20:37:57.423644+00" |
| `kvs:bestaetigungen` | valeur "tables" |
| `kvs:bestaetigungen:seit` | valeur "2026-10-29 09:06:18.044563+00" |
| `kvs:bestaetigungen_v1` | valeur "tables" |
| `kvs:bestaetigungen_v1:seit` | valeur "2026-10-29 09:06:23.909034+00" |
| `kvs:chat` | valeur "tables" |
| `kvs:chat:seit` | valeur "2026-10-27 21:14:51.404461+00" |
| `kvs:dispomsgs:seit` | valeur "2026-10-27 21:15:16.691003+00" |
| `kvs:dispoprofile` | valeur "tables" |
| `kvs:dispoprofile:seit` | valeur "2026-10-27 20:38:46.148115+00" |
| `kvs:dokumentationen` | valeur "tables" |
| `kvs:dokumentationen:seit` | valeur "2026-10-27 20:39:10.953949+00" |
| `kvs:dokumentregister` | valeur "tables" |
| `kvs:dokumentregister:seit` | valeur "2026-10-27 20:38:09.759554+00" |
| `kvs:dokumentregister_zeiger` | valeur "tables" |
| `kvs:dokumentregister_zeiger:seit` | valeur "2026-10-27 20:38:21.701949+00" |
| `kvs:dossiers` | valeur "tables" |
| `kvs:dossiers:seit` | valeur "2026-10-27 20:39:23.677367+00" |
| `kvs:elkontrolle` | valeur "tables" |
| `kvs:elkontrolle:seit` | valeur "2026-10-27 21:16:42.292496+00" |
| `kvs:erinner` | valeur "tables" |
| `kvs:erinner:seit` | valeur "2026-10-27 21:43:21.780948+00" |
| `kvs:fuelreq` | valeur "tables" |
| `kvs:fuelreq:seit` | valeur "2026-10-29 08:18:14.551329+00" |
| `kvs:fuelwk` | valeur "tables" |
| `kvs:fuelwk:seit` | valeur "2026-10-27 21:17:32.27244+00" |
| `kvs:fuhrpark` | valeur "tables" |
| `kvs:fuhrpark:seit` | valeur "2026-10-29 08:18:28.478544+00" |
| `kvs:geo` | valeur "tables" |
| `kvs:geo:seit` | valeur "2026-10-27 20:37:18.639202+00" |
| `kvs:geoadr` | valeur "tables" |
| `kvs:geoadr:seit` | valeur "2026-10-27 20:37:32.984199+00" |
| `kvs:hinweise` | valeur "tables" |
| `kvs:hinweise:seit` | valeur "2026-10-27 20:39:36.079816+00" |
| `kvs:ist` | valeur "tables" |
| `kvs:ist:seit` | valeur "2026-10-27 21:17:20.294543+00" |
| `kvs:kaskaden` | valeur "tables" |
| `kvs:kaskaden:seit` | valeur "2026-10-29 09:06:35.76273+00" |
| `kvs:koordination` | valeur "tables" |
| `kvs:koordination:seit` | valeur "2026-10-27 20:39:48.409981+00" |
| `kvs:ln` | valeur "tables" |
| `kvs:ln:seit` | valeur "2026-10-27 21:16:29.940983+00" |
| `kvs:lnanfragen` | valeur "tables" |
| `kvs:lnanfragen:seit` | valeur "2026-10-27 21:16:17.977231+00" |
| `kvs:lohnabschluss` | valeur "tables" |
| `kvs:lohnabschluss:seit` | valeur "2026-10-29 08:34:10.807271+00" |
| `kvs:lohnklaerung` | valeur "tables" |
| `kvs:lohnklaerung:seit` | valeur "2026-10-29 08:34:23.022556+00" |
| `kvs:lohnkonfig` | valeur "tables" |
| `kvs:lohnkonfig:seit` | valeur "2026-10-29 08:34:17.225065+00" |
| `kvs:lohnkosten` | valeur "tables" |
| `kvs:lohnkosten:seit` | valeur "2026-10-29 08:34:29.057416+00" |
| `kvs:material` | valeur "tables" |
| `kvs:material:seit` | valeur "2026-10-29 09:06:29.797234+00" |
| `kvs:msgs` | valeur "tables" |
| `kvs:msgs:seit` | valeur "2026-10-27 21:15:03.915399+00" |
| `kvs:notation` | valeur "tables" |
| `kvs:notation:seit` | valeur "2026-10-29 08:18:08.520903+00" |
| `kvs:notifstatus` | valeur "tables" |
| `kvs:notifstatus:seit` | valeur "2026-10-27 21:15:41.822318+00" |
| `kvs:personalakte` | valeur "tables" |
| `kvs:personalakte:seit` | valeur "2026-10-27 21:43:34.712128+00" |
| `kvs:praesenz` | valeur "tables" |
| `kvs:praesenz:seit` | valeur "2026-10-27 21:15:29.253106+00" |
| `kvs:psaq` | valeur "tables" |
| `kvs:psaq:seit` | valeur "2026-10-27 21:16:05.98375+00" |
| `kvs:qualis` | valeur "tables" |
| `kvs:qualis:seit` | valeur "2026-10-27 20:38:34.046713+00" |
| `kvs:rechnreg` | valeur "tables" |
| `kvs:rechnreg:seit` | valeur "2026-10-27 20:40:00.50189+00" |
| `kvs:rechnungzuordnung` | valeur "tables" |
| `kvs:rechnungzuordnung:seit` | valeur "2026-10-27 20:40:12.850653+00" |
| `kvs:route` | valeur "tables" |
| `kvs:route:seit` | valeur "2026-10-27 20:37:45.308865+00" |
| `kvs:sentinelle` | valeur "tables" |
| `kvs:sentinelle:seit` | valeur "2026-10-29 08:18:21.75583+00" |
| `kvs:sonstige_antraege` | valeur "tables" |
| `kvs:sonstige_antraege:seit` | valeur "2026-10-27 21:43:59.277454+00" |
| `kvs:tankbelegzuordnung` | valeur "tables" |
| `kvs:tankbelegzuordnung:seit` | valeur "2026-10-29 09:53:37.876897+00" |
| `kvs:unterkunft_entscheidungen` | valeur "tables" |
| `kvs:unterkunft_entscheidungen:seit` | valeur "2026-10-27 21:17:44.842544+00" |
| `kvs:verf` | valeur "tables" |
| `kvs:verf:seit` | valeur "2026-10-27 21:17:07.316816+00" |
| `kvs:wa` | valeur "tables" |
| `kvs:wa:seit` | valeur "2026-10-27 21:15:53.834177+00" |
| `kvs:warueck` | valeur "tables" |
| `kvs:warueck:seit` | valeur "2026-10-27 21:16:54.619763+00" |
| `kvs:zeitbefunde` | valeur "tables" |
| `kvs:zeitbefunde:seit` | valeur "2026-10-29 08:26:47.548272+00" |
| `lies_zeile.abschluss` | an |
| `lies_zeile.admin_reset_audit` | an |
| `lies_zeile.akten` | an |
| `lies_zeile.anschlaege` | an |
| `lies_zeile.anschlag_lesungen` | an |
| `lies_zeile.antraege` | an |
| `lies_zeile.anwesen` | an |
| `lies_zeile.app_ui` | an |
| `lies_zeile.auditmappen` | an |
| `lies_zeile.aufgabenerinnerung` | an |
| `lies_zeile.aufgabenerinnerung_zurueck` | an |
| `lies_zeile.azkkorrektur` | an |
| `lies_zeile.bareme` | an |
| `lies_zeile.baustelle_delete_audit` | an |
| `lies_zeile.baustellenfotos` | an |
| `lies_zeile.baustellenfotos_papierkorb` | an |
| `lies_zeile.bestaetigungen` | an |
| `lies_zeile.bestaetigungen_v1` | an |
| `lies_zeile.brett` | an |
| `lies_zeile.brettack` | an |
| `lies_zeile.buero` | an |
| `lies_zeile.bueroabschluss` | an |
| `lies_zeile.buerokonfig` | an |
| `lies_zeile.chat` | an |
| `lies_zeile.dateien_archiv` | an |
| `lies_zeile.dateien_status` | an |
| `lies_zeile.datencenter` | an |
| `lies_zeile.dispomsgs` | an |
| `lies_zeile.dispoprofile` | an |
| `lies_zeile.distanzmatrix` | an |
| `lies_zeile.dokumentation_regeln` | an |
| `lies_zeile.dokumentationen` | an |
| `lies_zeile.dokumente` | an |
| `lies_zeile.dokumentkatalog` | an |
| `lies_zeile.dokumentregister` | an |
| `lies_zeile.dokumentregister_zeiger` | an |
| `lies_zeile.dossiers` | an |
| `lies_zeile.durchfuehrung` | an |
| `lies_zeile.elkontrolle` | an |
| `lies_zeile.erinner` | an |
| `lies_zeile.erloeszuordnung` | an |
| `lies_zeile.fahrgemeinschaft` | an |
| `lies_zeile.fahrgemeinschaft_papierkorb` | an |
| `lies_zeile.fahrgemeinschaft_probleme` | an |
| `lies_zeile.fahrgemeinschaft_regeln` | an |
| `lies_zeile.fahrgemeinschaft_vorschlaege` | an |
| `lies_zeile.fahrgemeinschaften` | an |
| `lies_zeile.finanzen` | an |
| `lies_zeile.fuelreq` | an |
| `lies_zeile.fuelwk` | an |
| `lies_zeile.fuhrpark` | an |
| `lies_zeile.hinweise` | an |
| `lies_zeile.ist` | an |
| `lies_zeile.kaskade_journal` | an |
| `lies_zeile.ketten` | an |
| `lies_zeile.koordination` | an |
| `lies_zeile.kundenkataloge` | an |
| `lies_zeile.lehren` | an |
| `lies_zeile.ln` | an |
| `lies_zeile.ln_postfach` | an |
| `lies_zeile.lnanfragen` | an |
| `lies_zeile.lnklaerung` | an |
| `lies_zeile.lohn` | an |
| `lies_zeile.lohnabschluss` | an |
| `lies_zeile.lohnexporte` | an |
| `lies_zeile.lohnfreigabe` | an |
| `lies_zeile.lohnklaerung` | an |
| `lies_zeile.lohnkonditionen` | an |
| `lies_zeile.lohnkonfig` | an |
| `lies_zeile.lohnkosten` | an |
| `lies_zeile.lohnsaetze` | an |
| `lies_zeile.lohnsonderfall` | an |
| `lies_zeile.material` | an |
| `lies_zeile.monatsabschluss` | an |
| `lies_zeile.msgs` | an |
| `lies_zeile.nachfassen` | an |
| `lies_zeile.nachtraege` | an |
| `lies_zeile.nachweis` | an |
| `lies_zeile.nichtkonformitaeten` | an |
| `lies_zeile.notation` | an |
| `lies_zeile.notifstatus` | an |
| `lies_zeile.notifv2` | an |
| `lies_zeile.personalakte` | an |
| `lies_zeile.planungsfaelle` | an |
| `lies_zeile.praesenz` | an |
| `lies_zeile.projekte` | an |
| `lies_zeile.psaq` | an |
| `lies_zeile.qm_freigaben` | an |
| `lies_zeile.qualis` | an |
| `lies_zeile.rechnreg` | an |
| `lies_zeile.rechnungzuordnung` | an |
| `lies_zeile.sakrakanal` | an |
| `lies_zeile.sentinelle` | an |
| `lies_zeile.showroom` | an |
| `lies_zeile.smart_bilanz` | an |
| `lies_zeile.sonstige_antraege` | an |
| `lies_zeile.stammdaten` | an |
| `lies_zeile.statistik` | an |
| `lies_zeile.statistik_befunde` | an |
| `lies_zeile.statistik_entscheidungen` | an |
| `lies_zeile.steuerfaelle` | an |
| `lies_zeile.tankbelegzuordnung` | an |
| `lies_zeile.unterkunft` | an |
| `lies_zeile.unterkunft_elmarke` | an |
| `lies_zeile.unterkunft_entscheidung_regeln` | an |
| `lies_zeile.unterkunft_entscheidungen` | an |
| `lies_zeile.unterkunft_regeln` | an |
| `lies_zeile.unterkunft_vertraege` | an |
| `lies_zeile.unterkunft_zahlungen` | an |
| `lies_zeile.unterkunft_zuordnungen` | an |
| `lies_zeile.verf` | an |
| `lies_zeile.verwaltung` | an |
| `lies_zeile.wa` | an |
| `lies_zeile.warueck` | an |
| `lies_zeile.woerterbuch` | an |
| `lies_zeile.zeitbefunde` | an |
| `ln` | valeur "kv" |
| `ln_einreichen_streng` | an |
| `ln_ma_digital` | aus |
| `lo_setzen_nur_schreiber` | an |
| `lohn` | valeur "tables" |
| `lohn.aussendienst_monatssperre` | an |
| `lohn.ma_uuid_eindeutig` | an |
| `lohn:abrechnung_fenster_nur_ok_1117` | an |
| `lohn:abrechnung_gilt_bestaetigt_1117` | an |
| `lohn:abrechnung_loeschen_glocke_1121` | an |
| `lohn:abrechnungen_gruppen` | an |
| `lohn:abzug_verfuegbar_alles_1117` | an |
| `lohn:abzug_verfuegbar_altformat` | an |
| `lohn:algo_okt_1114` | an |
| `lohn:audit_fix_1208` | an |
| `lohn:azk_journal_berlintag_1117` | an |
| `lohn:azk_kette_befund_1117` | an |
| `lohn:azk_lesefehler_sperre` | an |
| `lohn:azk_vormonat_grund_folgemonat` | an |
| `lohn:azk_vormonat_monat_zu` | an |
| `lohn:bestaetigt_ein_richter` | an |
| `lohn:brutto_hinweis` | an |
| `lohn:buero_arbeit_vor_urlaub_1117` | an |
| `lohn:buero_einsatz_rueckfrage_1114` | an |
| `lohn:buero_fixgehalt_unbezahlt` | an |
| `lohn:buero_freigabe_tueren` | an |
| `lohn:buero_kondition_datiert` | an |
| `lohn:buero_korrektur_uhr` | an |
| `lohn:buero_satz_ein_ort` | an |
| `lohn:bulletin_bis_heute` | an |
| `lohn:doppelzeile_einmal_1117` | an |
| `lohn:einstellungen` | an |
| `lohn:entscheide_1111_azk_konto` | an |
| `lohn:entscheide_1111_beginn_ende` | an |
| `lohn:entscheide_1111_lohngruppe_vertrag` | an |
| `lohn:entscheide_1111_nz6h` | an |
| `lohn:entscheide_1111_uhrzeit` | an |
| `lohn:entscheide_1111_vma999_okt` | an |
| `lohn:entscheide_1111_werkstudent_okt` | an |
| `lohn:export_gesamt_csv` | an |
| `lohn:feiertag_alteditor_kalender_1117` | an |
| `lohn:feiertag_im_urlaub_1117` | an |
| `lohn:feiertag_zusatz_behaelt_kalender_1117` | an |
| `lohn:freigabe_sperre_401_1122` | an |
| `lohn:freigabe_sperre_lesefehler` | an |
| `lohn:fuhrpark_abzug_glocke_1121` | an |
| `lohn:gilt_case_nach_plan_1119` | an |
| `lohn:glocken_nur_lohn` | an |
| `lohn:grundlohn_je_satz` | an |
| `lohn:gruppe_maid_1122` | an |
| `lohn:gutschrift_personentage` | an |
| `lohn:ist_gilt_bestaetigt_1117` | an |
| `lohn:klaerung_monat_real` | an |
| `lohn:krank_kette_feiertag_1117` | an |
| `lohn:ln_versionen_marke_1117` | an |
| `lohn:ln_versionen_uez_schutz_1117` | an |
| `lohn:lnw_bis_2400` | an |
| `lohn:lnw_zuschlaege_wie_paie` | an |
| `lohn:minijob_baustelle_mindest` | an |
| `lohn:minuten_seit_basis_berlin` | an |
| `lohn:monat_export_geldspalten_1117` | an |
| `lohn:monat_geteilt` | an |
| `lohn:monat_liste_lueckenlos_1118` | an |
| `lohn:nachtschicht_gestern_1117` | an |
| `lohn:nachweis_eigene_zeilen_1114` | an |
| `lohn:nachweis_feiertag_unbezahlte_schicht` | an |
| `lohn:nachweis_feiertag_vertrag_am` | an |
| `lohn:nachweis_pause_abrechnung_1117` | an |
| `lohn:nachweis_pause_gelebt` | an |
| `lohn:nachweis_pdf_azk_folgemonat` | an |
| `lohn:nachweis_verlauf_feiertage_berechnet` | an |
| `lohn:nachweis_zuschlag_vertrag_tag` | an |
| `lohn:netminutes_24h_null` | an |
| `lohn:pruef_vertrag_volumen` | an |
| `lohn:pruef_vorschuss_faellig` | an |
| `lohn:pruefassistent_mineurs` | an |
| `lohn:rentabilitaet_wie_paie` | an |
| `lohn:sammelruecknahme` | an |
| `lohn:segment_merken` | an |
| `lohn:uez_editor_sperre_1118` | an |
| `lohn:uez_je_tag` | an |
| `lohn:uez_wochentag_sperre_1118` | an |
| `lohn:urlaub_arbeit_mit_ist_1117` | an |
| `lohn:urlaub_kuerzung_ausblenden` | an |
| `lohn:urlaubsentgelt_nur_bezahlt` | an |
| `lohn:verlauf_jahr_monatssumme_1117` | an |
| `lohn:vertrag_verlauf_nachtrag` | an |
| `lohn:vertragwechsel_rueckwirkend` | an |
| `lohn:vma_regel_geschlossen` | an |
| `lohn:vws_zeile_eingabe_1121` | an |
| `lohn:wartezeit_krank_baustelle` | an |
| `lohn:wochenstunden_vertrag_am` | an |
| `lohn_grundlage_ausgleich` | an |
| `lohn_nachweis_festsatz_zeile` | an |
| `ma:heute_karte_lesung` | an |
| `ma:startpunkt_meldung_lesung` | an |
| `ma_wochen_index` | an |
| `mae:client` | an |
| `material` | valeur "kv" |
| `material_inventarfeld_recht` | an |
| `material_stueck_ganz` | an |
| `material_tagesnachricht_schreibrecht` | an |
| `material_teilannahme_fehlt` | an |
| `med_maske_nicht_direkt` | an |
| `monatsabschluss_ma_nur_status` | an |
| `nachrichten_nur_eigene` | an |
| `notation` | valeur "kv" |
| `notifications` | valeur "tables" |
| `notifications:kv` | aus |
| `nummern_server` | an |
| `offline_sensibel` | an |
| `paie_spiegel_nur_server` | an |
| `personal` | valeur "kv" |
| `personalakte_datei_folgt` | an |
| `pflichten:audit_fix_modA_1208` | an |
| `plan:nicht_gesendet_plan_am` | an |
| `planung` | valeur "tables" |
| `projekte:loeschen-nur-mit-nachtrag` | an |
| `projekte:marge-ohne-erloes` | an |
| `projekte:pdf-ohne-namen` | an |
| `rls_namensfang_fest` | an |
| `schreib_ohne_lesen` | valeur "refus" |
| `schreib_zeile.abschluss` | an |
| `schreib_zeile.admin_reset_audit` | an |
| `schreib_zeile.akten` | an |
| `schreib_zeile.anschlaege` | an |
| `schreib_zeile.anschlag_lesungen` | an |
| `schreib_zeile.antraege` | an |
| `schreib_zeile.anwesen` | an |
| `schreib_zeile.app_ui` | an |
| `schreib_zeile.auditmappen` | an |
| `schreib_zeile.aufgabenerinnerung` | an |
| `schreib_zeile.aufgabenerinnerung_zurueck` | an |
| `schreib_zeile.azkkorrektur` | an |
| `schreib_zeile.bareme` | an |
| `schreib_zeile.baustelle_delete_audit` | an |
| `schreib_zeile.baustellenfotos` | an |
| `schreib_zeile.baustellenfotos_papierkorb` | an |
| `schreib_zeile.bestaetigungen` | an |
| `schreib_zeile.bestaetigungen_v1` | an |
| `schreib_zeile.brett` | an |
| `schreib_zeile.brettack` | an |
| `schreib_zeile.buero` | an |
| `schreib_zeile.bueroabschluss` | an |
| `schreib_zeile.buerokonfig` | an |
| `schreib_zeile.chat` | an |
| `schreib_zeile.chatindex` | an |
| `schreib_zeile.dateien_archiv` | an |
| `schreib_zeile.dateien_status` | an |
| `schreib_zeile.datencenter` | an |
| `schreib_zeile.dispomsgs` | an |
| `schreib_zeile.dispoprofile` | an |
| `schreib_zeile.distanzmatrix` | an |
| `schreib_zeile.dokumentation_regeln` | an |
| `schreib_zeile.dokumentationen` | an |
| `schreib_zeile.dokumente` | an |
| `schreib_zeile.dokumentkatalog` | an |
| `schreib_zeile.dokumentregister` | an |
| `schreib_zeile.dokumentregister_zeiger` | an |
| `schreib_zeile.dossiers` | an |
| `schreib_zeile.durchfuehrung` | an |
| `schreib_zeile.elkontrolle` | an |
| `schreib_zeile.erinner` | an |
| `schreib_zeile.erloeszuordnung` | an |
| `schreib_zeile.fahrgemeinschaft` | an |
| `schreib_zeile.fahrgemeinschaft_papierkorb` | an |
| `schreib_zeile.fahrgemeinschaft_probleme` | an |
| `schreib_zeile.fahrgemeinschaft_regeln` | an |
| `schreib_zeile.fahrgemeinschaft_vorschlaege` | an |
| `schreib_zeile.fahrgemeinschaften` | an |
| `schreib_zeile.fileindex` | an |
| `schreib_zeile.finanzen` | an |
| `schreib_zeile.fuelreq` | an |
| `schreib_zeile.fuelwk` | an |
| `schreib_zeile.fuhrpark` | an |
| `schreib_zeile.hinweise` | an |
| `schreib_zeile.ist` | an |
| `schreib_zeile.kaskade_journal` | an |
| `schreib_zeile.ketten` | an |
| `schreib_zeile.koordination` | an |
| `schreib_zeile.kundenkataloge` | an |
| `schreib_zeile.lehren` | an |
| `schreib_zeile.ln` | an |
| `schreib_zeile.ln_postfach` | an |
| `schreib_zeile.lnanfragen` | an |
| `schreib_zeile.lnklaerung` | an |
| `schreib_zeile.lohn` | an |
| `schreib_zeile.lohnabschluss` | an |
| `schreib_zeile.lohnexporte` | an |
| `schreib_zeile.lohnfreigabe` | an |
| `schreib_zeile.lohnklaerung` | an |
| `schreib_zeile.lohnkonditionen` | an |
| `schreib_zeile.lohnkonfig` | an |
| `schreib_zeile.lohnkosten` | an |
| `schreib_zeile.lohnsaetze` | an |
| `schreib_zeile.lohnsonderfall` | an |
| `schreib_zeile.material` | an |
| `schreib_zeile.monatsabschluss` | an |
| `schreib_zeile.msgs` | an |
| `schreib_zeile.nachfassen` | an |
| `schreib_zeile.nachtraege` | an |
| `schreib_zeile.nachweis` | an |
| `schreib_zeile.nichtkonformitaeten` | an |
| `schreib_zeile.notation` | an |
| `schreib_zeile.notifstatus` | an |
| `schreib_zeile.notifv2` | an |
| `schreib_zeile.personalakte` | an |
| `schreib_zeile.plan_index` | an |
| `schreib_zeile.plan_week` | an |
| `schreib_zeile.planungsfaelle` | an |
| `schreib_zeile.praesenz` | an |
| `schreib_zeile.projekte` | an |
| `schreib_zeile.psaq` | an |
| `schreib_zeile.qm_freigaben` | an |
| `schreib_zeile.qualis` | an |
| `schreib_zeile.rechnreg` | an |
| `schreib_zeile.rechnungzuordnung` | an |
| `schreib_zeile.sakrakanal` | an |
| `schreib_zeile.sentinelle` | an |
| `schreib_zeile.showroom` | an |
| `schreib_zeile.smart_bilanz` | an |
| `schreib_zeile.sonstige_antraege` | an |
| `schreib_zeile.stammdaten` | an |
| `schreib_zeile.statistik` | an |
| `schreib_zeile.statistik_befunde` | an |
| `schreib_zeile.statistik_entscheidungen` | an |
| `schreib_zeile.steuerfaelle` | an |
| `schreib_zeile.tankbelegzuordnung` | an |
| `schreib_zeile.unterkunft` | an |
| `schreib_zeile.unterkunft_elmarke` | an |
| `schreib_zeile.unterkunft_entscheidung_regeln` | an |
| `schreib_zeile.unterkunft_entscheidungen` | an |
| `schreib_zeile.unterkunft_regeln` | an |
| `schreib_zeile.unterkunft_vertraege` | an |
| `schreib_zeile.unterkunft_zahlungen` | an |
| `schreib_zeile.unterkunft_zuordnungen` | an |
| `schreib_zeile.verf` | an |
| `schreib_zeile.verwaltung` | an |
| `schreib_zeile.wa` | an |
| `schreib_zeile.warueck` | an |
| `schreib_zeile.woerterbuch` | an |
| `schreib_zeile.zeitbefunde` | an |
| `sicherung` | valeur "kv" |
| `stammdaten_ma_fremd_ohne` | an |
| `start_wache_netz_tot` | an |
| `stunden_ohne_plan_write` | an |
| `tagesbericht:netz_austritt` | an |
| `tagesbericht:netz_baustelle_abgeschlossen` | an |
| `tagesbericht:netz_bussgeld` | an |
| `tagesbericht:netz_projektierung_geprueft` | an |
| `tagesbericht:netz_rechnung_bezahlt` | an |
| `tagesbericht:netz_rechnung_storno` | an |
| `tagesbericht:netz_rechnung_ueberfaellig` | an |
| `tagesbericht:netz_rueckgabe_mangel` | an |
| `tagesbericht:netz_tuev` | an |
| `tagesbericht:netz_versicherung` | an |
| `tagesbericht:netz_wartung` | an |
| `tuer_nachtschicht_ende` | an |
| `ui:ln_zentrale_premium` | an |
| `ui:teamdispo_premium_anforderung` | an |
| `ui:teamdispo_premium_antraege` | an |
| `ui:teamdispo_premium_aufgaben` | an |
| `ui:teamdispo_premium_basis` | an |
| `ui:teamdispo_premium_chats` | an |
| `ui:teamdispo_premium_meldungen` | an |
| `ui:teamdispo_premium_postfach` | an |
| `unterkunft` | valeur "kv" |
| `verlauf` | valeur "tables" |
| `verlauf_richtigstellung_recht` | an |
| `verwaltung` | valeur "tables" |
| `zwilling:lohn_pruefung_1213` | an |

## Fiches sans clé identifiable dans le titre (65)

`assets-ohne-luecke.md` · `berliner-tag.md` · `bestaetigung-umbenennen-warueck-verwaltung.md` · `boot-auto-neu-laden.md` · `c15-e19-01-chat-abteilung-schreiben.md` · `c15-e21-entscheiden.md` · `chat-nebendaten.md` · `datei-kopf.md` · `datum-streng.md` · `dispo-import-alias-aus-daten.md` · `dokumente-work-mem-1216.md` · `duplikat-nach-speichern.md` · `edge-backfill-streng.md` · `eigen-eintrag.md` · `eigen-lesen-viele.md` · `eigen-zeile.md` · `einfuegen-nur-lesbar.md` · `f2-gruppe8-lohn-buero.md` · `f2.md` · `fahrgemeinschaft-register-recht.md` · `fautes-serveur-1112.md` · `feld-merge.md` · `fuhrpark-fahrzeug-akte-lot2-plan.md` · `gate-sweep-refus-am-zustand-1122.md` · `geld-sicht.md` · `hotfix-dark-inline-1112.md` · `kasten-kraftstoff-betrag.md` · `konto-gueltig.md` · `ln-ma-digital.md` · `ln-mail-einrichtung-1204.md` · `lo-setzen-nur-schreiber.md` · `lot-l-antraege-eigen-strikt.md` · `lot-l-sicherheit.md` · `ma_wochen_index.md` · `material-inventarfeld-recht.md` · `material-tagesnachricht-schreibrecht.md` · `material-teilannahme-fehlt.md` · `nummern-server.md` · `offline-sensibel.md` · `pflichten-audit-fix-modA-1208.md` · `plansperre-ecran-avant-allumage.md` · `planspiel-montagen-1218.md` · `planspiel-zeit-1218.md` · `projekte-loeschen-nur-mit-nachtrag.md` · `projekte-revue-1111.md` · `rechte-ma-eigene.md` · `rechte-nur-aktives-profil.md` · `rechte-rt-sitzung.md` · `rouges-1202.md` · `schreib-ohne-lesen.md` · `schreib-quittung.md` · `spiegel-nur-trigger.md` · `staging-pruefung-of2-of3.md` · `start_wache_netz_tot.md` · `tuer-nachtschicht-ende.md` · `umzug-kern.md` · `umzug-u5.md` · `umzug-u6.md` · `umzug-u7.md` · `umzug-u8.md` · `umzug-u9.md` · `vertrag-komma.md` · `zeile-lesen.md` · `zeitbefund-ba03-abzb1.md` · `zeitbefund-ba03-l25.md`

## Fiches au nom de paie, non lues (105)

`lohn-abrechnung-fenster-nur-ok-1117.md` · `lohn-abrechnung-gilt-bestaetigt-1117.md` · `lohn-abrechnung-loeschen-glocke-1121.md` · `lohn-abrechnung-nur-lohn.md` · `lohn-abrechnungen-gruppen.md` · `lohn-abschluss-journal-nur-anfuegen.md` · `lohn-abzug-folgemonat.md` · `lohn-abzug-verfuegbar-alles-1117.md` · `lohn-abzug-vorschuss-monat.md` · `lohn-algo-okt-1114.md` · `lohn-audit-fix-1208.md` · `lohn-aussendienst-monatssperre.md` · `lohn-austritt-urlaubsabgeltung-1130.md` · `lohn-azk-journal-berlintag-1117.md` · `lohn-azk-kette-befund-1117.md` · `lohn-ba03-l04.md` · `lohn-ba03-l11.md` · `lohn-ba03-l14-l15.md` · `lohn-ba03-l17.md` · `lohn-bestaetigt-ein-richter.md` · `lohn-brutto-hinweis.md` · `lohn-buero-arbeit-vor-urlaub-1117.md` · `lohn-buero-einsatz-rueckfrage-1114.md` · `lohn-buero-fixgehalt-unbezahlt.md` · `lohn-buero-satz-ein-ort.md` · `lohn-buero-ueberlappung-server.md` · `lohn-bulletin-bis-heute.md` · `lohn-c-lohn1-1111.md` · `lohn-doppelzeile-einmal-1117.md` · `lohn-einstellungen.md` · `lohn-entscheide-1111.md` · `lohn-export-gesamt-csv.md` · `lohn-feiertag-alteditor-kalender-1117.md` · `lohn-feiertag-arbeitsort.md` · `lohn-feiertag-im-urlaub-1117.md` · `lohn-feiertag-stundengenau.md` · `lohn-feiertag-zusatz-behaelt-kalender-1117.md` · `lohn-freigabe-monat-garde.md` · `lohn-freigabe-sperre-401-1122.md` · `lohn-fuhrpark-abzug-glocke-1121.md` · `lohn-fz-beginn-plantag-1117.md` · `lohn-fz-ganze-schicht-okt-1117.md` · `lohn-gilt-case-nach-plan-1119.md` · `lohn-glocken-nur-lohn.md` · `lohn-grundlage-ausgleich.md` · `lohn-grundlohn-je-satz.md` · `lohn-gruppe-maid-1122-releve-noms.md` · `lohn-gruppe-maid-1122.md` · `lohn-gutschrift-personentage.md` · `lohn-ist-durchfuehrung-schreiben-1118.md` · `lohn-ist-gilt-bestaetigt-1117.md` · `lohn-ist-schritte-schreiben-1117.md` · `lohn-klaerung-monat-real.md` · `lohn-krank-kette-feiertag-1117.md` · `lohn-ln-versionen-marke-1117.md` · `lohn-ln-versionen-uez-schutz-1117.md` · `lohn-lnw-bis-2400.md` · `lohn-lnw-zuschlaege-wie-paie.md` · `lohn-ma-uuid-eindeutig.md` · `lohn-minijob-baustelle-mindest.md` · `lohn-minuten-seit-basis-berlin.md` · `lohn-monat-export-geldspalten-1117.md` · `lohn-monat-geschlossen-serveur.md` · `lohn-monat-geteilt.md` · `lohn-monat-liste-lueckenlos-1118.md` · `lohn-monat-schluessel-zuerst.md` · `lohn-monat-zu-antraege-1118.md` · `lohn-monat-zu-conf2-durchfuehrung-1118.md` · `lohn-monatsabschluss-garde.md` · `lohn-nachtschicht-gestern-1117.md` · `lohn-nachweis-eigene-zeilen-1114.md` · `lohn-nachweis-festsatz-zeile.md` · `lohn-nachweis-pause-abrechnung-1117.md` · `lohn-netminutes-24h-null.md` · `lohn-nz-ohne-pause-1117.md` · `lohn-ohne-pause-schicht.md` · `lohn-pruef-vorschuss-faellig.md` · `lohn-pruefassistent-mineurs.md` · `lohn-rentabilitaet-wie-paie.md` · `lohn-revue-lib.md` · `lohn-sakra-abrechnung-knapp-1118.md` · `lohn-sakra-zeitbefunde-server-1118.md` · `lohn-segment-merken.md` · `lohn-sperre-failclosed.md` · `lohn-teamleiter-lesen.md` · `lohn-toggleab-garde-1119.md` · `lohn-uez-editor-sperre-1118.md` · `lohn-uez-je-tag.md` · `lohn-uez-wochentag-sperre-1118.md` · `lohn-urlaub-arbeit-mit-ist-1117.md` · `lohn-urlaub-feiertage-einstellungen-1128.md` · `lohn-urlaub-kuerzung-ausblenden.md` · `lohn-urlaub-kuerzung-entscheidung.md` · `lohn-urlaub-mois-clos-fige-1128.md` · `lohn-urlaub-ohne-vertrag-unbezahlt.md` · `lohn-urlaub-regel-tage.md` · `lohn-urlaub-regel.md` · `lohn-verlauf-jahr-monatssumme-1117.md` · `lohn-vertrag-verlauf-nachtrag.md` · `lohn-vertragwechsel-rueckwirkend.md` · `lohn-vws-zeile-eingabe-1121.md` · `lohn-wartezeit-krank-baustelle.md` · `lohn-zb-fremd-schreiben-1118.md` · `lohn-zb-ma-id-1118.md` · `lohn-zb-team-nur-sakra-1119.md`
