# I176 · C2-ECRANS-ECHT-1218 — les deux bancs ecrans-echt-1218 sous wache (compte 2, 19.12.2026)

Base : `origin/reprise/pose-1218-n-essai` @ 8fcecb0ac3 (descend de f6a860c6f8).
Les deux bancs sont dans `src/modules/v2/anschluss/__tests__/` (zone interdite à C2, auteur REPRISE) : **patchs, rien de commité dans src/**.

## Pourquoi ils ne tournaient pas
- `ecrans-echt-1218.test.jsx` (vitest) : levait sous `paie-garde.wache.mjs`. Deux chemins vers la paie :
  `_rechte.js → rechteKatalog.js → roles.js → lohnKontoProfile.js`, puis `data/backendFlag.js → lib/roles.js → lohnKontoProfile.js`
  (et les autres modules de paie que backendFlag.js importe).
- `ecrans-echt-1218-chromium.test.js` : jamais lancé. Côté vitest, `styles.js → qualitaet.js → styles/refonte/index.js → refonte/lohn.js` ;
  côté Chromium, le paquet rolldown lisait la paie sans que le surveillant le voie.

## Patchs (ordre d'application)
0. `docs/plan-1217/compte2/besoins/I163i/rolldown-paie/01-chromium-paie-hors-scene.patch` (sur `origin/reprise/c2-seul-rolldown-paie-1219` @ 82a63e2866) — greffon paieHorsScene dans `_chromium.js`. Pas recopié ici.
1. `01-ecrans-echt-1218-paie-simulee.patch` — table de droits locale `_rechteLokal1219.js` (copie de 8e770b4f2a, chemins seuls changés) à la place de `_rechte.js` ;
   PAIE SIMULÉE par `vi.mock` nommés (recette de `src/__tests__/c2-ma-nur-id-1219/i157d-1219.test.js`, 37 modules, chemins seuls changés). Aucun module de paie chargé ni ouvert.
2. `02-ecrans-echt-1218-chromium-paie-hors-scene.patch` — `vi.mock` de `styles/refonte/lohn.js` par nom : `REFONTE_LOHN_CSS: ""` (comme l'attrappe du greffon côté Chromium).

`git apply --check` des 3 patchs sur 8fcecb0ac3 : OK. Lignes retirées : seulement deux lignes d'import (`vitest` + `vi`, `_rechte.js` → `_rechteLokal1219.js`). **0 garde de paie retirée, 0 référence régénérée.**

## Résultat (sous `PAIE_GARDE_MODUS=laden node --import paie-garde.wache.mjs` de 323b38a40c, `--maxWorkers=1`, fichier seul)
| banc | UTC | Europe/Berlin |
|---|---|---|
| ecrans-echt-1218.test.jsx | 22/22 · [wache] 1056 lectures, 0 paie | 22/22 · [wache] 1172 + 1056 lectures, 0 paie |
| ecrans-echt-1218-chromium.test.js | 4/4 · [wache] 339 lectures, 0 paie | 4/4 · [wache] 339 lectures, 0 paie |

`grep -E 'failed|skipped'` : vide dans les quatre journaux. Aucun rouge d'octet → pas de bisect, pas de comparaison du `<style>` nécessaire
(aucune référence d'octet de ces bancs n'est tombée sous −257 octets F12/F17).

## Limite à connaître
La paie simulée remplace les modules de paie par des fonctions qui ne rendent rien (et `woche.js` par la doublure de i157d). Les bancs
prouvent les écrans V2 **sans** paie ; ils ne prouvent rien sur la paie elle-même (voulu, voie (a)).
