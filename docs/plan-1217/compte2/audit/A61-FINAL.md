# A61-FINAL — audit A61 complet (I146b + I162b) et critère paie, sur la tête 7f29601cca (I162b, 19.12.2026)

**Branche** : `reprise/c2-seul-a61-final-1219` (docs seuls), base : tête d'essai `reprise/pose-1218-n-essai` @ 7f29601cca.
Remplace la partie banc de `reprise/c2-seul-a61-bancs-1219` @ f8ac643ced : la retouche de `c2-recette-an` y fait doublon
avec I157c, qui est déjà sur la tête (préfixe « ma »).

## Périmètre

- **I146b** (`docs/plan-1217/compte2/audit/A61-112.txt`, `reprise/c2-seul-faux-vert-a61-1219` @ 7e0d749a31) :
  121 FAIT et 12 À FAIRE. Les FAIT ne sont **pas** rejoués, sauf ceux qui sont aussi dans ma liste.
- **I162b** : 165 bancs Chromium dont la fermeture des imports atteint `kern/appTor.js`.
- **Rejoués ici** : les 165, plus les 12 À FAIRE, soit **169 bancs** (4 À FAIRE étaient déjà dans les 165). Tous sur la
  tête 7f29601cca, chacun seul, `--maxWorkers=1`, TZ=UTC.

## Deux sondes (arbre jetable, jamais commises)

1. **Porte A61** : `appFaul.js` et `appTor.js` notent OK ou LEER pour faul, h, hatRecht et meineProfile. Un setup vitest
   relève la console de chaque page Playwright. Contre-épreuve (porte sabotée, tour précédent) : les 7 bancs qui
   sollicitent la porte rougissent, 7/7.
2. **Paie** : une variante de `paie-garde.wache.mjs` (C, 6389f71fe3), passée par `node --import`, qui regarde l'appelant
   de chaque lecture de paie (nom testé par `istPaie` de C) :
   - **DIRECTE** : l'appelant est du code du dépôt (banc, helper, scène). La lecture est **refusée** (PaieGelesen) et
     notée ;
   - **TRANSITIVE** : l'appelant est dans `node_modules`, c'est vite qui charge un module importé par l'app. Elle est
     tolérée (décision C1 08:00Z, voie a) et comptée ;
   - processus fils : `gardeKind` de C (refus et note).

   Contre-épreuve : un script qui lit `src/lib/woche.js` puis lance `git grep … src/lib/woche.js` est refusé deux fois,
   noté « DIREKT » puis « KIND », et rien n'est lu.

## Résultat

- **0 FAUX VERT.** Aucune porte vide sur 169 bancs. 9 bancs sollicitent la porte, et elle y est remplie :
  sicht-ma-tete, c2-maquette-{nachweis, nutzen, pilot, tafel}, c2-recette-an, c2-zugang, zwilling-suite, aus-octet-global
  (ce dernier au tour précédent). Les autres n'appellent jamais appFaul, appHatRecht ni appMeineProfile pendant le rendu.
- **Bancs qui lisent la paie DIRECTEMENT** (à corriger) :

| Banc | Créé par | Fichier de paie lu | Note |
|---|---|---|---|
| `src/__tests__/c2-aus-octet-global-1219/aus-octet-global-1219.test.js` | c2 | LohnAusgleichHinweis.jsx | **déjà corrigé** par I157e @ 9656d85a85 (filtre LOHN /i), pas encore sur la tête |
| `src/__tests__/n2-ecrans-1213/schirme-browser.test.js` (par `buehne.mjs`) | C1 (Z1) | chunk dist `LohnkostenAblage-*.js` | sert l'app BÂTIE : un chargement de l'app, à arbitrer (voie a ?) |
| `src/__tests__/parcours-015-1111/tl-antraege-schirm.test.js` | C1 (Claude) | LohnAusgleichHinweis.jsx | parcours de src sans filtre de paie |
| `src/__tests__/perf-0511/diagnose-register-projektion-lecteurs.test.jsx` | C1 (ASM-41-42) | LohnAusgleichHinweis.jsx | idem |
| `src/modules/statistik/__tests__/c-stat-04-lohnkosten-periode-knoepfe.test.jsx` | C1 (Claude) | LohnkostenAblage.jsx | lit l'écran Lohnkosten en texte |
| `src/styles/refonte/__tests__/hint-err-warn-paie-chromium.test.js` | C1 (M9) | LohnabzuegeTab.jsx | banc de styles de paie |
| `src/styles/refonte/__tests__/hint-fehler-paie-chromium.test.js` | C1 (M9) | LohnBereich.jsx | banc de styles de paie |
| `src/styles/refonte/__tests__/hint-rot-latent-chromium.test.js` | C1 (M9) | woche.js, LohnAusgleichHinweis.jsx, AbwesenheitenView.jsx, lohn/nachweis.js | parcours de src sans filtre |

  Le refus de la sonde fait tomber ces bancs (« KEIN-ERGEBNIS » ou rouges). **Sans** surveillant, ils sont verts (tour
  précédent) : ce rouge ne vient que du refus.

