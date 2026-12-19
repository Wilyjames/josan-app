# C2-ZUGANG-ROUGES (lot interne I49, 19.12.2026) — les 3 rouges vus par PATCHS-JS

Base : `reprise/pose-1218-m` @ e1543740a3 ; contre-épreuve : pose n @ d740a110be. Rapport source :
`docs/plan-1217/compte2/besoins/js-correctifs/LISEZ-MOI.md` (`reprise/c2-patchs-js-1219` @ 9822f93cfb).

| # | Banc rouge | Cause exacte | Correctif (branche d'origine, nouveau commit) |
|---|---|---|---|
| 1 | `zugangc1/__tests__/zugang-c1-aus-1219.test.jsx` ① (pose m + ZUGANG-C1) | Empreinte sha256 UNIQUE écrite sur 2a5c88e806 ; la pose a avancé (`ansicht/stil.js` changé par 1118ecc255 et suivants) : tout rendu AUS change, sans faute du lot. | `reprise/c2-zugang-c1-1219` : fusion de la pose m ; le json garde une entrée par **pose pure** (m @ e1543740a3, n @ d740a110be), écrite sur la pose SANS le lot (`ZC1_AUS_SCHREIBEN=<pose>`, le banc copié seul) ; le banc exige l'égalité avec l'une d'elles. |
| 2 | `warum/__tests__/warum-1218.test.jsx` ⑥ « Teile.jsx : aucune ligne ajoutée » | ZUGANG-C1 complétait la ligne `V2Stil` de Teile.jsx (`<ZugangC1Stil />`) ; la garde (zone warum, compte 1) n'admet que l'import et `{children}`. | Teile.jsx **à l'octet de la pose** ; `<ZugangC1Stil />` posé après `<V2Stil />` dans V2LageVoll.jsx et V2Dossier.jsx (lignes complétées, nombre de lignes inchangé). Krise : voir BESOIN COMPTE 1 ci-dessous. |
| 3 | `v2/dossier/__tests__/reinheit.test.js` (ZWEI-TABS-C1) | Le banc `src/__tests__/zwei-tabs-c1/dossier-r6-zwei-tabs-pglite.test.js`, hors de la V2, contient « v2/dossier » (import et en-tête). | `reprise/c2-zwei-tabs-c1-1219` : banc déplacé tel quel sous `src/modules/v2/dossier/__tests__/` (deux chemins d'import) ; ① reste `it.fails` (rouge avec `ZWEI_TABS_ROT=1`). Le banc de PATCHS-JS (`js-correctifs/bancs/dossier-r6-zwei-tabs-pglite.test.js.txt`) va donc à ce chemin, avec les deux mêmes imports (`../../../../__tests__/zwei-tabs-c1/_zwei-tabs.js`, `../speicher.js`). |

## BESOIN COMPTE 1
- `01-V2Krise-ZugangC1Stil.patch` : `src/modules/v2/ansicht/V2Krise.jsx` (ligne d'import et `<V2Stil />` complétées →
  `<V2Stil /><ZugangC1Stil />`), garde `warum/__tests__/warum-fahrten-1218.test.jsx` ③ (le complément retiré comme les
  autres), et `GEMELDET_KRISE` vidée dans le banc chromium. Sans lui, Krise (P) et Krise 16:40 gardent des cibles de
  2.25rem au téléphone (LISTÉES, Krise seulement). Vérifié appliqué sur la branche : warum-fahrten 23, zwilling-finition 15,
  ecrans-echt 21, krise-selbst 22, aus-1219 4, chromium 9/9, UTC et Berlin.
- Hors de ce lot, constatés : `warum-dossier-aus-1218` 3 rouges sur la pose m PURE ; `warum-1218` ⑥ « App.jsx … identiques »
  et `ecrans-echt-1218` ⑤ (même garde) rouges sur la pose n PURE (App.jsx changé par la pose n) ; `reprise/c2-stil-cle-1219` @ 7a572aadc0 complète aussi la ligne
  `V2Stil` de Teile.jsx → `warum-1218` ⑥ « Teile.jsx » rouge sur cette branche (même garde que le rouge 2).

## Fusion avec la pose n (conflits, résolution prouvée)
- `V2Dossier.jsx`, `V2LageVoll.jsx` (import) : la ligne de la pose n + le complément `ZugangC1Stil`.
- `V2LageVoll.jsx` Kette : la ligne de la pose n (`<ol className="v2l-kette">`, plus de style en ligne ; `lageKetteStil` inutile).
- `_c2-maquette-gemeinsam.js` : la version de la pose n. `fichenIndex.json`, `schalterManifest.json` : régénérés par
  `scripts/zwilling-fichen-index.mjs` et `scripts/messung-schalter-manifest.mjs`.
- Avec STIL-CLE (concept:v2_zugang_1219) : Teile.jsx n'est plus touché par ZUGANG-C1, il n'y a plus de conflit sur
  `V2Stil` ; Kette : `style={v2ZugangAn() ? undefined : lageKetteStil()}` sur la pose m, la ligne de la pose sur la pose n.
  Les deux clés restent.

## Bancs ZUGANG-C1 rendus indépendants de la pose
- `aus-1219` ② et chromium « clé AUS » : ne présument plus le style en ligne de la Kette ni la hauteur 2.5rem de
  « Festgestellt » (la pose n a changé les deux) ; la preuve AUS = octet reste ① ; le chromium AUS vérifie en plus
  qu'aucune règle `:root .v2e` (feuille ZUGANG-C1) n'est dans le document.
