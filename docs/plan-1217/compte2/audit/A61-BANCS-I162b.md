# A61-BANCS-I162b — la porte A61 vérifiée à l'exécution dans les bancs Chromium (I162b, 19.12.2026)

**Branche** : `reprise/c2-seul-a61-bancs-1219`, partie de la tête d'essai `reprise/pose-1218-n-essai` @ ca52029794.
Renfort de l'audit A61 d'I146b (97 bancs candidats ; I146b prend 1 à 48, I162b prend 49 à 97).

## Liste

La liste d'I146b ne m'est pas parvenue. J'ai donc recalculé la fermeture des imports, avec la paie écartée par son nom
avant toute lecture. **165 bancs** Chromium (`_chromium.js`, `chromiumOeffnen` ou `playwright`, y compris par un helper
de `__tests__`) atteignent `src/modules/v2/kern/appTor.js` (appFaul, appHatRecht, appMeineProfile). Ce recalcul contient
les 135 bancs dont la fermeture atteint `lib/rechte.js` ou `lib/fixProfileSicht1216.js`. Tous les 165 ont été rejoués :
la tranche 49 à 97 d'I146b y est forcément, quelle que soit sa méthode. Chaque banc porte ci-dessous son rang
alphabétique **dans ma liste de 165**.

## Méthode : une sonde à l'exécution (arbre jetable, jamais commise)

- `kern/appFaul.js` : à chaque rendu, la sonde note « OK » si `appTorTeil("faul")` et `h` sont des fonctions, sinon « LEER ».
- `kern/appTor.js` : chaque appel à `appHatRecht` et `appMeineProfile` note OK ou LEER.
- Un setup vitest enveloppe `chromium.launch` et relève, page par page, les lignes `__A61` de la console avec le chemin
  du banc.
- Chaque banc est lancé seul, `--maxWorkers=1`, en TZ=UTC.
- **Contre-épreuve** : `appTorSetzen` est modifié pour refuser faul, hatRecht et meineProfile, puis les 7 bancs qui
  sollicitent la porte sont rejoués. Résultat : **7/7 rouges** (nachweis 4, nutzen 8, pilot 4, tafel 4, recette-an 5,
  zugang 21, zwilling-suite 5). La sonde a bien relevé « LEER » sur 6 d'entre eux ; zwilling-suite s'arrête avant le
  rendu, sur sa propre assertion « porte = 3 fonctions ». La sonde voit donc une porte vide, et ces bancs ne sont pas
  verts par hasard.

## Résultat

- **0 FAUX VERT.** Aucune porte vide n'a été observée sur les 165 bancs.
- **8 bancs sollicitent la porte à l'exécution**, et elle y est remplie :
  aus-octet-global, c2-maquette-{nachweis, nutzen, pilot, tafel}, c2-recette-an, c2-zugang, zwilling-suite.
  Tous sont des bancs du compte 2 et remplissent la porte explicitement (forme I149, b0c9bbfc60).
- **Les 157 autres n'appellent jamais** appFaul, appHatRecht ou appMeineProfile pendant le rendu. La porte n'y joue
  aucun rôle : ils ne peuvent pas être un faux vert A61.
- **Un rouge c2 réel** (pas A61) — *mise à jour (fusion de la tête d3e69bbf24)* : la tête porte déjà le correctif (I157c, préfixe « ma ») et les règles A61 d'I157e ; la version de la TÊTE est gardée, cette branche ne modifie plus ce banc. Constat d'origine : `c2-recette-an-1219-chromium` tombait au chargement
  (« fiche ma-sicht-nur-ich-1219.md — préfixe de clé inconnu »). La fiche c2 d'I156 (`ma:sicht_nur_ich_1219`) porte le
  préfixe « ma- ». Les deux listes de préfixes du banc l'acceptent maintenant. Résultat : 24/24 en UTC et à Berlin.
- **Rouge ancien** : `c2-aus-octet-global-1219`, 5/10. La porte est remplie ; le rouge vient de la référence JSON
  périmée (déjà nommé par I158, ce qui revient à I132/I148).
