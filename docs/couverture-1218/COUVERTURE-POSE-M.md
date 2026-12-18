# Couverture des clés par les bancs — pose m (C24, 18.12.2026)

Généré par `node scripts/couverture-1218/cles.mjs --alle` sur `reprise/pose-1218-m` @01d6ccb576, plus les sept bancs chromium
ajoutés par `reprise/c-couverture-1218`. Les règles de jugement sont écrites en tête du script : clé ← fiche `docs/schalter` ; un banc
touche une clé s'il l'écrit ou importe son porteur.
- **(a)** : un banc qui dit l'octet ou l'identité clé AUS.
- **(b)** : un banc qui pose « an » ou dit AN.
- **(c)** : un banc chromium ou browser qui touche la clé, ou qui rend un module du dossier de son porteur.

**Ce que le tableau dit, et ce qu'il ne dit pas** : il dit qu'un banc est **présent**, pas qu'il est vert ni qu'il est bon.
La règle (c) « même dossier » est large : elle prouve qu'un rendu chromium de l'écran existe, pas forcément avec la clé AN.

**Résultat** :
- **Les 107 clés de la pose m** : (a) 0 trou, (b) 0 trou, **(c) 0 trou**.
- **Clés de `allumage-pose-m.md`** (les premières allumées, préfixes concept/fix) : 0 trou, gardé par
  `scripts/couverture-1218/cles.test.mjs` ①.
- **Hors de ce relevé** (préfixes demandés : concept, fix, planspiel, stammdaten) : les clés `hotfix:*`, `v2audit:*`,
  `vernetzung:*`, `perf:*`… Par exemple `v2audit:g6_wohnort_1218`, `v2audit:g3_messung_1218` et `vernetzung:pont_1218` de la pose
  m : leurs bancs pglite existent (fiches), mais ils ne sont pas jugés ici.

## Les sept bancs chromium écrits pour fermer (c)

Chacun passe 2/2 (largeurs 390 et 1280) en UTC et en Europe/Berlin ; dans chacun : 0 requête réseau, 0 erreur de page,
pas de défilement en largeur. Données inventées, aucun nom réel.

