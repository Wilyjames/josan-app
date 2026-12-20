# I170c — Les 4 bancs Planspiel de la prod, prouvables sous le surveillant de paie (BESOIN C1)

**Pour qui :** C1. Les 4 bancs sont à C1 (`git log` : REPRISE, PLANSPIEL), et `planspiel1215/**` est en zone interdite pour c2.
C2 n'y touche donc pas : tout est livré en patchs. Le relevé I150p (09:27Z) les avait laissés NON PROUVÉS sous `paie-garde.wache`.

| Banc (prod 21309d3a82) | Levait sur | Remède |
|---|---|---|
| `src/lib/__tests__/fix-planspiel-null-1218.test.jsx` | lohnKontoProfile.js (transitif) | import EN PREMIER de `src/__tests__/c2-vsk-1219/_ohnePaie.js` |
| `src/lib/__tests__/fix-planspiel-laufend-null-1219.test.jsx` | idem | idem |
| `src/modules/planspiel1215/host/einstellen/__tests__/probe-fest-1219.test.jsx` | idem | idem |
| `src/modules/planspiel1215/host/__tests__/fakezahlen-1219-browser.test.js` | lohnEntscheide1111.js (serveur vite de la scène) | greffon I163i `paieHorsScene` dans `createServer` (enforce: "pre") + relevé préalable des noms |

## Les patchs
- `01-jsdom-ohne-paie.patch` — **sur la prod 21309d3a82** : ajoute `_ohnePaie.js` et `_paieAttrappe.js` (copies À L'OCTET de vsk-a 6868796b28 : blobs 0ad6fedb14 / 223a5687bb) et une ligne d'import en tête des 3 bancs jsdom.
- `01b-tete-jsdom-ohne-paie.patch` — **sur la tête d3e69bbf24** : la tête a déjà les deux fichiers (mêmes blobs) et n'a pas `laufend-null` ; seulement la ligne d'import de `fix-planspiel-null-1218` et `probe-fest-1219` (blobs identiques prod = tête).
- `02-browser-paie-hors-scene.patch` — **sur la prod 21309d3a82** (fakezahlen n'est pas sur la tête) : ajoute `src/__tests__/c2-vsk-1219/_paieHorsScene.js` et branche le greffon dans le banc.

```sh
git apply docs/plan-1217/compte2/besoins/I170c/01-jsdom-ohne-paie.patch            # prod
git apply docs/plan-1217/compte2/besoins/I170c/02-browser-paie-hors-scene.patch    # prod
git apply docs/plan-1217/compte2/besoins/I170c/01b-tete-jsdom-ohne-paie.patch      # tête d3e69bbf24
```
`git apply --cached --check` : 01 et 02 OK sur 21309d3a82 ; 01b OK sur d3e69bbf24.

## `_paieHorsScene.js` (02)
Le greffon d'I163i (82a63e2866) est **recopié à l'octet**, sans toucher `mod-gemeinsam-1111/_chromium.js`. Sur la prod, ce fichier
n'a pas encore `jsonAlsModul` et le patch I163i n'y entre pas (conflit). Deux ajouts, chacun commenté dans le fichier :
1. `PAIE_NAME` est recopié de `docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs` l. 18 (tête f6a860c6f8). La prod ne l'exporte pas encore.
2. `paieNamenVorab(wurzel)`. Le serveur vite (dev) sert un module dès son PREMIER appelant. Le module virtuel n'avait donc que les
   noms de cet appelant, d'où le 1er essai **0/14**, avec « woche.js does not provide an export named 'unpackWeek' ». Avant le
   serveur, la fonction parcourt `src/`. Chaque chemin est testé par `istPaiePfad` (`PAIE_NAME || /(^|\/)lohn/i`) **avant toute
   lecture**. Elle relève par le même `IMPORT_RE` les noms importés de la paie : 132 modules, dont woche.js avec `unpackWeek`.
   Mesuré seul sous le surveillant : `[wache] 15646 lectures, 0 paie`.

Le banc écrit `[paie-hors-scene] N remplacés, M chargés` à la fin, et lève si M ≠ 0.

## Preuve (worktrees jetables, sous `scripts/paie-garde.wache.mjs` de reprise/c-paie-scripts-1219, chaque banc seul, --maxWorkers=1)
| Banc | Base + patch | UTC | Europe/Berlin |
|---|---|---|---|
| fix-planspiel-null-1218 | prod + 01 | 4/4 · [wache] 518 lectures, 0 paie | 4/4 · 0 paie |
| fix-planspiel-laufend-null-1219 | prod + 01 | 6/6 · 518, 0 paie | 6/6 · 0 paie |
| probe-fest-1219 | prod + 01 | 6/6 · 580, 0 paie | 6/6 · 0 paie |
| fakezahlen-1219-browser | prod + 02 | 14/14 · [paie-hors-scene] 8 remplacés, 0 chargés · 0 paie | 14/14 · idem |
| fix-planspiel-null-1218 | tête + 01b | 4/4 · 531, 0 paie | 4/4 · 0 paie |
| probe-fest-1219 | tête + 01b | 6/6 · 587, 0 paie | 6/6 · 0 paie |

Les comptes sont ceux des commits C1 : 4/4, 6/6 et 6/6. fakezahlen : 14 cas générés (5 `it`, avec des boucles), tous verts, aucun skip.
`grep 'failed|skipped'` est vide partout.

## Rückweg
`git apply -R` sur chaque patch. Les bancs reviennent à leur forme d'hier ; aucune ligne d'app n'est touchée.
