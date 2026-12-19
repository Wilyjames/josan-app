# BESOIN COMPTE 1 — D-1 · une seule signature pour `vergleichEcht` : `(stand, { heute })` (C2-CORRIGE-DELTA-N, lot I70, v2)

19.12.2026 · compte 2 · relecture `docs/plan-1217/audit/RELECTURE-DELTA-N.md` (D-1, majeur).
Patch : `d1-pilot-vergleich-tag.patch` (v2, 5 fichiers, +52 −17). Il remplace la v1 (7db8f52805), qui changeait l'appel de
PilotBranche ; la v2 garde la signature de PLANSPIEL-3 (n°76, 84f6d80e52).

## Le problème : deux signatures pour la même fonction

| Tête | `vergleichEcht` | Appelants |
|---|---|---|
| pose n e1a1bffb40, PLANSPIEL-3 84f6d80e52 | `(stand, { heute })`, et `vergleich/echt.js` lit `anschluss/echt.js` | `pilotDaten.js:20` (compte 1) : `vergleichen(stand \|\| null, { heute })` |
| ESSAI-N-PLUS (c2, C2-ROUGES-BASE (g) ab13ac3856) | `(l, v2)`, pour que `vergleich/echt.js` ne lise plus `anschluss/echt.js` (sicht-1218 ④) | `PilotBranche.jsx:94` (compte 2) : `vergleichEcht(stand, { heute })` |

Les deux appelants utilisent la signature d'origine. Avec la version c2 de `echt.js`, ils reçoivent **tous les deux**
« nicht gemessen · V2-Verdikte nicht gelesen », quel que soit le plan chargé. Leurs bancs ne le voient pas : `a31` injecte
`vergleichen`, et B-P1 remplace `vergleichEcht` par un témoin.

**Preuve sur la fusion** ESSAI-N-PLUS (2e03e0c140) ⊕ PLANSPIEL-3 (84f6d80e52), faite en local et jamais poussée :
- `pilotDaten(echtStand(), "2026-12-16")` avec ses défauts réels rend « nicht gemessen », avec l'outil V1 déposé
  (sonde `sonde-pilotdaten-d1-1219.test.jsx.txt`, rouge en UTC et à Berlin) ;
- `a31` reste à 20/20 (il injecte `vergleichen`).

## Le correctif : garder `(stand, { heute })`, lire par un lecteur LAUF_LESER