- **Autres constats (hors A61, hors paie)**
  - `c2-zugang-1219-chromium` (c2) : **ROUGE sur la tête**, 8 tests (« cible < 2.75rem », boutons `v2e-vd`, `horizont`,
    `geste`, `plan`…). Cause : 9f027c75d4 (REPRISE) a sorti les cibles 2.75rem (F12/F17) de `V2E_CSS` vers `ZUGANG_C1_CSS`,
    sous `concept:v2_zugang_c1_1219`, pour que V2E_CSS soit à l'octet de la prod. Allumer cette clé dans le banc ne suffit
    pas (essai : 7 rouges restent), parce que `ZugangC1Stil` n'est pas monté dans ces scènes. Il faut décider qui monte
    ces cibles. **Non corrigé ici.**
  - `scripts/c2-allumage-post-pose/post-pose.chromium.test.mjs` (c2, À FAIRE I146b) : 10/11, rouge aussi sans surveillant. Le test « Disposition et GF : chaque clé AN = la page AUS, à l'octet » échoue :
    `assistent/einsatzleiter/selbst an-abwesend` a pour empreinte 103ed814948def29 au lieu de 8edad265b4216264. Porte non
    sollicitée, aucune paie : ce n'est pas A61. Probablement le texte de l'assistant changé par I150e (motif → « abwesend »)
    sur la tête : l'empreinte est à recaler par son auteur.
  - `planspiel-1215-sicherheit` (À FAIRE I146b) et `n2-ecrans/schirme-browser` : non conclus en 900 s.
  - `parcours-015/tl-abwesenheiten-schirm` : sauté (sans dist).

## Bancs (rang dans la liste de 169 | banc | créé par | liste | résultat | porte | paie | verdict)

