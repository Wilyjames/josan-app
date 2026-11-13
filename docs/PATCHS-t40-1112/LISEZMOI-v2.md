# PATCH T40 voie (B) étapes 3–4, **v2**, après le verdict de chef-lib-a (bus 0wqo)

Fichier : `t40-graph-rein-v2.patch` (md5 dans le message du bus). Il **REMPLACE** `t40-graph-rein.patch` (v1, à ne pas
poser). Base : m2/t40-waechter-1112 @d261b5db5b. `git apply --check` passe. Il touche **23 fichiers, à poser ENSEMBLE**.
Aucun fichier existant ne change de nombre de lignes : chaque ligne est modifiée sur place, ou un import est ajouté sur
une ligne existante.

## Ce qui a changé depuis la v1
1. **Le banc lisait mal (verdict chef-lib-a, juste).**
   - `t40-regel-graph-rein` lit maintenant TOUS les imports : ceux posés sur une ligne existante (`…; import … from`),
     les `export … from`, et les imports DYNAMIQUES à chemin littéral (`import("…")`).
   - Un module interdit est un POINT DE COUPE : le banc n'entre pas dedans. Les arêtes vues seulement à travers
     storage.js ou backendFlag.js (par ex. frische.js) ne sont donc pas comptées. Elles ne sont pas sur le chemin de
     la règle.
   - Résultat sur la base + v1 : ROUGE, 6 arêtes, plus 2 avec T47 ; voir le tableau.
2. **schalterKarte.js v2 :** le lecteur rend la CARTE ENTIÈRE. Il exporte `readFromKarte()` (même contrat que
   backendFlag : objet, `{}` si illisible) et `schalterAn(d)` (`readFromKarte()[d] === "an"`). backendFlag pose
   `schalterLeserSetzen(readFromKarte)`. Donc les modules qui lisent `readFromKarte()[clé] === "ein"` ne changent
   QUE leur ligne d'import, avec le même nom.
3. **akteurKarte.js (NEUF, aucun import) :** `verlaufAkteur()` lu sans le journal. verlauf.js pose `() => AKTEUR`,
   sur la ligne de sa propre fonction verlaufAkteur.

## Les arêtes, fichier par fichier
| # | fichier : ligne | arête | coupe | qui pose |
|---|---|---|---|---|
| 1 | src/lib/vertrag.js:1 | → backendFlag (schalterAn) | import de `./schalterKarte.js` | chef-lib-a |
| 2 | src/lib/geldSicht.js:28 | → backendFlag (readFromKarte) | import de `./schalterKarte.js`, même nom | chef-lib-a |
| 3 | src/lib/datevPersonalnr.js:27 | → verlauf (verlaufAkteur) | import de `./akteurKarte.js` ; verlauf.js:231 pose le lecteur | chef-lib-a |
| 4 | src/lib/planungsAssistent.js:16, :22 | → sentinelle, → geo | `./planbarkeitMelder.js`, `./geoNaehe.js` ; sentinelle.js:29 pose le témoin | chef-lib-a |
| 5 | src/modules/einsatzsteuerung/logic.js:46, :52 | → geo, → backendFlag | `geoNaehe.js`, `schalterKarte.js` | porteur (relu par chef-lib-a) |
| 6 | src/modules/unterkunft/logic.js:23 | → geo | `geoNaehe.js` | porteur |
| 7 | src/modules/lohn/nachweis.js:34 | → backendFlag (schalterAn as nwSchalterAn) | `schalterKarte.js` | porteur |
| 8 | src/modules/verwaltung/plansperreFunktion.js:47 | → backendFlag (readFromKarte) | `schalterKarte.js`, même nom | porteur |
| 9 | src/modules/verwaltung/sipo425.js:22 | → backendFlag (readFromKarte) | `schalterKarte.js`, même nom | porteur |
| 10 | src/modules/verwaltung/medizinUrteil.js:161 | → supabase.js (import DYNAMIQUE) | **exception DÉCLARÉE**, aucun changement : seulement si aucun RPC n'est posé (`medizinRpcSetzen`). L'edge posera un RPC qui LÈVE, et le banc d'égalité de l'étape 5 prouvera qu'il n'est jamais appelé. Le banc vérifie la forme exacte de cette ligne | — |
| T47-a | src/lib/lnOptimierung.js:38 | → backendFlag (schalterAn as fzSchalterAn) | même ligne : `./schalterKarte.js` | chef-lib-a, avec T47 |
| T47-b | src/modules/lohn/minijobMindest.js:15 | → backendFlag (schalterAn) | même ligne : `../../lib/schalterKarte.js` | porteur, avec T47 |

Les modules neufs ne contiennent aucun import ni aucun `window` / `localStorage` / `import.meta`, et le banc le
vérifie : `schalterKarte.js`, `geoNaehe.js` (seulement format.js), `planbarkeitMelder.js` et `akteurKarte.js`.
Les lecteurs posés au chargement :
- `backendFlag.js:20` : `schalterLeserSetzen(readFromKarte)` ;
- `sentinelle.js:29` : le témoin ;
- `verlauf.js:231` : l'acteur.

## Les bancs touchés (DÉCLARÉS : aucune assertion retirée)
- `ba06-b2-urlaub-ohne-vertrag` l.16 : le vi.mock vise schalterKarte.js. Avec l'ancien mock : rouge, 1 sur 10.
- `lohn1-n1-n2-feiertag-vertrag-und-verlauf` l.6 : un SECOND vi.mock, schalterKarte.js, avec le même corps, ajouté sur
  la même ligne. Sans lui : rouge, 2 tests (N1/N2 « interrupteur AN »).
- `u4-3-nur-die-matrix` F14 : la regex accepte aussi `lib/geoNaehe.js` (même liste blanche).
- **`src/lib/echtzeitKarte.js` (GÉNÉRÉ)** : une ligne change. `"chat:bilanz"` perd la racine `["antraege"]`.
  - Cause, mesurée sur la base : LohnBereich.jsx (requête ["antraege","lohn"]) → nachweis.js → backendFlag.js, qui
    NOMME "chat:bilanz" (chatBilanzServer). Ce n'était pas une vraie lecture. La carte devient plus juste : une
    invalidation inutile en moins.
  - **À régénérer par l'instrument** (`node scripts/echtzeit-karte.mjs`) au moment de la pose, sur la base du jour :
    ne pas prendre ma ligne telle quelle si la base a bougé (T47 a aussi régénéré cette carte).

## Bancs joués (patch v2 posé, ./node_modules/.bin/vitest, env -u des 15 variables, filtre transitif : 0 NAV)
- 547 fichiers voisins : tout banc qui nomme un des fichiers ou interrupteurs ci-dessus, ou schalterAn / readFromKarte.
  Résultat : 544 verts et 1 sauté, avant les deux corrections. Puis w2-datenschicht (la carte), lohn1-n1-n2,
  lohn1-buero-revue et les 2 bancs T40 : 5/5 (42 tests). Les 7 bancs de la carte temps réel : 7/7.
- T40 : graphe pur 2/2 ; schalterKarte = backendFlag 3/3 (4 cartes avec clés « an » et « ein », la carte entière,
  l'acteur et datevPnrSperre ; sans lecteur ou lecteur en panne : AUS / null).
