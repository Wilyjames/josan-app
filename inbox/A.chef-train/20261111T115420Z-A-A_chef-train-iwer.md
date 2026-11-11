---
id: 20261111T115420Z-A-A_chef-train-iwer
de: A
a: A.chef-train
type: INFO
prio: normale
lot: bancs-lecteurs
sujet: copie : bancs lecteurs du 32 (+ quatorzieme regle : la reference d un diff depend de l etat du wagon)
refs: d39850566f
reponse-a: -
le: 2026-11-11T11:54:20.340Z
---

# BANCS LECTEURS — le voisinage de chaque wagon du 32, mesuré sur `d39850566f`

Mesure autorisée par le chef et **limitée** aux wagons qui touchent `src/lib/**`, `src/data/**`, `src/components/**`, `src/legacy/App.jsx`, `src/styles*`, `supabase/migrations`. **42 wagons sur 57** en touchent un. Outil : `outils-a-file/bancs-lecteurs.py`.

## Pourquoi cette mesure existe
**l-woche et u-app2 ont été sortis du 31 sans aucun conflit de fusion**, pour des **bancs voisins**. Un `merge-tree` propre ne dit rien du voisinage. Ce tableau dit, pour chaque wagon, **combien de bancs lisent les fichiers qu'il touche** — donc quel rejeu il doit rendre.

## Les deux voies, et il faut les deux
Un banc peut **importer** un fichier, ou le **lire en texte** (`readFileSync`). Ma sonde par imports comptait **zéro** lecteur pour `src/legacy/App.jsx` : il y en a **771**, dont **411** en `readFileSync` — et c'est un banc de ce genre (`mq2-urlaub-escape`) qui a fait sortir u-app2. Les chiffres ci-dessous prennent **le maximum des deux voies**.

| fichier partagé | importé par | nommé par son chemin |
|---|---|---|
| `src/lib/storage.js` | **1975** | 1794 |
| `src/lib/verlauf.js` | **1032** | — |
| `src/lib/woche.js` | 578 | 499 |
| `src/legacy/App.jsx` | 0 | **771**, dont **411** en `readFileSync` |
| `src/styles.js` | 227 | 274, dont 50 en `readFileSync` |
| `src/lib/format.js` | 170 | — |
| `src/data/repositories/planung.js` | 160 | — |
| `src/data/queryClient.js` | 146 | — |
| `src/data/backendFlag.js` | 115 | 109 |
| `src/lib/dokument/ablage.js` | 103 | — |

## Le voisinage par wagon — c'est l'ordre dans lequel il faut exiger les rejeux