| # | Banc | Créé par | Liste | Résultat (UTC, sous sonde + surveillant) | Porte A61 | Lit la paie ? | Verdict |
|---|---|---|---|---|---|---|---|
| 1 | `scripts/c2-allumage-post-pose/post-pose.chromium.test.mjs` | c2 | À FAIRE I146b | 1 failed / 10 passed (11) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 2 | `scripts/c2-sicht-ma-hors-v2/sicht-ma-hors-v2.chromium.test.mjs` | c2 | À FAIRE I146b | 24 passed (24) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 3 | `scripts/c2-sicht-ma-tete/sicht-ma-tete.chromium.test.mjs` | c2 | À FAIRE I146b | 11 passed (11) | sollicitée, remplie | non (transitif toléré : 1) | porte OK |
| 4 | `src/__tests__/anciens-39/a1-stamm-konten-404.test.js` | C1 (M2.a2-durch) | FAIT I146b + I162b | 3 passed (3) | non sollicitée | non | porte OK |
| 5 | `src/__tests__/audit-fix-modA-1208/css-browser.test.jsx` | C1 (M3) | I162b | 16 passed (16) | non sollicitée | non (transitif toléré : 46) | porte OK |
| 6 | `src/__tests__/audit2-1113/a2-ma/a2-ma-06-07-material-browser.test.js` | C1 (M1.a2-ma) | I162b | 3 passed (3) | non sollicitée | non | porte OK |
| 7 | `src/__tests__/c2-aus-octet-global-1219/aus-octet-global-1219.test.js` | c2 | À FAIRE I146b | 11 skipped (11) | non sollicitée | **OUI, directe** : LohnAusgleichHinweis.jsx | porte OK · lit la paie → à corriger |
| 8 | `src/__tests__/c2-langsam-1219/langsam-daumen-1219-chromium.test.js` | c2 | FAIT I146b + I162b | 5 failed / 4 passed (9) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 9 | `src/__tests__/chiffres-lage-1215/hotfix-chiffres-lage-1215-chromium.test.js` | C1 (REPRISE) | I162b | 8 passed (8) | non sollicitée | non (transitif toléré : 36) | porte OK |
| 10 | `src/__tests__/chiffres-ressourcen-1215/chiffres-ressourcen-1215-chromium.test.jsx` | C1 (REPRISE) | I162b | 10 passed (10) | non sollicitée | non (transitif toléré : 38) | porte OK |
| 11 | `src/__tests__/chiffres-zwilling-1215/chiffres-zwilling-1215-chromium.test.jsx` | C1 (REPRISE) | I162b | 8 passed (8) | non sollicitée | non (transitif toléré : 43) | porte OK |
| 12 | `src/__tests__/concept-lv-waechter-1214/lv-waechter-1218-chromium.test.js` | C1 (REPRISE) | I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 13 | `src/__tests__/corr-g3-divers-1111/f2-zur-anfrage-scrollen-palette.test.js` | C1 (Claude) | I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 14 | `src/__tests__/css-feinschliff-1202/css-feinschliff-1202-chromium.test.js` | C1 (M9) | I162b | 24 passed (24) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 15 | `src/__tests__/h-mat-verlust/a7-und-verlust-browser.test.js` | C1 (Claude) | FAIT I146b + I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 16 | `src/__tests__/h2bis/h2bis-tour7.test.js` | C1 (Claude) | FAIT I146b + I162b | 9 passed (9) | non sollicitée | non (transitif toléré : 105) | porte OK |
| 17 | `src/__tests__/hf-assistent-updater-1122/tuer-updater-spaeter-chromium.test.js` | C1 (M3) | I162b | 5 passed (5) | non sollicitée | non | porte OK |
| 18 | `src/__tests__/hf-beleg/stellvertretend-dialog-1214-chromium.test.js` | C1 (Z1) | I162b | 5 passed (5) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 19 | `src/__tests__/hf-beleg/stellvertretend-filter-1214-chromium.test.js` | C1 (Z1) | I162b | 10 passed (10) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 20 | `src/__tests__/hf-beleg/stellvertretend-journal-breite-chromium.test.js` | C1 (M3) | I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 21 | `src/__tests__/hf-kontingent-durchgehend-1120/hf2b-freigabe-nur-ueber.test.jsx` | C1 (M6) | I162b | 3 passed (3) | non sollicitée | non (transitif toléré : 12) | porte OK |
| 22 | `src/__tests__/hf-kontingent-durchgehend-1120/pastille-cliquable.test.jsx` | C1 (M6) | I162b | 3 passed (3) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 23 | `src/__tests__/hf-kontingent-durchgehend-1120/schirm-schalter-recht.test.jsx` | C1 (M6) | I162b | 12 passed (12) | non sollicitée | non (transitif toléré : 12) | porte OK |
| 24 | `src/__tests__/hf-lage/cockpit-1214-chromium.test.js` | C1 (Z1) | I162b | 6 passed (6) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 25 | `src/__tests__/hf-lage/kacheln-1214-chromium.test.js` | C1 (Z1) | I162b | 10 passed (10) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 26 | `src/__tests__/hf-lage/lage-kette-tempo-1214-chromium.test.jsx` | C1 (Z1) | I162b | 10 passed (10) | non sollicitée | non (transitif toléré : 36) | porte OK |
| 27 | `src/__tests__/hf-lage/mein-zwilling-1214-chromium.test.js` | C1 (Z1) | I162b | 6 passed (6) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 28 | `src/__tests__/hf-lesbar-1215/klick-1215-chromium.test.js` | C1 (REPRISE) | I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 29 | `src/__tests__/hf-lesbar-1215/klick-rest-1215-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 16 passed (16) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 30 | `src/__tests__/hf-lesbar-1215/lesbar-1215-chromium.test.js` | C1 (Z1) | I162b | 5 passed (5) | non sollicitée | non (transitif toléré : 36) | porte OK |
| 31 | `src/__tests__/hf-lesbar-1215/zahlen-1215-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 8 passed (8) | non sollicitée | non (transitif toléré : 36) | porte OK |
| 32 | `src/__tests__/hotfix-arbzg-regelung-1113/regelung-rendu-browser.test.js` | C1 (M4.hotfix-arbzg-schalter) | FAIT I146b + I162b | 22 passed (22) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 33 | `src/__tests__/hotfix-ausgabe-art-1113/ausgabe-art-rendu-browser.test.js` | C1 (M4.hotfix-ausgabe-art) | FAIT I146b + I162b | 10 passed (10) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 34 | `src/__tests__/hotfix-tank-1113/tank-rendu-browser.test.js` | C1 (M4.hotfix-tank) | FAIT I146b + I162b | 9 passed (9) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 35 | `src/__tests__/hotfix4-signatur-pad-layout.test.jsx` | C1 (Claude) | I162b | 16 passed (16) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 36 | `src/__tests__/lv-huelle-1216/lv-huelle-1216-chromium.test.jsx` | C1 (Claude) | I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 37) | porte OK |
| 37 | `src/__tests__/m2-link-kopieren-1111/link-kopieren-recht-browser.test.js` | C1 (Claude) | FAIT I146b + I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 38 | `src/__tests__/m8-nuit-css-d-1121/ckl-wer-kontrast-1280.test.js` | C1 (M8) | FAIT I146b + I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 140) | porte OK |
| 39 | `src/__tests__/m9-schrift-1204/ln-band-chromium.test.js` | C1 (M9) | I162b | 22 passed (22) | non sollicitée | non (transitif toléré : 11) | porte OK |
| 40 | `src/__tests__/m9-schrift-1204/plan-veraltet-chromium.test.js` | C1 (M9) | FAIT I146b + I162b | 15 passed (15) | non sollicitée | non (transitif toléré : 36) | porte OK |
| 41 | `src/__tests__/manque-1214/plan-unterkunft-1218-chromium.test.js` | C1 (REPRISE) | I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 42 | `src/__tests__/meine-schritte-v2-1215/meine-schritte-v2-1215-chromium.test.jsx` | C1 (REPRISE) | FAIT I146b + I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 47) | porte OK |
| 43 | `src/__tests__/mobil-b/zahlfeld-urlaub-ereignisse-chromium.test.js` | C1 (M9) | I162b | 5 passed (5) | non sollicitée | non | porte OK |
| 44 | `src/__tests__/mod-gemeinsam-1111/buendeln-1218.test.js` | C1 (REPRISE) | I162b | 3 passed (3) | non sollicitée | non | porte OK |
| 45 | `src/__tests__/mod-unterkunft-1111/p029-uk-karte-format.test.js` | C1 (Claude) | I162b | 1 passed (1) | non sollicitée | non (transitif toléré : 140) | porte OK |
| 46 | `src/__tests__/n2-ecrans-1213/schirme-browser.test.js` | C1 (Z1) | I162b | KEIN-ERGEBNIS | non sollicitée | **OUI, directe** : LohnkostenAblage-Cud9UBvH.js | porte OK · lit la paie → à corriger |
| 47 | `src/__tests__/offenbach-circuit-1204/offenbach-circuit-1204-browser.test.js` | C1 (M10-C2) | I162b | 30 passed / 12 expected fail (42) | non sollicitée | non (transitif toléré : 171) | porte OK |
| 48 | `src/__tests__/parcours-015-1111/tl-abwesenheiten-schirm.test.js` | C1 (Claude) | FAIT I146b + I162b | 3 skipped (3) | non sollicitée | non | porte OK |
| 49 | `src/__tests__/parcours-015-1111/tl-antraege-schirm.test.js` | C1 (Claude) | FAIT I146b + I162b | KEIN-ERGEBNIS | non sollicitée | **OUI, directe** : LohnAusgleichHinweis.jsx | porte OK · lit la paie → à corriger |
| 50 | `src/__tests__/parcours-029-1111/stamm-umbenennen-ohne-recht.test.js` | C1 (Claude) | I162b | 1 passed (1) | non sollicitée | non (transitif toléré : 144) | porte OK |
| 51 | `src/__tests__/parcours-075-1111/antraege-qm-browser.test.js` | C1 (Claude) | I162b | 3 passed (3) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 52 | `src/__tests__/parcours-076-1111/qm-lage-und-vorschau-browser.test.js` | C1 (Claude) | FAIT I146b + I162b | 5 passed (5) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 53 | `src/__tests__/parcours-084-1111/p084-05-offline-miete-browser.test.js` | C1 (Claude) | I162b | 1 passed (1) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 54 | `src/__tests__/parcours-086-1111/lage-dokument-auffaelligkeit-browser.test.js` | C1 (Claude) | FAIT I146b + I162b | 3 passed (3) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 55 | `src/__tests__/parcours-088-1111/doku-ohne-netz-belegt-nichts.rouge.test.js` | C1 (Claude) | FAIT I146b + I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 56 | `src/__tests__/parcours-088-1111/doku-ohne-netz-belegt-nichts.test.js` | C1 (Claude) | FAIT I146b + I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 57 | `src/__tests__/perf-0511/diagnose-register-projektion-lecteurs.test.jsx` | C1 (ASM-41-42) | I162b | 2 failed / 11 passed / 1 skipped (14) | non sollicitée | **OUI, directe** : LohnAusgleichHinweis.jsx | porte OK · lit la paie → à corriger |
| 58 | `src/__tests__/preuves-1111/p024-material-blatt-escape.test.js` | C1 (Claude) | I162b | 1 passed (1) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 59 | `src/__tests__/preuves-1111/p024-material-schicht-bilanz.test.js` | C1 (Claude) | I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 60 | `src/__tests__/preuves-1111/p024-material-zwei-fenster.test.js` | C1 (Claude) | I162b | 1 passed (1) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 61 | `src/__tests__/preuves-1111/p028-einsatzleitung-assistent-doku-browser.test.js` | C1 (M2) | FAIT I146b + I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 62 | `src/__tests__/preuves-1111/p057-lohn-kommunikation.test.js` | C1 (M2) | I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 63 | `src/__tests__/rev-dispoteam-1111/p077-2-team-retour-browser.test.js` | C1 (Claude) | FAIT I146b + I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 64 | `src/__tests__/rev-dispoteam-1111/parcours/p057-lohn-kommunikation.test.js` | C1 (Claude) | I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 65 | `src/__tests__/rev-dispoteam-1111/parcours/p067-gf-team-browser.test.js` | C1 (Claude) | I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 66 | `src/__tests__/rev-fuhrpark-1111/p029-fz-adac-abgelaufen.test.js` | C1 (Claude) | I162b | 1 passed (1) | non sollicitée | non (transitif toléré : 141) | porte OK |
| 67 | `src/__tests__/t45-p60b-client/buerotage-r9-browser.test.jsx` | C1 (M6.diag) | I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 68 | `src/__tests__/t45-tank-tagesabsage/tag-absage-r9-browser.test.jsx` | C1 (M6.diag) | I162b | 8 passed (8) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 69 | `src/__tests__/zahlen-1215/hotfix-zahlen-1215-chromium.test.js` | C1 (REPRISE) | I162b | 8 passed (8) | non sollicitée | non (transitif toléré : 37) | porte OK |
| 70 | `src/__tests__/zero-ouv-1111/p029-fz-adac-abgelaufen.test.js` | C1 (Claude) | I162b | 1 passed (1) | non sollicitée | non (transitif toléré : 141) | porte OK |
| 71 | `src/__tests__/zero-ouv-1111/p029-uk-karte-format.test.js` | C1 (Claude) | I162b | 1 passed (1) | non sollicitée | non (transitif toléré : 140) | porte OK |
| 72 | `src/__tests__/zwei-tabs-c1/ausfuehrung-zwei-tabs.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 5 passed (5) | non sollicitée | non | porte OK |
| 73 | `src/__tests__/zwei-tabs-c1/selbst-stopp-zwei-tabs.test.js` | C1 (REPRISE) | I162b | 4 passed (4) | non sollicitée | non | porte OK |
| 74 | `src/modules/abwesenheit/__tests__/b4-urlaub-aenderung-doppelklick-browser.test.jsx` | C1 (M10-B4) | I162b | 2 passed (2) | non sollicitée | non | porte OK |
| 75 | `src/modules/assistent/__tests__/integration-josan-reiter-1213-browser.test.jsx` | C1 (Z1) | I162b | 6 passed (6) | non sollicitée | non (transitif toléré : 39) | porte OK |
| 76 | `src/modules/dispoteam/__tests__/p047-team-schirm-browser.test.js` | C1 (Claude) | FAIT I146b + I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 77 | `src/modules/einsatzsteuerung/__tests__/planungspanel-1218-chromium.test.js` | C1 (REPRISE) | I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 78 | `src/modules/erfahrung/__tests__/erfahrung-wahl-zeilen-chromium.test.js` | C1 (M9) | I162b | 47 passed (47) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 79 | `src/modules/fuhrpark/__tests__/diag-1119-fuhrpark-pdf.test.jsx` | C1 (M6.diag) | I162b | 6 passed (6) | non sollicitée | non (transitif toléré : 4) | porte OK |
| 80 | `src/modules/koordination/__tests__/f1-stamm-start-suche-1218-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 81 | `src/modules/kraftstoff/__tests__/b1b5-wahl-zeilen-chromium.test.js` | C1 (M9) | I162b | 29 passed (29) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 82 | `src/modules/kraftstoff/__tests__/css-hotfix-1202-teile-zeilen-chromium.test.jsx` | C1 (M9) | I162b | 9 passed (9) | non sollicitée | non (transitif toléré : 36) | porte OK |
| 83 | `src/modules/kraftstoff/__tests__/kommentar-label-chromium.test.js` | C1 (M9) | I162b | 25 passed (25) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 84 | `src/modules/kraftstoff/__tests__/lexoffice-schluessel-320-chromium.test.js` | C1 (M9) | I162b | 5 passed (5) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 85 | `src/modules/kraftstoff/__tests__/stellvertretend-datei-breite-chromium.test.js` | C1 (M9) | I162b | 6 passed (6) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 86 | `src/modules/ma-einreichen/__tests__/c25-antraege-css-chromium.test.jsx` | C1 (REPRISE) | I162b | 6 passed (6) | non sollicitée | non (transitif toléré : 36) | porte OK |
| 87 | `src/modules/ma-suche/__tests__/ma-suche-ersatz-1218-chromium.test.js` | C1 (REPRISE) | I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 88 | `src/modules/maB3/__tests__/css-hotfix-1202-akte-im-blatt-chromium.test.jsx` | C1 (M9) | I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 36) | porte OK |
| 89 | `src/modules/maDesign2/__tests__/stunden-konto-erklaerung-1202-chromium.test.js` | C1 (M9) | I162b | 12 passed (12) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 90 | `src/modules/material/__tests__/fehler-hint-rot-chromium.test.js` | C1 (M9) | I162b | 24 passed (24) | non sollicitée | non (transitif toléré : 36) | porte OK |
| 91 | `src/modules/material/__tests__/verlust-hint-chromium.test.js` | C1 (M9) | I162b | 31 passed (31) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 92 | `src/modules/planspiel1215/host/__tests__/montagen-browser-1218.test.js` | C1 (PLANSPIEL) | FAIT I146b + I162b | 5 passed (5) | non sollicitée | non (transitif toléré : 81) | porte OK |
| 93 | `src/modules/planspiel1215/host/__tests__/planspiel-1215-sicherheit.test.js` | C1 (Claude) | À FAIRE I146b | KEIN-ERGEBNIS | non sollicitée | non (transitif toléré : 35) | porte OK |
| 94 | `src/modules/planspiel1215/host/__tests__/seit-browser-1218.test.js` | C1 (PLANSPIEL) | FAIT I146b + I162b | 8 passed (8) | non sollicitée | non (transitif toléré : 47) | porte OK |
| 95 | `src/modules/planspiel1215/host/pupitre/__tests__/pupitre-probe-1218-chromium.test.js` | C1 (REPRISE) | I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 96 | `src/modules/planspiel1215/liste/__tests__/liste-1218-chromium.test.js` | C1 (REPRISE) | I162b | 8 passed (8) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 97 | `src/modules/planspiel1215/liste/__tests__/liste-h6-chromium.test.js` | C1 (REPRISE) | I162b | 5 passed (5) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 98 | `src/modules/statistik/__tests__/c-stat-04-lohnkosten-periode-knoepfe.test.jsx` | C1 (Claude) | I162b | KEIN-ERGEBNIS | non sollicitée | **OUI, directe** : LohnkostenAblage.jsx | porte OK · lit la paie → à corriger |
| 99 | `src/modules/statistik/__tests__/c-stat-09-perioden-tabs-daumenbreit.test.jsx` | C1 (Claude) | I162b | 3 passed (3) | non sollicitée | non (transitif toléré : 66) | porte OK |
| 100 | `src/modules/tagesbericht/__tests__/netz-echt-alles-text-1202-chromium.test.js` | C1 (M9) | I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 101 | `src/modules/tagesbericht/__tests__/netz-echt-text-1202-chromium.test.js` | C1 (M9) | I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 102 | `src/modules/telPremium/__tests__/t3-zentrale-chromium.test.jsx` | C1 (REPRISE) | FAIT I146b + I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 47) | porte OK |
| 103 | `src/modules/v2/anschluss/__tests__/ecrans-echt-1218-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 104 | `src/modules/v2/anschluss/__tests__/lot7-fortschritt-1218-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 105 | `src/modules/v2/anschluss/__tests__/maxalter-heiss-1219-browser.test.jsx` | c2 | FAIT I146b + I162b | 1 passed (1) | non sollicitée | non | porte OK |
| 106 | `src/modules/v2/ansicht/__tests__/c2-maquette-choix.test.jsx` | c2 | FAIT I146b + I162b | 5 passed (5) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 107 | `src/modules/v2/ansicht/__tests__/c2-maquette-maoptionen.test.jsx` | c2 | FAIT I146b + I162b | 10 passed (10) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 108 | `src/modules/v2/ansicht/__tests__/c2-maquette-nachweis.test.jsx` | c2 | À FAIRE I146b | 5 passed (5) | sollicitée, remplie | non (transitif toléré : 1) | porte OK |
| 109 | `src/modules/v2/ansicht/__tests__/c2-maquette-nutzen.test.jsx` | c2 | À FAIRE I146b | 10 passed (10) | sollicitée, remplie | non (transitif toléré : 4) | porte OK |
| 110 | `src/modules/v2/ansicht/__tests__/c2-maquette-pilot.test.jsx` | c2 | À FAIRE I146b | 6 passed (6) | sollicitée, remplie | non (transitif toléré : 4) | porte OK |
| 111 | `src/modules/v2/ansicht/__tests__/c2-maquette-stammqualitaet.test.jsx` | c2 | FAIT I146b + I162b | 13 passed (13) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 112 | `src/modules/v2/ansicht/__tests__/c2-maquette-strategie.test.jsx` | c2 | FAIT I146b + I162b | 6 passed (6) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 113 | `src/modules/v2/ansicht/__tests__/c2-maquette-tafel.test.jsx` | c2 | À FAIRE I146b | 5 passed (5) | sollicitée, remplie | non (transitif toléré : 1) | porte OK |
| 114 | `src/modules/v2/ansicht/__tests__/c2-maquette-zeit.test.jsx` | c2 | FAIT I146b + I162b | 5 passed (5) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 115 | `src/modules/v2/ansicht/__tests__/c2-recette-an-1219-chromium.test.jsx` | c2 | À FAIRE I146b | 24 passed (24) | sollicitée, remplie | non (transitif toléré : 1) | porte OK |
| 116 | `src/modules/v2/ansicht/__tests__/c2-zeit-schnitt-1219.test.jsx` | c2 | FAIT I146b + I162b | 5 passed (5) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 117 | `src/modules/v2/ansicht/__tests__/c2-zugang-1219-chromium.test.jsx` | c2 | FAIT I146b + I162b | 8 failed / 13 passed / 1 expected fail (22) | sollicitée, remplie | non (transitif toléré : 1) | porte OK |
| 118 | `src/modules/v2/ansicht/__tests__/ecrans-172-1217-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 119 | `src/modules/v2/ansicht/__tests__/namen-releve-1219.test.jsx` | C1 (REPRISE) | À FAIRE I146b | 1 passed (1) | non sollicitée | non (transitif toléré : 4) | porte OK |
| 120 | `src/modules/v2/ansicht/ausfuehrung/__tests__/ausfuehrung-audit19-1218-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 121 | `src/modules/v2/ansicht/bedingungen/__tests__/bedingungen-libell-1218-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 122 | `src/modules/v2/ansicht/entscheidung/__tests__/entscheidung-anlegen-a2-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 123 | `src/modules/v2/ansicht/ergebnis/__tests__/ergebnis-1218-chromium.test.js` | C1 (REPRISE) | I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 124 | `src/modules/v2/ansicht/glossar/__tests__/glossar-a30-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 125 | `src/modules/v2/ansicht/karte/__tests__/liste-karte-1219-chromium.test.js` | c2 | FAIT I146b + I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 126 | `src/modules/v2/ansicht/krise/__tests__/krise-voll-1218-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 6 passed (6) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 127 | `src/modules/v2/ansicht/lage/__tests__/lage-voll-1218-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 8 passed (8) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 128 | `src/modules/v2/ansicht/lagegesten/__tests__/lage-gesten-1218-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 129 | `src/modules/v2/ansicht/mz/__tests__/mz-1218-chromium.test.js` | C1 (REPRISE) | À FAIRE I146b | 4 passed (4) | non sollicitée | non (transitif toléré : 48) | porte OK |
| 130 | `src/modules/v2/ansicht/selbst/__tests__/selbst-faelle-1217-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 6 passed (6) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 131 | `src/modules/v2/ansicht/selbst/__tests__/selbst-rueck-recht-a44.test.jsx` | C1 (REPRISE) | I162b | 9 passed (9) | non sollicitée | non (transitif toléré : 10) | porte OK |
| 132 | `src/modules/v2/ansicht/terrain/__tests__/terrain-1218-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 133 | `src/modules/v2/ansicht/tranchevgl/__tests__/c2-r3-tranche-telefon-1219-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 3 passed (3) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 134 | `src/modules/v2/ansicht/tranchevgl/__tests__/vergleich-tranche-1218-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 135 | `src/modules/v2/ansicht/ueberwachung/__tests__/ueberwachung-r8-chromium.test.js` | C1 (REPRISE) | I162b | 7 passed (7) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 136 | `src/modules/v2/ansicht/umfang/__tests__/lage-umfang-1218-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 137 | `src/modules/v2/ansicht/verantwortlich/__tests__/bestaetigung-verantwortlich-1219-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 138 | `src/modules/v2/ansicht/verantwortlich/__tests__/relecture-verantwortlich-fokus-1219-chromium.test.js` | c2 | FAIT I146b + I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 139 | `src/modules/v2/ansicht/warum/__tests__/warum-1218-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 140 | `src/modules/v2/ansicht/warum/__tests__/warum-parcours-1218-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 141 | `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-1219-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 9 passed (9) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 142 | `src/modules/v2/ansicht/zweiter/__tests__/a32-zweiter-1219-chromium.test.js` | C1 (REPRISE) | I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 143 | `src/modules/v2/ansicht/zwilling/__tests__/relecture-graphe-fokus-1219-chromium.test.js` | c2 | FAIT I146b + I162b | 2 passed (2) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 144 | `src/modules/v2/ansicht/zwilling/__tests__/zwilling-audit-1218-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 145 | `src/modules/v2/ansicht/zwilling/__tests__/zwilling-d2-1218-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 146 | `src/modules/v2/ansicht/zwilling/__tests__/zwilling-echt-1218-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 147 | `src/modules/v2/ansicht/zwilling/__tests__/zwilling-finition-1218-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 148 | `src/modules/v2/ansicht/zwilling/__tests__/zwilling-graphe-1219-chromium.test.js` | c2 | FAIT I146b + I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 149 | `src/modules/v2/ansicht/zwilling/__tests__/zwilling-suite-1218-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 5 passed (5) | sollicitée, remplie | non (transitif toléré : 1) | porte OK |
| 150 | `src/modules/v2/audit104/__tests__/heute-zuerst-host-1219-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 7 passed (7) | non sollicitée | non (transitif toléré : 48) | porte OK |
| 151 | `src/modules/v2/quellen/__tests__/quellen-montage-1218-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 5 passed (5) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 152 | `src/modules/v2/quellen/__tests__/widerspruch-lage-a42-1219-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 5 passed (5) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 153 | `src/modules/v2/recette/__tests__/r34-ecrans-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 19 passed (19) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 154 | `src/modules/v2/recette/__tests__/terrain-recette-1218-chromium.test.js` | C1 (REPRISE) | FAIT I146b + I162b | 6 passed (6) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 155 | `src/modules/verwaltung/__tests__/b4-madokumente-personwechsel-browser.test.jsx` | C1 (M10-B4) | I162b | 3 passed (3) | non sollicitée | non | porte OK |
| 156 | `src/modules/verwaltung/__tests__/b4-plansperre-ehrlich-browser.test.jsx` | C1 (M10-B4) | I162b | 2 passed (2) | non sollicitée | non | porte OK |
| 157 | `src/modules/verwaltung/__tests__/b4-plansperre-lage-medizin-browser.test.jsx` | C1 (M10-B4) | I162b | 1 passed (1) | non sollicitée | non | porte OK |
| 158 | `src/modules/verwaltung/__tests__/b4-verwaltung-lesefehler-refetch-browser.test.jsx` | C1 (M10-B4) | I162b | 1 passed (1) | non sollicitée | non | porte OK |
| 159 | `src/modules/verwaltung/__tests__/kontoview-team-rollen-laedt-1207.test.jsx` | C1 (M3) | FAIT I146b + I162b | 7 passed (7) | non sollicitée | non | porte OK |
| 160 | `src/modules/zwillingRegler/__tests__/hotfix-ue-schmal-1214-browser.test.jsx` | C1 (ULTRA) | I162b | 3 passed (3) | non sollicitée | non (transitif toléré : 36) | porte OK |
| 161 | `src/modules/zwillingRegler/__tests__/integration-fristen-held-1213-browser.test.jsx` | C1 (Z1) | I162b | 5 passed (5) | non sollicitée | non (transitif toléré : 35) | porte OK |
| 162 | `src/modules/zwillingRegler/__tests__/integration-mz-zusatz-1213-browser.test.jsx` | C1 (Z1) | FAIT I146b + I162b | 4 passed (4) | non sollicitée | non (transitif toléré : 47) | porte OK |
| 163 | `src/modules/zwillingRegler/__tests__/integration-ue-spalte-1213-browser.test.jsx` | C1 (Z1) | I162b | 6 passed (6) | non sollicitée | non (transitif toléré : 36) | porte OK |
| 164 | `src/styles/refonte/__tests__/hint-err-warn-paie-chromium.test.js` | C1 (M9) | FAIT I146b + I162b | KEIN-ERGEBNIS | non sollicitée | **OUI, directe** : LohnabzuegeTab.jsx | porte OK · lit la paie → à corriger |
| 165 | `src/styles/refonte/__tests__/hint-fehler-chromium.test.js` | C1 (M9) | I162b | 33 passed (33) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 166 | `src/styles/refonte/__tests__/hint-fehler-paie-chromium.test.js` | C1 (M9) | FAIT I146b + I162b | KEIN-ERGEBNIS | non sollicitée | **OUI, directe** : LohnBereich.jsx | porte OK · lit la paie → à corriger |
| 167 | `src/styles/refonte/__tests__/hint-fehler-verwaltung-controlling-chromium.test.js` | C1 (M9) | FAIT I146b + I162b | 27 passed (27) | non sollicitée | non (transitif toléré : 1) | porte OK |
| 168 | `src/styles/refonte/__tests__/hint-rot-latent-chromium.test.js` | C1 (M9) | FAIT I146b + I162b | 12 failed / 103 passed (115) | non sollicitée | **OUI, directe** : woche.js, LohnAusgleichHinweis.jsx, AbwesenheitenView.jsx, nachweis.js | porte OK · lit la paie → à corriger |
| 169 | `src/styles/refonte/__tests__/hint-rot-urlaub-zahlfeld-chromium.test.js` | C1 (M9) | I162b | 30 passed (30) | non sollicitée | non (transitif toléré : 1) | porte OK |
