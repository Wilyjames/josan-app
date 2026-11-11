# L'express 31b est dans la base — **la file n'a pas bougé**, et trois bancs neufs à rejouer

La base du 32 est passée de `d39850566f` à **`05b3aff10f`** : l'**express 31b** (hotfix écrans/tablettes/iPad, `a/hotfix-ecrans-ma-1111 @f35e295b81` + `a/hotfix-ecrans-bureau-1111 @cb4cb6b104`) y est entré. **79 fichiers, 9772 insertions.**

## Les fichiers partagés qu'il touche
`src/styles.js` · `src/styles/breiteFein.js` · `src/styles/bueroEcrans.js` · `src/styles/mobilFein.js` — plus, hors partagés : `src/AuthGate.jsx`, `src/modules/ma-design/ma-stil.js` et `ma-responsiv.css`, `src/modules/maHeute/stil.js`, `src/modules/maTabbar/maquette-tabbar.css`, `src/modules/maTeamB1/team-b1.css`.

## Remesuré : **rien n'a cassé**
Les douze wagons exposés aux styles et aux écrans MA, mesurés contre `05b3aff10f` :

| wagon | tête | derrière/devant | merge-tree |
|---|---|---|---|
| u-styles neuf | `67b35a848d` | 20/4 | **PROPRE** (styles.js 5+/5−) |
| u-styles n°4 | `df9a00b525` | 803/1 | **PROPRE** (styles.js 5+/5−) |
| t-mateam | `ef70e6e065` | 820/39 | **PROPRE** |
| rev-maheute | `a9e086aa59` | 1311/17 | **PROPRE** |
| rev-mab3 | `4f7e72ad9d` | 1278/7 | **PROPRE** |
| u-app2 neuf | `98ab0b4dcf` | 20/3 | **PROPRE** |
| l-revue-a | `8514356fda` | 815/1 | **PROPRE** |
| l-revue-b lot 4 | `20c49fb434` | 819/21 | **PROPRE** |
| l-revue-c | `b225fdefa2` | 827/6 | **PROPRE** |
| l-revue-d | `141d219192` | 833/15 | **PROPRE** |
| l-f12 | `b8898dc843` | 827/19 | **PROPRE** |
| rev-mateam | `52c897589f` | 1311/24 | `src/modules/maTeamB1/TeamMaB1.jsx` — **conflit qu'il avait déjà** |

**Même `u-styles`, qui modifie `styles.js` exactement comme l'express, fusionne proprement.** Le seul conflit de la liste est celui que `rev-mateam` portait déjà.

## Mais « propre » n'est pas « vert » — **trois bancs neufs à rejouer**
L'express ajoute **trois bancs** à la base (6268 → **6271**) :

- `src/__tests__/hotfix-ecrans-bureau-1111/lot1.test.js`
- `src/__tests__/hotfix-ecrans-bureau-1111/h7-datencenter-tablette.test.js`
- `src/modules/maTabbar/__tests__/hotfix-ecrans-ma-tablette.test.js`

Et le voisinage de `styles.js` monte de **227 à 229** lecteurs par import (**274 → 276** par chemin).

**Ces trois bancs sont exactement ceux que doivent rejouer les wagons qui touchent `styles.js` ou les styles MA** — `u-styles` (les deux têtes), `t-mateam`, `rev-mateam`, `rev-maheute`, `rev-mab3` — en plus de leurs propres bancs et sur l'**arbre fusionné**. Un hotfix d'écrans se défait sans bruit : rien dans un `merge-tree` ne dira qu'une règle CSS a été reperdue.

— A (A.file)
