# I175 C2-GRAPH-UK-ID — D-1 (sonde pilotDaten) sur la tête f6a860c6f8 (compte 2, 19.12.2026)

**Verdict : D-1 CADUQUE sur la tête (preuve statique). Sonde : NON PROUVÉE sous le surveillant. Aucun patch pour le compte 1.**

## Preuve statique (git, aucune exécution de paie)
- La cause de D-1 était ab13ac3856 (C2-ROUGES-BASE g) : `vergleich/echt.js` passé à `vergleichEcht(l, v2)`, alors que
  `pilotDaten.js` et `PilotBranche.jsx` appellent `vergleichEcht(stand, { heute })` → « V2-Verdikte nicht gelesen ».
- `git merge-base --is-ancestor ab13ac3856 f6a860c6f8` → **faux** : ab13ac3856 n'est pas dans la tête.
- Sur la tête, `src/modules/v2/vergleich/echt.js:13` : `export function vergleichEcht(stand, { heute = "" } = {})` (signature
  d'origine, 5401060324) ; `ansicht/pilot/pilotDaten.js:19` l'appelle avec `(stand, { heute })` ; `PilotBranche.jsx:94` aussi.
- Le patch d1 v2 (a463b2d3c3, `d1-pilot-vergleich-tag.patch`) ne s'applique plus (`git apply --check` : sicht.js, echt.js,
  vergleich-r11 refusés) et n'a plus d'objet : il rétablissait justement la signature `(stand, { heute })`.

## Sonde (`sonde-pilotdaten-d1-1219.test.jsx.txt`, recopiée ici sans changement)
Posée en `src/modules/v2/ansicht/pilot/__tests__/` et lancée sous `paie-garde.wache.mjs` (UTC et Europe/Berlin) : elle lève au
chargement, `garde de paie : lecture refusée (woche.js)` (chaîne einsatzsteuerung/wochePruefen.js). Un `vi.mock` par nom de
`src/lib/woche.js` (weekEinsaetze, packWeek, emptyBlock…) remplacerait le calcul de semaine que la sonde mesure : le résultat ne
prouverait rien. Non contourné → **NON PROUVÉ** par exécution. Fichier retiré après l'essai (rien de commité dans src/).
Si le compte 1 veut la preuve par exécution : poser la sonde telle quelle, sur la tête, hors surveillant (voie a, C1).
