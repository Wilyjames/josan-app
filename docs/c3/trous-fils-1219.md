# K-TROUS-FILS (C3, 19.12.2026, train 5) — bancs d'autres lots que la mesure de K-WACHE-FILS a trouvés troués

Source : docs/c3/wache-fils-1219.md, section « Mesure d'impact ». Base : c3/wache-fils-1219 @2e1a4b21bd. Outillage de bancs : aucune clé, aucune paie lue, aucune garde touchée.

## Corrigés (plus strict seulement)

### 1. vernetzung/stufe-v1 (src/lib/vernetzung/__tests__/stufe-v1.test.js)
- l.71 : le `git grep` reçoit la pathspec de paie complète (positif « src » de 1er niveau, RÈGLE PATHSPEC). La garde commune exige en plus l'ancienne exclusion `**/lohn*` : elle est donnée aussi (garde inchangée).
- Le fils `docs/ablaeufe-1217/vernetzung-bauen.mjs` (importé par `scripts/vernetzung/domaenen-bauen.mjs --check`) : `lies()` écarte PAR LE NOM (lohn n'importe où dans le chemin, /i, AbwesenheitenView, vertretungQuelle, woche.js) AVANT toute lecture : le fichier de paie de la dissection n'est plus ouvert.
- Conséquence déclarée : (a) une source de paie écartée rend une liste vide ; (b) l'écriture du script est REFUSÉE (exit 2) dans ce cas, pour ne jamais écrire un fichier amputé ; (c) son `--check` répond « NICHT GEPRÜFT » (exit 2), jamais « à jour » ; (d) le contrôle et l'écriture ne tournent plus qu'à l'appel direct du script : avant, l'import par domaenen-bauen.mjs --check déclenchait aussi, par hasard, la comparaison de VERNETZUNG-ZUORDNUNG.json. domaenen.gen.js reste comparé comme avant.

### 2. zwilling/jumeau-fonctions-1216 (src/lib/zwilling/__tests__/jumeau-fonctions-1216.test.js)
- DIAGNOSTIC CORRIGÉ : le listage n'est PAS dans `scripts/adapt-jumeau-1216/entsprechung.mjs` (ce script n'a aucun glob ni fdir). Il vient du worker vitest : la transformation de `src/modules/zwillingRegler/selbst/SelbstWahl.jsx` (`import.meta.glob("../../*/autopilot*/selbst.js")`) liste src/modules/lohn/ par fdir (pile du journal).
- Correction : 1 fichier d'app, la liste de motifs du glob reçoit deux motifs négatifs `!../../*[lL][oO][hH][nN]*/**` et `!../../*[lL][oO][hH][nN]*`. MESURÉ : le motif `…/**` seul n'empêche PAS le listage du dossier ; il faut le motif sans `/**` (tinyglobby, sous la wache : forme « /** » seule = refus, forme sans « /** » = 0 listage).
- Résultat de l'app inchangé : 0 fichier selbst.js sous un dossier « lohn » (compte par les noms) ; dist identique (196 fichiers hors paie, noms et tailles).
- Non corrigé, nommé : `src/modules/ma-design/seedPalette.js` l.95 a le même défaut (`import.meta.glob("../**/seedPalette.*.js")`, branche DEV). Le banc jumeau ne le charge pas (contre-épreuve : sans lui, vert). À corriger quand un banc le charge.

## NON PROUVÉ, nommés, JAMAIS lancés par ce lot (8)
- NON PROUVÉ (paie chargée) — un fils charge des modules de paie :
  - `src/__tests__/r355-css-kommentare-build.test.js`
  - `src/__tests__/vt2609/welt/dispo-lauf3-klasseur.test.js`
  - `src/lib/__tests__/r3637a-sentinelle-ma-schreibt-nicht.test.js`
- NON PROUVÉ (paie) — le banc lit lui-même un fichier de paie (source = paie, non lue) :
  - `src/lib/__tests__/n429-ein-feld-geaendert-zwei-schluessel-geschrieben.test.js`
  - `tests/ablaeufe-1216/katalog-banc.test.mjs`
  - `tests/ablaeufe-1216/vernetzung-banc.test.mjs`
- NON PROUVÉ (serveur) — serveur de l'app lancé dans un fils, sans wache :
  - `src/modules/planspiel1215/__tests__/maquette-sichtbar-1218.test.js`
  - `src/modules/planspiel1215/host/__tests__/visuel-1219-browser.test.js`