- **Non conclu** : `n2-ecrans-1213/schirme-browser` (C1, Z1 : l'app bâtie, 16 profils, paie comprise) dépasse 25 min.
  Aucune ligne de sonde relevée.
- **Sautés** : `parcours-015-1111/tl-{abwesenheiten,antraege}-schirm` (C1) se sautent eux-mêmes sans dist. Ils jouent
  `AbwesenheitenView` : paie, hors balayage.

Besoin compte 1 : aucun patch (pas de faux vert C1).

## Bancs (rang | banc | créé par | résultat | porte | verdict | correctif)

| # | Banc | Créé par | Résultat (UTC) | Porte A61 à l’exécution | Verdict | Correctif |
|---|---|---|---|---|---|---|
| 1 | `src/__tests__/anciens-39/a1-stamm-konten-404.test.js` | C1 (M2.a2-durch) | 3 passed (3) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 2 | `src/__tests__/audit-fix-modA-1208/css-browser.test.jsx` | C1 (M3) | 16 passed (16) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 3 | `src/__tests__/audit2-1113/a2-ma/a2-ma-06-07-material-browser.test.js` | C1 (M1.a2-ma) | 3 passed (3) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 4 | `src/__tests__/c2-aus-octet-global-1219/aus-octet-global-1219.test.js` | c2 | 5 failed | 5 passed (10) | sollicitée, remplie (faul/hatRecht/meineProfile = fonctions) | porte OK ; rouge ancien (référence JSON périmée, I158/I132) | — |
| 5 | `src/__tests__/c2-langsam-1219/langsam-daumen-1219-chromium.test.js` | c2 | 9 passed (9) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 6 | `src/__tests__/chiffres-lage-1215/hotfix-chiffres-lage-1215-chromium.test.js` | C1 (REPRISE) | 8 passed (8) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 7 | `src/__tests__/chiffres-ressourcen-1215/chiffres-ressourcen-1215-chromium.test.jsx` | C1 (REPRISE) | 10 passed (10) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 8 | `src/__tests__/chiffres-zwilling-1215/chiffres-zwilling-1215-chromium.test.jsx` | C1 (REPRISE) | 8 passed (8) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 9 | `src/__tests__/concept-lv-waechter-1214/lv-waechter-1218-chromium.test.js` | C1 (REPRISE) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 10 | `src/__tests__/corr-g3-divers-1111/f2-zur-anfrage-scrollen-palette.test.js` | C1 (Claude) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 11 | `src/__tests__/css-feinschliff-1202/css-feinschliff-1202-chromium.test.js` | C1 (M9) | 24 passed (24) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 12 | `src/__tests__/h-mat-verlust/a7-und-verlust-browser.test.js` | C1 (Claude) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 13 | `src/__tests__/h2bis/h2bis-tour7.test.js` | C1 (Claude) | 9 passed (9) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 14 | `src/__tests__/hf-assistent-updater-1122/tuer-updater-spaeter-chromium.test.js` | C1 (M3) | 5 passed (5) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 15 | `src/__tests__/hf-beleg/stellvertretend-dialog-1214-chromium.test.js` | C1 (Z1) | 5 passed (5) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 16 | `src/__tests__/hf-beleg/stellvertretend-filter-1214-chromium.test.js` | C1 (Z1) | 10 passed (10) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 17 | `src/__tests__/hf-beleg/stellvertretend-journal-breite-chromium.test.js` | C1 (M3) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 18 | `src/__tests__/hf-kontingent-durchgehend-1120/hf2b-freigabe-nur-ueber.test.jsx` | C1 (M6) | 3 passed (3) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 19 | `src/__tests__/hf-kontingent-durchgehend-1120/pastille-cliquable.test.jsx` | C1 (M6) | 3 passed (3) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 20 | `src/__tests__/hf-kontingent-durchgehend-1120/schirm-schalter-recht.test.jsx` | C1 (M6) | 12 passed (12) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 21 | `src/__tests__/hf-lage/cockpit-1214-chromium.test.js` | C1 (Z1) | 6 passed (6) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 22 | `src/__tests__/hf-lage/kacheln-1214-chromium.test.js` | C1 (Z1) | 10 passed (10) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 23 | `src/__tests__/hf-lage/lage-kette-tempo-1214-chromium.test.jsx` | C1 (Z1) | 10 passed (10) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 24 | `src/__tests__/hf-lage/mein-zwilling-1214-chromium.test.js` | C1 (Z1) | 6 passed (6) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 25 | `src/__tests__/hf-lesbar-1215/klick-1215-chromium.test.js` | C1 (REPRISE) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 26 | `src/__tests__/hf-lesbar-1215/klick-rest-1215-chromium.test.js` | C1 (REPRISE) | 16 passed (16) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 27 | `src/__tests__/hf-lesbar-1215/lesbar-1215-chromium.test.js` | C1 (Z1) | 5 passed (5) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 28 | `src/__tests__/hf-lesbar-1215/zahlen-1215-chromium.test.js` | C1 (REPRISE) | 8 passed (8) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 29 | `src/__tests__/hotfix-arbzg-regelung-1113/regelung-rendu-browser.test.js` | C1 (M4.hotfix-arbzg-schalter) | 22 passed (22) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 30 | `src/__tests__/hotfix-ausgabe-art-1113/ausgabe-art-rendu-browser.test.js` | C1 (M4.hotfix-ausgabe-art) | 10 passed (10) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 31 | `src/__tests__/hotfix-tank-1113/tank-rendu-browser.test.js` | C1 (M4.hotfix-tank) | 9 passed (9) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 32 | `src/__tests__/hotfix4-signatur-pad-layout.test.jsx` | C1 (Claude) | 16 passed (16) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 33 | `src/__tests__/lv-huelle-1216/lv-huelle-1216-chromium.test.jsx` | C1 (Claude) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 34 | `src/__tests__/m2-link-kopieren-1111/link-kopieren-recht-browser.test.js` | C1 (Claude) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 35 | `src/__tests__/m8-nuit-css-d-1121/ckl-wer-kontrast-1280.test.js` | C1 (M8) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 36 | `src/__tests__/m9-schrift-1204/ln-band-chromium.test.js` | C1 (M9) | 22 passed (22) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 37 | `src/__tests__/m9-schrift-1204/plan-veraltet-chromium.test.js` | C1 (M9) | 15 passed (15) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 38 | `src/__tests__/manque-1214/plan-unterkunft-1218-chromium.test.js` | C1 (REPRISE) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 39 | `src/__tests__/meine-schritte-v2-1215/meine-schritte-v2-1215-chromium.test.jsx` | C1 (REPRISE) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 40 | `src/__tests__/mobil-b/zahlfeld-urlaub-ereignisse-chromium.test.js` | C1 (M9) | 5 passed (5) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 41 | `src/__tests__/mod-gemeinsam-1111/buendeln-1218.test.js` | C1 (REPRISE) | 3 passed (3) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 42 | `src/__tests__/mod-unterkunft-1111/p029-uk-karte-format.test.js` | C1 (Claude) | 1 passed (1) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 43 | `src/__tests__/n2-ecrans-1213/schirme-browser.test.js` | C1 (Z1) | non conclu en 25 min (app bâtie, 16 profils) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | non conclu | — |
| 44 | `src/__tests__/offenbach-circuit-1204/offenbach-circuit-1204-browser.test.js` | C1 (M10-C2) | 30 passed | 12 expected fail (42) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 45 | `src/__tests__/parcours-015-1111/tl-abwesenheiten-schirm.test.js` | C1 (Claude) | 3 skipped (3) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | sauté (dist absent ; écran de paie AbwesenheitenView : paie, hors balayage) | — |
| 46 | `src/__tests__/parcours-015-1111/tl-antraege-schirm.test.js` | C1 (Claude) | 3 skipped (3) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | sauté (dist absent ; écran de paie AbwesenheitenView : paie, hors balayage) | — |
| 47 | `src/__tests__/parcours-029-1111/stamm-umbenennen-ohne-recht.test.js` | C1 (Claude) | 1 passed (1) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 48 | `src/__tests__/parcours-075-1111/antraege-qm-browser.test.js` | C1 (Claude) | 3 passed (3) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 49 | `src/__tests__/parcours-076-1111/qm-lage-und-vorschau-browser.test.js` | C1 (Claude) | 5 passed (5) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 50 | `src/__tests__/parcours-084-1111/p084-05-offline-miete-browser.test.js` | C1 (Claude) | 1 passed (1) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 51 | `src/__tests__/parcours-086-1111/lage-dokument-auffaelligkeit-browser.test.js` | C1 (Claude) | 3 passed (3) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 52 | `src/__tests__/parcours-088-1111/doku-ohne-netz-belegt-nichts.rouge.test.js` | C1 (Claude) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 53 | `src/__tests__/parcours-088-1111/doku-ohne-netz-belegt-nichts.test.js` | C1 (Claude) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 54 | `src/__tests__/perf-0511/diagnose-register-projektion-lecteurs.test.jsx` | C1 (ASM-41-42) | 13 passed | 1 skipped (14) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 55 | `src/__tests__/preuves-1111/p024-material-blatt-escape.test.js` | C1 (Claude) | 1 passed (1) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 56 | `src/__tests__/preuves-1111/p024-material-schicht-bilanz.test.js` | C1 (Claude) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 57 | `src/__tests__/preuves-1111/p024-material-zwei-fenster.test.js` | C1 (Claude) | 1 passed (1) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 58 | `src/__tests__/preuves-1111/p028-einsatzleitung-assistent-doku-browser.test.js` | C1 (M2) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 59 | `src/__tests__/preuves-1111/p057-lohn-kommunikation.test.js` | C1 (M2) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 60 | `src/__tests__/rev-dispoteam-1111/p077-2-team-retour-browser.test.js` | C1 (Claude) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 61 | `src/__tests__/rev-dispoteam-1111/parcours/p057-lohn-kommunikation.test.js` | C1 (Claude) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 62 | `src/__tests__/rev-dispoteam-1111/parcours/p067-gf-team-browser.test.js` | C1 (Claude) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 63 | `src/__tests__/rev-fuhrpark-1111/p029-fz-adac-abgelaufen.test.js` | C1 (Claude) | 1 passed (1) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 64 | `src/__tests__/t45-p60b-client/buerotage-r9-browser.test.jsx` | C1 (M6.diag) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 65 | `src/__tests__/t45-tank-tagesabsage/tag-absage-r9-browser.test.jsx` | C1 (M6.diag) | 8 passed (8) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 66 | `src/__tests__/zahlen-1215/hotfix-zahlen-1215-chromium.test.js` | C1 (REPRISE) | 8 passed (8) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 67 | `src/__tests__/zero-ouv-1111/p029-fz-adac-abgelaufen.test.js` | C1 (Claude) | 1 passed (1) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 68 | `src/__tests__/zero-ouv-1111/p029-uk-karte-format.test.js` | C1 (Claude) | 1 passed (1) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 69 | `src/__tests__/zwei-tabs-c1/ausfuehrung-zwei-tabs.test.js` | C1 (REPRISE) | 5 passed (5) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 70 | `src/__tests__/zwei-tabs-c1/selbst-stopp-zwei-tabs.test.js` | C1 (REPRISE) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 71 | `src/modules/abwesenheit/__tests__/b4-urlaub-aenderung-doppelklick-browser.test.jsx` | C1 (M10-B4) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 72 | `src/modules/assistent/__tests__/integration-josan-reiter-1213-browser.test.jsx` | C1 (Z1) | 6 passed (6) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 73 | `src/modules/dispoteam/__tests__/p047-team-schirm-browser.test.js` | C1 (Claude) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 74 | `src/modules/einsatzsteuerung/__tests__/planungspanel-1218-chromium.test.js` | C1 (REPRISE) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 75 | `src/modules/erfahrung/__tests__/erfahrung-wahl-zeilen-chromium.test.js` | C1 (M9) | 47 passed (47) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 76 | `src/modules/fuhrpark/__tests__/diag-1119-fuhrpark-pdf.test.jsx` | C1 (M6.diag) | 6 passed (6) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 77 | `src/modules/koordination/__tests__/f1-stamm-start-suche-1218-chromium.test.js` | C1 (REPRISE) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 78 | `src/modules/kraftstoff/__tests__/b1b5-wahl-zeilen-chromium.test.js` | C1 (M9) | 29 passed (29) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 79 | `src/modules/kraftstoff/__tests__/css-hotfix-1202-teile-zeilen-chromium.test.jsx` | C1 (M9) | 9 passed (9) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 80 | `src/modules/kraftstoff/__tests__/kommentar-label-chromium.test.js` | C1 (M9) | 25 passed (25) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 81 | `src/modules/kraftstoff/__tests__/lexoffice-schluessel-320-chromium.test.js` | C1 (M9) | 5 passed (5) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 82 | `src/modules/kraftstoff/__tests__/stellvertretend-datei-breite-chromium.test.js` | C1 (M9) | 6 passed (6) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 83 | `src/modules/ma-einreichen/__tests__/c25-antraege-css-chromium.test.jsx` | C1 (REPRISE) | 6 passed (6) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 84 | `src/modules/ma-suche/__tests__/ma-suche-ersatz-1218-chromium.test.js` | C1 (REPRISE) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 85 | `src/modules/maB3/__tests__/css-hotfix-1202-akte-im-blatt-chromium.test.jsx` | C1 (M9) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 86 | `src/modules/maDesign2/__tests__/stunden-konto-erklaerung-1202-chromium.test.js` | C1 (M9) | 12 passed (12) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 87 | `src/modules/material/__tests__/fehler-hint-rot-chromium.test.js` | C1 (M9) | 24 passed (24) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 88 | `src/modules/material/__tests__/verlust-hint-chromium.test.js` | C1 (M9) | 31 passed (31) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 89 | `src/modules/planspiel1215/host/__tests__/montagen-browser-1218.test.js` | C1 (PLANSPIEL) | 5 passed (5) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 90 | `src/modules/planspiel1215/host/__tests__/seit-browser-1218.test.js` | C1 (PLANSPIEL) | 8 passed (8) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 91 | `src/modules/planspiel1215/host/pupitre/__tests__/pupitre-probe-1218-chromium.test.js` | C1 (REPRISE) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 92 | `src/modules/planspiel1215/liste/__tests__/liste-1218-chromium.test.js` | C1 (REPRISE) | 8 passed (8) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 93 | `src/modules/planspiel1215/liste/__tests__/liste-h6-chromium.test.js` | C1 (REPRISE) | 5 passed (5) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 94 | `src/modules/statistik/__tests__/c-stat-04-lohnkosten-periode-knoepfe.test.jsx` | C1 (Claude) | 3 passed (3) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 95 | `src/modules/statistik/__tests__/c-stat-09-perioden-tabs-daumenbreit.test.jsx` | C1 (Claude) | 3 passed (3) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 96 | `src/modules/tagesbericht/__tests__/netz-echt-alles-text-1202-chromium.test.js` | C1 (M9) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 97 | `src/modules/tagesbericht/__tests__/netz-echt-text-1202-chromium.test.js` | C1 (M9) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 98 | `src/modules/telPremium/__tests__/t3-zentrale-chromium.test.jsx` | C1 (REPRISE) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 99 | `src/modules/v2/anschluss/__tests__/ecrans-echt-1218-chromium.test.js` | C1 (REPRISE) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 100 | `src/modules/v2/anschluss/__tests__/lot7-fortschritt-1218-chromium.test.js` | C1 (REPRISE) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 101 | `src/modules/v2/anschluss/__tests__/maxalter-heiss-1219-browser.test.jsx` | c2 | 1 passed (1) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 102 | `src/modules/v2/ansicht/__tests__/c2-maquette-choix.test.jsx` | c2 | 5 passed (5) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 103 | `src/modules/v2/ansicht/__tests__/c2-maquette-maoptionen.test.jsx` | c2 | 10 passed (10) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 104 | `src/modules/v2/ansicht/__tests__/c2-maquette-nachweis.test.jsx` | c2 | 5 passed (5) | sollicitée, remplie (faul/hatRecht/meineProfile = fonctions) | porte OK | — |
| 105 | `src/modules/v2/ansicht/__tests__/c2-maquette-nutzen.test.jsx` | c2 | 10 passed (10) | sollicitée, remplie (faul/hatRecht/meineProfile = fonctions) | porte OK | — |
| 106 | `src/modules/v2/ansicht/__tests__/c2-maquette-pilot.test.jsx` | c2 | 6 passed (6) | sollicitée, remplie (faul/hatRecht/meineProfile = fonctions) | porte OK | — |
| 107 | `src/modules/v2/ansicht/__tests__/c2-maquette-stammqualitaet.test.jsx` | c2 | 13 passed (13) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 108 | `src/modules/v2/ansicht/__tests__/c2-maquette-strategie.test.jsx` | c2 | 6 passed (6) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 109 | `src/modules/v2/ansicht/__tests__/c2-maquette-tafel.test.jsx` | c2 | 5 passed (5) | sollicitée, remplie (faul/hatRecht/meineProfile = fonctions) | porte OK | — |
| 110 | `src/modules/v2/ansicht/__tests__/c2-maquette-zeit.test.jsx` | c2 | 5 passed (5) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 111 | `src/modules/v2/ansicht/__tests__/c2-recette-an-1219-chromium.test.jsx` | c2 | avant : suite plantée (fiche « ma- ») ; après correctif 24 passed (24) | sollicitée, remplie (faul/hatRecht/meineProfile = fonctions) | porte OK | sur la tête : I157c / I157e (version de la tête gardée) |
| 112 | `src/modules/v2/ansicht/__tests__/c2-zeit-schnitt-1219.test.jsx` | c2 | 5 passed (5) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 113 | `src/modules/v2/ansicht/__tests__/c2-zugang-1219-chromium.test.jsx` | c2 | 21 passed | 1 expected fail (22) | sollicitée, remplie (faul/hatRecht/meineProfile = fonctions) | porte OK | — |
| 114 | `src/modules/v2/ansicht/__tests__/ecrans-172-1217-chromium.test.js` | C1 (REPRISE) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 115 | `src/modules/v2/ansicht/__tests__/namen-releve-1219.test.jsx` | C1 (REPRISE) | 1 passed (1) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 116 | `src/modules/v2/ansicht/ausfuehrung/__tests__/ausfuehrung-audit19-1218-chromium.test.js` | C1 (REPRISE) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 117 | `src/modules/v2/ansicht/bedingungen/__tests__/bedingungen-libell-1218-chromium.test.js` | C1 (REPRISE) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 118 | `src/modules/v2/ansicht/entscheidung/__tests__/entscheidung-anlegen-a2-chromium.test.js` | C1 (REPRISE) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 119 | `src/modules/v2/ansicht/ergebnis/__tests__/ergebnis-1218-chromium.test.js` | C1 (REPRISE) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 120 | `src/modules/v2/ansicht/glossar/__tests__/glossar-a30-chromium.test.js` | C1 (REPRISE) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 121 | `src/modules/v2/ansicht/karte/__tests__/liste-karte-1219-chromium.test.js` | c2 | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 122 | `src/modules/v2/ansicht/krise/__tests__/krise-voll-1218-chromium.test.js` | C1 (REPRISE) | 6 passed (6) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 123 | `src/modules/v2/ansicht/lage/__tests__/lage-voll-1218-chromium.test.js` | C1 (REPRISE) | 8 passed (8) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 124 | `src/modules/v2/ansicht/lagegesten/__tests__/lage-gesten-1218-chromium.test.js` | C1 (REPRISE) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 125 | `src/modules/v2/ansicht/mz/__tests__/mz-1218-chromium.test.js` | C1 (REPRISE) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 126 | `src/modules/v2/ansicht/selbst/__tests__/selbst-faelle-1217-chromium.test.js` | C1 (REPRISE) | 6 passed (6) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 127 | `src/modules/v2/ansicht/selbst/__tests__/selbst-rueck-recht-a44.test.jsx` | C1 (REPRISE) | 9 passed (9) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 128 | `src/modules/v2/ansicht/terrain/__tests__/terrain-1218-chromium.test.js` | C1 (REPRISE) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 129 | `src/modules/v2/ansicht/tranchevgl/__tests__/c2-r3-tranche-telefon-1219-chromium.test.js` | C1 (REPRISE) | 3 passed (3) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 130 | `src/modules/v2/ansicht/tranchevgl/__tests__/vergleich-tranche-1218-chromium.test.js` | C1 (REPRISE) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 131 | `src/modules/v2/ansicht/ueberwachung/__tests__/ueberwachung-r8-chromium.test.js` | C1 (REPRISE) | 7 passed (7) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 132 | `src/modules/v2/ansicht/umfang/__tests__/lage-umfang-1218-chromium.test.js` | C1 (REPRISE) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 133 | `src/modules/v2/ansicht/verantwortlich/__tests__/bestaetigung-verantwortlich-1219-chromium.test.js` | C1 (REPRISE) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 134 | `src/modules/v2/ansicht/verantwortlich/__tests__/relecture-verantwortlich-fokus-1219-chromium.test.js` | c2 | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 135 | `src/modules/v2/ansicht/warum/__tests__/warum-1218-chromium.test.js` | C1 (REPRISE) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 136 | `src/modules/v2/ansicht/warum/__tests__/warum-parcours-1218-chromium.test.js` | C1 (REPRISE) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 137 | `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-1219-chromium.test.js` | C1 (REPRISE) | 9 passed (9) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 138 | `src/modules/v2/ansicht/zweiter/__tests__/a32-zweiter-1219-chromium.test.js` | C1 (REPRISE) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 139 | `src/modules/v2/ansicht/zwilling/__tests__/relecture-graphe-fokus-1219-chromium.test.js` | c2 | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 140 | `src/modules/v2/ansicht/zwilling/__tests__/zwilling-audit-1218-chromium.test.js` | C1 (REPRISE) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 141 | `src/modules/v2/ansicht/zwilling/__tests__/zwilling-d2-1218-chromium.test.js` | C1 (REPRISE) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 142 | `src/modules/v2/ansicht/zwilling/__tests__/zwilling-echt-1218-chromium.test.js` | C1 (REPRISE) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 143 | `src/modules/v2/ansicht/zwilling/__tests__/zwilling-finition-1218-chromium.test.js` | C1 (REPRISE) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 144 | `src/modules/v2/ansicht/zwilling/__tests__/zwilling-graphe-1219-chromium.test.js` | c2 | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 145 | `src/modules/v2/ansicht/zwilling/__tests__/zwilling-suite-1218-chromium.test.js` | C1 (REPRISE) | 5 passed (5) | sollicitée, remplie (faul/hatRecht/meineProfile = fonctions) | porte OK | — |
| 146 | `src/modules/v2/audit104/__tests__/heute-zuerst-host-1219-chromium.test.js` | C1 (REPRISE) | 7 passed (7) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 147 | `src/modules/v2/quellen/__tests__/quellen-montage-1218-chromium.test.js` | C1 (REPRISE) | 5 passed (5) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 148 | `src/modules/v2/quellen/__tests__/widerspruch-lage-a42-1219-chromium.test.js` | C1 (REPRISE) | 5 passed (5) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 149 | `src/modules/v2/recette/__tests__/r34-ecrans-chromium.test.js` | C1 (REPRISE) | 19 passed (19) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 150 | `src/modules/v2/recette/__tests__/terrain-recette-1218-chromium.test.js` | C1 (REPRISE) | 6 passed (6) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 151 | `src/modules/verwaltung/__tests__/b4-madokumente-personwechsel-browser.test.jsx` | C1 (M10-B4) | 3 passed (3) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 152 | `src/modules/verwaltung/__tests__/b4-plansperre-ehrlich-browser.test.jsx` | C1 (M10-B4) | 2 passed (2) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 153 | `src/modules/verwaltung/__tests__/b4-plansperre-lage-medizin-browser.test.jsx` | C1 (M10-B4) | 1 passed (1) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 154 | `src/modules/verwaltung/__tests__/b4-verwaltung-lesefehler-refetch-browser.test.jsx` | C1 (M10-B4) | 1 passed (1) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 155 | `src/modules/verwaltung/__tests__/kontoview-team-rollen-laedt-1207.test.jsx` | C1 (M3) | 7 passed (7) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 156 | `src/modules/zwillingRegler/__tests__/hotfix-ue-schmal-1214-browser.test.jsx` | C1 (ULTRA) | 3 passed (3) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 157 | `src/modules/zwillingRegler/__tests__/integration-fristen-held-1213-browser.test.jsx` | C1 (Z1) | 5 passed (5) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 158 | `src/modules/zwillingRegler/__tests__/integration-mz-zusatz-1213-browser.test.jsx` | C1 (Z1) | 4 passed (4) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 159 | `src/modules/zwillingRegler/__tests__/integration-ue-spalte-1213-browser.test.jsx` | C1 (Z1) | 6 passed (6) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 160 | `src/styles/refonte/__tests__/hint-err-warn-paie-chromium.test.js` | C1 (M9) | 36 passed (36) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 161 | `src/styles/refonte/__tests__/hint-fehler-chromium.test.js` | C1 (M9) | 33 passed (33) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 162 | `src/styles/refonte/__tests__/hint-fehler-paie-chromium.test.js` | C1 (M9) | 117 passed (117) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 163 | `src/styles/refonte/__tests__/hint-fehler-verwaltung-controlling-chromium.test.js` | C1 (M9) | 27 passed (27) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 164 | `src/styles/refonte/__tests__/hint-rot-latent-chromium.test.js` | C1 (M9) | 115 passed (115) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
| 165 | `src/styles/refonte/__tests__/hint-rot-urlaub-zahlfeld-chromium.test.js` | C1 (M9) | 30 passed (30) | non sollicitée (aucun appFaul/appHatRecht/appMeineProfile rendu) | porte OK | — |