| Clé | Banc | Ce qu'il voit dans le navigateur |
|-----|------|----------------------------------|
| `concept:v2_ausfuehrung_1218`, `concept:v2_audit_19_1218` | `src/modules/v2/ansicht/ausfuehrung/__tests__/ausfuehrung-audit19-1218-chromium.test.js` | les trois lignes d'audit ajoutées à la ligne méta ; sans elles, le même écran |
| `concept:v2_bedingungen_libell_1218` | `src/modules/v2/ansicht/bedingungen/__tests__/bedingungen-libell-1218-chromium.test.js` | « 107 Std. nach Ursache » ; « Betroffene Schichten » ouvre et ferme l'abgleich |
| `fix:ma_suche_ersatz_1218` | `src/modules/ma-suche/__tests__/ma-suche-ersatz-1218-chromium.test.js` | AUS et « aus » : la recherche d'hier (« Nichts gefunden. ») ; AN : l'écran de remplacement reçoit ses props |
| `fix:planungspanel_1218` | `src/modules/einsatzsteuerung/__tests__/planungspanel-1218-chromium.test.js` | « Alle übernehmen » : AN s'arrête au premier refus et dit « Angehalten: 1 / 3 übernommen. » ; AUS : les trois partent, aucun message (390 : par le tiroir) |
| `concept:lv_waechter_1214` | `src/__tests__/concept-lv-waechter-1214/lv-waechter-1218-chromium.test.js` | PflichtenDeckung : même DOM à l'octet AN/AUS ; AN seul envoie UN zwilling_fakten_melden, sans nom ni pièce |
| `concept:plan_unterkunft_1214` | `src/__tests__/manque-1214/plan-unterkunft-1218-chromium.test.js` | ligne « Plan senden » : AN ajoute la seule puce « ⚠ 2 Personen weit weg ohne Unterkunft », qui tient dans la largeur ; AUS : la ligne d'hier |
| `stammdaten:start_suche` | `src/modules/koordination/__tests__/f1-stamm-start-suche-1218-chromium.test.js` | Stammdaten (par l'hôte) : AN s'ouvre sur la personne (1 / 3), « Suche leeren » rend les trois ; AUS et « aus » : la liste entière |

**Remarques d'environnement** :
- Les bancs `fix:planungspanel_1218`, `concept:lv_waechter_1214`, `concept:plan_unterkunft_1214` et `stammdaten:start_suche` ont
  leur propre assemblage rolldown, avec un greffon qui remplace un module **pour la scène seulement** (`wochenVorschlag.js` par
  trois lignes fixes, `src/supabase.js` par un client muet ou qui note les rpc) ; aucun fichier source n'est touché.
- `stammdaten:start_suche` : l'assemblage d'un seul morceau (`einSkript`, iife) de tout l'hôte appelle `init_storage` avant de
  le définir (« init_storage is not a function »). Le banc existant `src/__tests__/anciens-39/a1-stamm-konten-404.test.js`
  tombe sur la même erreur sur cette base (3/3 rouges, `window.__start is not a function`). Le nouveau banc assemble en ESM
  découpé et sert les morceaux à la page depuis une origine fictive ; a1 n'est pas modifié.

## Tableau complet (107 clés)

| Clé | (a) AUS = octet | (b) AN | (c) chromium | bancs | fiche |
|-----|-----------------|--------|--------------|-------|-------|
| `concept:ablaeufe_v2_1216` | oui (12) | oui (11) | sans écran | 12 | docs/schalter/concept-ablaeufe-v2-1216.md |
| `concept:band_premium_reste_1214` | oui (2) | oui (2) | oui (10) | 2 | docs/schalter/concept-band-premium-reste-1214.md |
| `concept:dispo_nach_stunden_1214` | oui (1) | oui (1) | oui (2) | 1 | docs/schalter/concept-dispo-nach-stunden-1214.md |
| `concept:faden_premium_1214` | oui (1) | oui (1) | oui (2) | 1 | docs/schalter/concept-faden-premium-1214.md |
| `concept:impakt_vor_speichern_1214` | oui (14) | oui (15) | oui (3) | 16 | docs/schalter/concept-impakt-vor-speichern-1214.md |
| `concept:jumeau_ablaeufe_1216` | oui (6) | oui (6) | sans écran | 6 | docs/schalter/concept-jumeau-ablaeufe-1216.md |
| `concept:kette_im_leitstand_1214` | oui (3) | oui (4) | oui (5) | 4 | docs/schalter/concept-kette-im-leitstand-1214.md |
| `concept:konto_ohne_akte_1214` | oui (1) | oui (2) | sans écran | 2 | docs/schalter/concept-konto-ohne-akte-1214.md |
| `concept:leitstand_kette_reste_1214` | oui (7) | oui (7) | oui (4) | 7 | docs/schalter/concept-leitstand-kette-reste-1214.md |
| `concept:lv_waechter_1214` | oui (2) | oui (2) | oui (1) | 2 | docs/schalter/concept-lv-waechter-1214.md |
| `concept:plan_unterkunft_1214` | oui (2) | oui (2) | oui (1) | 2 | docs/schalter/concept-plan-unterkunft-1214.md |
| `concept:planspiel_1215` | oui (20) | oui (17) | oui (1) | 21 | docs/schalter/concept-planspiel-1215.md |
| `concept:signale_v2_1216` | oui (11) | oui (12) | sans écran | 14 | docs/schalter/concept-signale-v2-1216.md |
| `concept:v2_assistent_1218` | oui (9) | oui (9) | oui (3) | 10 | docs/schalter/concept-v2-assistent-1218.md |
| `concept:v2_audit16_1218` | oui (1) | oui (1) | sans écran | 1 | docs/schalter/concept-v2-audit16-1218.md |
| `concept:v2_audit_19_1218` | oui (4) | oui (3) | oui (1) | 4 | docs/schalter/concept-v2-audit-19-1218.md |
| `concept:v2_audit_terrain_1218` | oui (2) | oui (2) | sans écran | 2 | docs/schalter/concept-v2-audit-terrain-1218.md |
| `concept:v2_audit_zwilling_1218` | oui (5) | oui (5) | oui (4) | 5 | docs/schalter/concept-v2-audit-zwilling-1218.md |
| `concept:v2_ausfuehrung_1216` | oui (3) | oui (4) | sans écran | 5 | docs/schalter/concept-v2-ausfuehrung-1216.md |
| `concept:v2_ausfuehrung_1218` | oui (10) | oui (8) | oui (1) | 11 | docs/schalter/concept-v2-ausfuehrung-1218.md |
| `concept:v2_bedingungen_libell_1218` | oui (2) | oui (2) | oui (1) | 2 | docs/schalter/concept-v2-bedingungen-libell-1218.md |
| `concept:v2_befund_l2_1218` | oui (3) | oui (3) | sans écran | 3 | docs/schalter/concept-v2-befund-l2-1218.md |
| `concept:v2_dossier_1216` | oui (1) | oui (1) | sans écran | 1 | docs/schalter/concept-v2-dossier-1216.md |
| `concept:v2_dossier_1218` | oui (10) | oui (9) | sans écran | 10 | docs/schalter/concept-v2-dossier-1218.md |
| `concept:v2_echte_daten_1217` | oui (17) | oui (19) | oui (5) | 22 | docs/schalter/concept-v2-echte-daten-1217.md |
| `concept:v2_ecran_dossier_1217` | oui (17) | oui (22) | sans écran | 22 | docs/schalter/concept-v2-ecran-dossier-1217.md |
| `concept:v2_ecran_krise_1217` | oui (17) | oui (23) | oui (16) | 23 | docs/schalter/concept-v2-ecran-krise-1217.md |
| `concept:v2_ecran_lage_1217` | oui (18) | oui (24) | oui (17) | 24 | docs/schalter/concept-v2-ecran-lage-1217.md |
| `concept:v2_ecran_lage_voll_1218` | oui (4) | oui (6) | oui (3) | 6 | docs/schalter/concept-v2-ecran-lage-voll-1218.md |
| `concept:v2_ecran_modi_1218` | oui (4) | oui (6) | oui (4) | 6 | docs/schalter/concept-v2-ecran-modi-1218.md |
| `concept:v2_ecran_mz_1217` | oui (3) | oui (3) | oui (1) | 3 | docs/schalter/concept-v2-ecran-mz-1217.md |
| `concept:v2_ecran_selbst_1217` | oui (18) | oui (19) | oui (15) | 20 | docs/schalter/concept-v2-ecran-selbst-1217.md |
| `concept:v2_ecran_stadt_1217` | oui (13) | oui (14) | oui (15) | 14 | docs/schalter/concept-v2-ecran-stadt-1217.md |
| `concept:v2_ecran_steuerung_1218` | oui (4) | oui (6) | oui (4) | 6 | docs/schalter/concept-v2-ecran-steuerung-1218.md |
| `concept:v2_ecran_szenarien_1218` | oui (5) | oui (7) | oui (4) | 7 | docs/schalter/concept-v2-ecran-szenarien-1218.md |
| `concept:v2_ecran_terrain_1217` | oui (1) | oui (3) | oui (3) | 3 | docs/schalter/concept-v2-ecran-terrain-1217.md |
| `concept:v2_ecran_vergleich_1217` | oui (16) | oui (20) | oui (15) | 20 | docs/schalter/concept-v2-ecran-vergleich-1217.md |
| `concept:v2_ecran_wochenplan_1217` | oui (17) | oui (21) | oui (15) | 21 | docs/schalter/concept-v2-ecran-wochenplan-1217.md |
| `concept:v2_ereignisse_r10_1218` | oui (3) | oui (3) | sans écran | 3 | docs/schalter/concept-v2-ereignisse-r10-1218.md |
| `concept:v2_ergebnis_1218` | oui (2) | oui (4) | oui (2) | 4 | docs/schalter/concept-v2-ergebnis-1218.md |
| `concept:v2_erinnerung_sofort_1218` | oui (2) | oui (2) | sans écran | 2 | docs/schalter/concept-v2-erinnerung-sofort-1218.md |
| `concept:v2_krise_finition_1218` | oui (1) | oui (2) | oui (5) | 2 | docs/schalter/concept-v2-krise-finition-1218.md |
| `concept:v2_krise_voll_1218` | oui (3) | oui (6) | oui (4) | 6 | docs/schalter/concept-v2-krise-voll-1218.md |
| `concept:v2_lage_gesten_1218` | oui (1) | oui (2) | oui (1) | 2 | docs/schalter/concept-v2-lage-gesten-1218.md |
| `concept:v2_lage_kopf_details_1218` | oui (1) | oui (2) | oui (1) | 2 | docs/schalter/concept-v2-lage-kopf-details-1218.md |
| `concept:v2_libellen_1218` | oui (5) | oui (5) | oui (2) | 5 | docs/schalter/concept-v2-libellen-1218.md |
| `concept:v2_modell_1218` | oui (2) | oui (2) | sans écran | 2 | docs/schalter/concept-v2-modell-1218.md |
| `concept:v2_personal_1216` | oui (8) | oui (6) | sans écran | 12 | docs/schalter/concept-v2-personal-1216.md |
| `concept:v2_pilot_1218` | oui (1) | oui (1) | sans écran | 1 | docs/schalter/concept-v2-pilot-1218.md |
| `concept:v2_propagation_1216` | oui (5) | oui (3) | sans écran | 5 | docs/schalter/concept-v2-propagation-1216.md |
| `concept:v2_quellen_1218` | oui (3) | oui (3) | oui (1) | 3 | docs/schalter/concept-v2-quellen-1218.md |
| `concept:v2_quellen_zeit_1218` | oui (1) | oui (1) | oui (3) | 1 | docs/schalter/concept-v2-quellen-zeit-1218.md |
| `concept:v2_resilienz_1216` | oui (2) | oui (1) | sans écran | 3 | docs/schalter/concept-v2-resilienz-1216.md |
| `concept:v2_ressourcen_1216` | oui (4) | oui (1) | sans écran | 4 | docs/schalter/concept-v2-ressourcen-1216.md |
| `concept:v2_selbst_faelle_1217` | oui (5) | oui (6) | oui (15) | 6 | docs/schalter/concept-v2-selbst-faelle-1217.md |
| `concept:v2_signal_zustaende_1218` | oui (12) | oui (9) | oui (3) | 15 | docs/schalter/concept-v2-signal-zustaende-1218.md |
| `concept:v2_signale_1218` | oui (9) | oui (9) | sans écran | 10 | docs/schalter/concept-v2-signale-1218.md |
| `concept:v2_szenario_1216` | oui (2) | oui (1) | sans écran | 2 | docs/schalter/concept-v2-szenario-1216.md |
| `concept:v2_terrain_l1_1218` | oui (1) | oui (1) | sans écran | 1 | docs/schalter/concept-v2-terrain-l1-1218.md |
| `concept:v2_ueberwachung_1218` | oui (3) | oui (3) | oui (1) | 3 | docs/schalter/concept-v2-ueberwachung-1218.md |
| `concept:v2_vergleich_tranche_1218` | oui (1) | oui (2) | oui (1) | 2 | docs/schalter/concept-v2-vergleich-tranche-1218.md |
| `concept:v2_warum_1218` | oui (8) | oui (9) | oui (1) | 9 | docs/schalter/concept-v2-warum-1218.md |
| `concept:v2_ziel_1216` | oui (4) | oui (2) | sans écran | 4 | docs/schalter/concept-v2-ziel-1216.md |
| `concept:v2_zwilling_echt_1218` | oui (6) | oui (6) | sans écran | 6 | docs/schalter/concept-v2-zwilling-echt-1218.md |
| `concept:v2_zwilling_suite_1218` | oui (5) | oui (6) | oui (4) | 6 | docs/schalter/concept-v2-zwilling-suite-1218.md |
| `concept:verhalten_rest_1214` | oui (3) | oui (3) | oui (3) | 3 | docs/schalter/concept-verhalten-rest-1214.md |
| `concept:vernetzung_1217` | oui (53) | oui (48) | sans écran | 64 | docs/schalter/concept-vernetzung-1217.md |
| `concept:zeitbefund_ln_1214` | oui (2) | oui (2) | oui (1) | 2 | docs/schalter/concept-zeitbefund-ln-1214.md |
| `concept:ziel_hebel_klick_1214` | oui (1) | oui (1) | sans écran | 1 | docs/schalter/concept-ziel-hebel-klick-1214.md |
| `fix:abschluss_ln_dokumente_1213` | oui (1) | oui (1) | sans écran | 1 | docs/schalter/fix-abschluss-ln-dokumente-1213.md |
| `fix:abwesenheit_fremd_maid_1218` | oui (2) | oui (2) | oui (1) | 2 | docs/schalter/fix-abwesenheit-fremd-maid-1218.md |
| `fix:eine_abwesenheit_1217` | oui (1) | oui (1) | sans écran | 1 | docs/schalter/fix-eine-abwesenheit-1217.md |
| `fix:glocke_prioritaet_zusage_au_1213` | oui (2) | oui (2) | sans écran | 2 | docs/schalter/fix-glocke-prioritaet-zusage-au-1213.md |
| `fix:kein_falscher_null_1213` | oui (1) | oui (1) | oui (71) | 1 | docs/schalter/fix-kein-falscher-null-1213.md |
| `fix:ks_glocken_badge_1213` | oui (83) | oui (21) | sans écran | 138 | docs/schalter/fix-ks-glocken-badge-1213.md |
| `fix:leser_akteur_1218` | oui (2) | oui (2) | sans écran | 2 | docs/schalter/fix-leser-akteur-1218.md |
| `fix:ma_suche_ersatz_1218` | oui (2) | oui (2) | oui (1) | 3 | docs/schalter/fix-ma-suche-ersatz-1218.md |
| `fix:material_gsmr_1218` | oui (1) | oui (1) | sans écran | 1 | docs/schalter/fix-material-gsmr-1218.md |
| `fix:netz_lesen_ohne_stamm_1213` | oui (1) | oui (1) | oui (5) | 1 | docs/schalter/fix-netz-lesen-ohne-stamm-1213.md |
| `fix:nur_hauptprofil_1213` | oui (17) | oui (18) | sans écran | 18 | docs/schalter/fix-nur-hauptprofil-1213.md |
| `fix:planungspanel_1218` | oui (2) | oui (2) | oui (2) | 2 | docs/schalter/fix-planungspanel-1218.md |
| `fix:profile_alle_1217` | oui (1) | oui (1) | oui (71) | 1 | docs/schalter/fix-profile-alle-1217.md |
| `fix:profile_sicht_1216` | oui (2) | oui (2) | oui (71) | 2 | docs/schalter/fix-profile-sicht-1216.md |
| `fix:rechnung_bezahlt_eine_quelle_1213` | oui (2) | oui (2) | oui (71) | 2 | docs/schalter/fix-rechnung-bezahlt-eine-quelle-1213.md |
| `fix:refus_vorab_1218` | oui (1) | oui (1) | sans écran | 1 | docs/schalter/fix-refus-vorab-1218.md |
| `fix:stundenkette_wahrheit_1213` | oui (62) | oui (64) | oui (12) | 75 | docs/schalter/fix-stundenkette-wahrheit-1213.md |
| `fix:traeger_profil_1217` | oui (1) | oui (1) | sans écran | 1 | docs/schalter/fix-traeger-profil-1217.md |
| `fix:unterkunft_lesen_1217` | oui (1) | oui (1) | sans écran | 1 | docs/schalter/fix-unterkunft-lesen-1217.md |
| `fix:v2_geld_sicht_1218` | oui (6) | oui (6) | sans écran | 8 | docs/schalter/fix-v2-geld-sicht-1218.md |
| `fix:vertretung_recht_1217` | oui (1) | oui (1) | sans écran | 1 | docs/schalter/fix-vertretung-recht-1217.md |
| `fix:vertretung_vorschlag_1217` | oui (1) | oui (1) | sans écran | 1 | docs/schalter/fix-vertretung-vorschlag-1217.md |
| `fix:zeit_berlin_ma_1218` | oui (1) | oui (1) | sans écran | 1 | docs/schalter/fix-zeit-berlin-ma-1218.md |
| `planspiel:autopilot_netz_1217` | oui (6) | oui (6) | oui (1) | 8 | docs/schalter/planspiel-autopilot-netz-1217.md |
| `planspiel:baustellen_1218` | oui (12) | oui (11) | oui (1) | 12 | docs/schalter/planspiel-baustellen-1218.md |
| `planspiel:design_premium_1218` | oui (12) | oui (11) | oui (1) | 12 | docs/schalter/planspiel-design-premium-1218.md |
| `planspiel:innen_ansicht_1218` | oui (4) | oui (3) | oui (1) | 4 | docs/schalter/planspiel-innen-ansicht-1218.md |
| `planspiel:jumeau_live_1218` | oui (13) | oui (12) | oui (1) | 13 | docs/schalter/planspiel-jumeau-live-1218.md |
| `planspiel:pupitre_1217` | oui (19) | oui (19) | oui (1) | 20 | docs/schalter/planspiel-pupitre-1217.md |
| `planspiel:pupitre_motor_1217` | oui (10) | oui (9) | oui (1) | 10 | docs/schalter/planspiel-pupitre-motor-1217.md |
| `planspiel:pupitre_regeln_1217` | oui (10) | oui (9) | oui (1) | 10 | docs/schalter/planspiel-pupitre-regeln-1217.md |
| `planspiel:pupitre_stopp_1217` | oui (11) | oui (10) | oui (1) | 11 | docs/schalter/planspiel-pupitre-stopp-1217.md |
| `planspiel:soll_gesten_1217` | oui (6) | oui (6) | oui (1) | 8 | docs/schalter/planspiel-soll-gesten-1217.md |
| `stammdaten:eintritt_fix_1211` | oui (2) | oui (1) | oui (1) | 2 | docs/schalter/stammdaten-eintritt-fix-1211.md |
| `stammdaten:ma_anlage_1218` | oui (1) | oui (1) | oui (1) | 1 | docs/schalter/stammdaten-ma-anlage-1218.md |
| `stammdaten:start_suche` | oui (4) | oui (4) | oui (1) | 6 | docs/schalter/stammdaten-start-suche.md |
| `stammdaten:umbenennen_plan_melden_1123` | oui (2) | oui (2) | sans écran | 2 | docs/schalter/stammdaten-umbenennen-plan-melden-1123.md |
| `stammdaten:umbenennen_plan_nachziehen` | oui (2) | oui (2) | sans écran | 2 | docs/schalter/stammdaten-umbenennen-plan-nachziehen.md |

107 clés ; trous : (a) 0 · (b) 0 · (c) 0
