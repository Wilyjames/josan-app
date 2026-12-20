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

### 3. suite demandée par COORD3 (22:24Z), en commit au-dessus
- `src/modules/ma-design/seedPalette.js` l.95 : même défaut, même correction (motifs négatifs « **/*lohn*/** » ET « **/*lohn* », toute casse). Banc neuf `src/modules/ma-design/__tests__/seedPalette-glob-1219.test.js` (charge le module sous bank-wache + texte des motifs) : 2/2 en UTC et Berlin, 0 refus ; SANS la correction : crash du worker, refus « listage lohn/ » (UTC et Berlin). Le banc existant `seed-palette.test.js` reste 3/4 : son 2e test dépend de `woche.js` (paie, bouchon) = NON PROUVÉ (paie) ; non lié à la correction.
- Même ensemble de fichiers trouvés avant/après, par les NOMS (git ls-files, glob corrigé réellement exécuté sous bank-wache) : seedPalette 10 = 10, SelbstWahl 1 = 1, 0 nom « lohn » dans l'ensemble d'avant, 0 listage refusé.
- dist : EMPREINTES sha256 des 196 fichiers hors paie, base 2e1a4b21bd contre cette branche : identiques. Les 6 fichiers de paie du dist ne sont comparés que par nom et taille : identiques.
- VERNETZUNG-ZUORDNUNG.json reste contrôlé : banc neuf `src/lib/vernetzung/__tests__/zuordnung-ohne-paie-1219.test.js` (5 tests, UTC et Berlin, 0 refus). Il compare au fichier committé tout ce qui ne vient pas d'une source de paie : lignes hors quelle DL, luecken, loeschen, lots hors V11/V12. Contre-épreuve : un motif changé dans vernetzung-bauen.mjs → 2 rouges. Avant ce lot, seul `domaenen-bauen.mjs --check` (stufe-v1, par hasard) et `tests/ablaeufe-1216/vernetzung-banc.test.mjs` (NON PROUVÉ, paie) le contrôlaient. NON PROUVÉ (paie, source non lue) : les lignes de quelle DL, les totaux, les lots V11/V12 et VERNETZUNG-LOSE.md.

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

## Rouge connu, déclaré
- `tests/ablaeufe-1216/vernetzung-banc.test.mjs` l.15-17 attend le statut 0 de `vernetzung-bauen.mjs --check`. Ce `--check` répond maintenant « NICHT GEPRÜFT » (exit 2) tant qu'une source de paie est écartée par le nom : ce banc est donc rouge par construction. Il était déjà NON PROUVÉ (il lit lui-même la paie) et n'est pas lancé. Le contrôle de VERNETZUNG-ZUORDNUNG.json hors paie est repris par `zuordnung-ohne-paie-1219.test.js`.