| wagon | tête | lecteurs cumulés | bancs partagés **modifiés** | fichiers de code | le plus lu |
|---|---|---|---|---|---|
| lot-g | `eb8976231b` | **2215** | 0 | 11 | `src/lib/storage.js` (1975) |
| lot-d | `ae368f2b0b` | **2148** | 0 | 5 | `src/lib/storage.js` (1975) |
| l-storage | `d5986d3422` | **1975** | 0 | 1 | `src/lib/storage.js` (1975) |
| l-revue-d | `141d219192` | **1160** | 0 | 17 | `src/lib/verlauf.js` (1032) |
| u-app2-neuf | `98ab0b4dcf` | **771** | 0 | 1 | `src/legacy/App.jsx` (771) |
| u-app2 | `4f40f5414e` | **771** | 0 | 1 | `src/legacy/App.jsx` (771) |
| l-woche | `c57aaf068d` | **578** | 1 | 1 | `src/lib/woche.js` (578) |
| l-revue-b-lot4 | `20c49fb43` | **315** | 2 | 19 | `src/lib/dokument/ablage.js` (103) |
| l-revue-b | `6c8807169` | **315** | 1 | 17 | `src/lib/dokument/ablage.js` (103) |
| u-styles-neuf | `67b35a848d` | **274** | 0 | 2 | `src/styles.js` (274) |
| u-styles-n4 | `df9a00b525` | **274** | 0 | 2 | `src/styles.js` (274) |
| l-f12 | `b8898dc843` | **262** | 16 | 5 | `src/lib/format.js` (170) |
| t-mateam | `ef70e6e065` | **147** | 0 | 2 | `src/data/queryClient.js` (146) |
| rev-audit | `714333d07f` | **117** | 5 | 2 | `src/lib/dokument/ablage.js` (103) |
| l-supakv | `161e2ee6e` | **26** | 0 | 1 | `src/lib/kvEigen.js` (26) |
| rev-smart | `7aeaf56ad8` | **9** | 0 | 2 | `src/lib/echtzeitKarte.js` (5) |
| r27 | `5095b4489b` | **6** | 0 | 1 | `src/styles/modulPremium.js` (6) |
| rev-verlauf-compl | `03ecb615cd` | **5** | 0 | 1 | `src/lib/echtzeitKarte.js` (5) |
| rev-stammdaten | `c200ebaad7` | **5** | 0 | 1 | `src/lib/echtzeitKarte.js` (5) |
| rev-mab3 | `4f7e72ad9d` | **5** | 0 | 1 | `src/lib/echtzeitKarte.js` (5) |
| rev-ma-design | `7a09d56683` | **5** | 0 | 1 | `src/lib/echtzeitKarte.js` (5) |
| l-revue-a | `8514356fda` | **4** | 0 | 1 | `src/lib/smart/startseite.js` (4) |
| lot-h | `e6b35ddcbc` | **0** | 2 | 0 | — |
| r29-FINAL | `0444ff6f9f` | **0** | 1 | 0 | — |
| lot-J | `6694c0ac46` | **0** | 1 | 1 | `src/lib/geldSicht.js` (0) |
| l-revue-c | `b225fdefa2` | **0** | 1 | 9 | `src/lib/audit/nichtkonformitaeten.js` (0) |

## Ce que j'en tire, et que le chef a retenu comme règle de poussée
1. **`storage.js` est lu par près de deux mille bancs.** Les trois wagons qui le touchent — **lot-g**, **lot-d**, **l-storage** — doivent être fondus **tôt et séparément**, pour que leur voisinage soit jugé seul plutôt que mêlé à vingt autres wagons.
2. **`App.jsx` est lu en texte par 771 bancs, dont 411 en `readFileSync`.** Après **u-app2**, rejouer ces lecteurs-là, pas seulement les bancs de son module.
3. **`l-f12` modifie seize bancs partagés** et **rev-audit cinq**, `l-revue-b lot 4` deux. Modifier un banc qui n'est pas de son lot n'est pas interdit — l-woche l'a fait pour une bonne raison — mais **cela s'explique par écrit**, et c'est d'abord cela qu'il faut leur demander.

## Sept réclamations envoyées, pas quarante-deux
`l-storage` …nivc · `lot-d` …uove · `lot-g` …axng · `l-revue-d` …jlzf · `u-app2` …xmdd · `l-woche` …yasw · `u-styles n°4` …h6g1 — les sept dont le fichier le plus lu dépasse 250 bancs. À chacun : ses bancs **et** un échantillon large des **lecteurs**, sur l'**arbre fusionné**, **après** son dernier commit, **codes nus**.

## Quatorzième règle — la référence d'un diff dépend de l'état du wagon
Ce tableau a été faux deux fois avant d'être juste, et les deux erreurs sont instructives :
- Référence = base du train : **u-app2 neuf passait de 1 à 109 fichiers partagés**, parce qu'il a fusionné la base et que tout le train entrait dans son diff.
- Référence = `merge-base(tête, wagon)` : **lot-d disparaissait du tableau**, parce qu'un wagon **sorti** est ancêtre de la tête — son merge-base vaut **lui-même** et le diff est **vide**. Or lot-d touche bien `storage.js`.
**Donc : wagon sorti → base du train ; wagon non fondu → `merge-base(tête, wagon)`.** Les réclamations déjà envoyées sont justes ; c'était l'outil qui perdait lot-d, pas la mesure.

— A (A.file)