| Fichier | Zone | Changement |
|---|---|---|
| `src/modules/v2/anschluss/vergleichTag.js` | **compte 1** (nouveau) | `laufUndVerdikte(stand, { heute })` → `{ l: lauf(…), v2: echteVerdikte(…) }` du même jour ; sans état : null. Pur. |
| `src/modules/v2/anschluss/sicht.js` | **compte 1** | `LAUF_LESER` + `"vergleichTag.js"` (même ligne) |
| `src/modules/v2/vergleich/echt.js` | compte 2 | `vergleichEcht(stand, { heute = "" } = {})` : **même signature que 84f6d80e52**. Lit par `vergleichTag.js` (jamais `anschluss/echt.js` : sicht-1218 ④ reste tenu). Le cœur pur s'appelle `vergleichAusLauf(l, v2)`. |
| `src/modules/v2/vergleich/__tests__/vergleich-r11-1219.test.js` | compte 2 | import `vergleichAusLauf` ; + un cas « `vergleichEcht(stand, { heute })` = `vergleichAusLauf(lauf, echteVerdikte)` du même jour » (avec et sans l'outil V1, sans état, sans jour) |
| `…/pilotbranche/__tests__/relecture-delta-n-1219.test.jsx` | compte 2 | D-1 : `it.fails` → `it` ; la carte appelle `(stand, { heute })` |

`PilotBranche.jsx` et `pilotDaten.js` ne changent pas. Les droits ne changent pas non plus : chaque appelant exige déjà
le droit « plan » avant d'appeler. Clés AUS : personne n'appelle. Aucune migration, aucune écriture, aucun réseau. Paie :
aucun fichier ouvert.

## Preuve (chaque banc seul, `--maxWorkers=1`, TZ=UTC puis TZ=Europe/Berlin)

**`git apply --check`**
- OK sur ESSAI-N-PLUS + I64 (2e03e0c140) ;
- OK sur la fusion 2e03e0c140 ⊕ 84f6d80e52 ;
- échoue sur 84f6d80e52 seul. C'est attendu : le patch ne sert qu'avec la version c2 de `vergleich/echt.js`. Sur la
  pose n seule, la signature est déjà `(stand, { heute })` et il n'y a pas de bug.

**Sur ESSAI-N-PLUS + I64 (2e03e0c140)**

| Banc | Avant le patch | Après le patch |
|---|---|---|
| `pilotbranche/relecture-delta-n-1219` (D-1) | 2 verts · **1 expected fail** | **3/3** |
| `vergleich/vergleich-r11-1219` | 10/10 | **11/11** (+ le cas de signature) |
| `pilotbranche/relecture-pilot-branche-1219` | 2/2 | 2/2 |
| `pilotbranche/pilot-branche-1219` | 13/13 | 13/13 |
| `anschluss/geld-sicht-1218` | 4/4 | 4/4 |
| `v2/rechte-v2-1219` | 19/19 | 19/19 |
| `v2/keine-paie` | 351/351 | 352/352 |
| `anschluss/sicht-1218` | 16/17 | 16/17, **même rouge** ④, déjà là avant (`zwilling/echt.js`, `zwilling/reel.js` ; voir D-4) ; `vergleich/echt.js` n'y figure pas |
| `v2/paie-garde-graphe-1219` | 4/5 | 4/5, même rouge déjà là avant (`vitesse-1218 → woche.js`) |

**Sur la fusion 2e03e0c140 ⊕ 84f6d80e52**

| Banc | Avant le patch | Après le patch |
|---|---|---|
| sonde `pilotDaten` (compte 1, défauts réels) | **rouge** (« nicht gemessen ») | **vert** (« gemessen ») |
| `pilot/a31-pilot-daten-1219` | 20/20 | 20/20 |
| `pilotbranche/relecture-delta-n-1219` | 2 verts · 1 expected fail | 3/3 |
| `vergleich/vergleich-r11-1219` | — | 11/11 |
| `pilotbranche/relecture-pilot-branche-1219` | — | 2/2 |
| `pilotbranche/pilot-branche-1219` | — | 13/13 |
| `v2/keine-paie` | — | 362/362 |

Conflits relevés en faisant cette fusion d'essai (résolus en local pour la preuve, à refaire par ESSAI-N-PLUS 2) :
- `V2Pilot.jsx` : union des imports, et `<PilotBrancheTor/>` gardé après `<ProfilPilotTor … vergleich, v2/>` ;
- `vergleich-r11-1219` ③ : la liste devient `[pilot/V2Pilot.jsx, pilot/pilotDaten.js, pilotbranche/PilotBranche.jsx]` ;
- les index générés, `ETAT-CIBLE.json`, `REGISTRE-LIVRAISON.md` et 4 bancs ajoutés des deux côtés.

**Note pour le compte 1.** `pilotDaten.js:7` importe `anschluss/echt.js` depuis `ansicht/pilot/` : c'est un rouge de
plus pour sicht-1218 ④. `laufUndVerdikte` (ce patch) lui donne une porte inscrite au LAUF_LESER s'il veut le retirer.

## Le jour de la pose

1. Fusionner ESSAI-N-PLUS 2 et PLANSPIEL-3, puis appliquer le patch (`git apply`).
2. Ajouter la sonde (`sonde-pilotdaten-d1-1219.test.jsx.txt` → `src/modules/v2/ansicht/pilot/__tests__/sonde-pilotdaten-d1-1219.test.jsx`).
3. Jouer les bancs ci-dessus en UTC et à Berlin. Aucune clé ni fiche nouvelle.
