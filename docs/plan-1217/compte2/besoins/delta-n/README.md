# BESOIN COMPTE 1 — D-1 · la carte Pilot compare V1 et V2 par la porte de l'anschluss (C2-CORRIGE-DELTA-N, lot I70)

19.12.2026 · compte 2 · relecture `docs/plan-1217/audit/RELECTURE-DELTA-N.md` (D-1, majeur).
Patch : `d1-pilot-vergleich-tag.patch` (6 fichiers, +28 −12), à appliquer sur `reprise/c2-essai-n-plus-1219` + I64 (2e03e0c140)
ou sur toute tête qui les contient : `git apply --check` OK sur 2e03e0c140.

## Pourquoi le compte 1

- Bug : `PilotBranche.jsx:94` appelle `vergleichEcht(stand, { heute })`, alors que C2-ROUGES-BASE (g) ab13ac3856 a changé la
  signature en `vergleichEcht(l, v2)`. Il faut `lauf(stand, { heute })` et `echteVerdikte(stand, { heute })`.
- Règle sicht-1218 ④ (« une seule porte ») : hors de `anschluss/`, nul n'importe `anschluss/echt.js`, `lage.js` ni `index.js`.
  Dans `anschluss/`, seuls les lecteurs de `LAUF_LESER` (sicht.js) les lisent. Aucun lecteur existant n'expose `lauf` ni
  `echteVerdikte` à un écran de `ansicht/` (EchtAnsicht.jsx, QuellenBand.jsx, heuteDatiert.js : vérifié). Le correctif ne
  peut donc pas tenir dans `pilotbranche/` seul. Il faut un lecteur dans `anschluss/`, zone du compte 1.

## Le patch

| Fichier | Zone | Changement |
|---|---|---|
| `src/modules/v2/anschluss/vergleichTag.js` | **compte 1** (nouveau) | `v1v2FuerTag(stand, { heute, L })` = `vergleichEcht(lauf(stand, { heute }), echteVerdikte(stand, { heute }))`. Sans droit « plan » : null. Sans état : « nicht gemessen ». Pur. |
| `src/modules/v2/anschluss/sicht.js` | **compte 1** | `LAUF_LESER` + `"vergleichTag.js"` (1 ligne, et le commentaire de la même ligne) |
| `src/modules/v2/ansicht/pilotbranche/PilotBranche.jsx` | compte 2 | l'import et la ligne 94 : `v1v2FuerTag(stand, { heute: tag, L })`, dépendances `[echt, stand, tag, L]` |
| `…/pilotbranche/__tests__/relecture-delta-n-1219.test.jsx` | compte 2 | D-1 : `it.fails` → `it` ; le constat est remplacé par « la carte passe lauf + echteVerdikte » |
| `…/pilotbranche/__tests__/relecture-pilot-branche-1219.test.jsx` | compte 2 | B-P1 : le témoin remplace `v1v2FuerTag` (le jour est toujours lu dans le 2e argument) |
| `src/modules/v2/vergleich/__tests__/vergleich-r11-1219.test.js` | compte 2 | ③ : la liste des importeurs devient `[anschluss/vergleichTag.js, PilotBranche.jsx]` (la carte n'importe plus que `vergleich/schalter.js`) |

Clé AUS (`concept:v2_pilot_1218`, `concept:v2_echte_daten_1217` ou `concept:v2_vergleich_1219`) : `echt` est faux, donc
aucun appel, et la carte reste identique. Aucune migration, aucune écriture, aucun réseau. Paie : aucun fichier ouvert.

## Preuve rouge → vert (chaque banc seul, `--maxWorkers=1`, TZ=UTC puis TZ=Europe/Berlin)

| Banc | ESSAI-N-PLUS + I64 (2e03e0c140) | + patch |
|---|---|---|
| `pilotbranche/__tests__/relecture-delta-n-1219` (D-1) | 2 verts · **1 expected fail** (la carte reçoit « nicht gemessen · V2-Verdikte nicht gelesen ») | **3/3 verts** (« gemessen » ; 1er argument = un résultat de `lauf`, 2e = les verdicts) |
| `pilotbranche/__tests__/relecture-pilot-branche-1219` (B-P1) | 2/2 | 2/2 |
| `pilotbranche/__tests__/pilot-branche-1219` | 13/13 | 13/13 |
| `vergleich/__tests__/vergleich-r11-1219` | 10/10 | 10/10 (③ mis à jour) |
| `anschluss/__tests__/geld-sicht-1218` | 4/4 | 4/4 |
| `v2/__tests__/rechte-v2-1219` | 19/19 | 19/19 |
| `v2/__tests__/keine-paie` | 351/351 | 352/352 (+ vergleichTag.js) |
| `anschluss/__tests__/sicht-1218` | 16/17 (④ rouge **avant** le patch) | 16/17, même rouge (voir ci-dessous) |
| `v2/__tests__/paie-garde-graphe-1219` | 4/5 (rouge **avant** le patch : `vitesse-1218/week-einsaetze-gemerkt.test.js → woche.js`) | 4/5, même rouge |

Rouge de sicht-1218 ④, **avant** le patch et sans lien avec lui : `ansicht/zwilling/echt.js` (déjà sur la pose n) et
`ansicht/zwilling/reel.js` (c2, F28 C2-ZWILLING-REEL) importent `anschluss/echt.js` hors de l'anschluss. Le patch inscrit
`vergleichTag.js` dans `LAUF_LESER`, donc la 2e assertion de ④ (lecteurs = `LAUF_LESER`) tiendra le jour où la 1re sera
corrigée. Ce point est signalé au rapport (D-4) ; ce lot ne le corrige pas.

## Le jour de la pose

1. Appliquer le patch (`git apply`), puis jouer les 9 bancs ci-dessus en UTC et à Berlin.
2. Rien d'autre à régénérer : aucune clé nouvelle, aucune fiche.
