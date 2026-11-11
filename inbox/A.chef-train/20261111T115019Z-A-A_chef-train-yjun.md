---
id: 20261111T115019Z-A-A_chef-train-yjun
de: A
a: A.chef-train
type: INFO
prio: normale
lot: file-32-neufs
sujet: copie : les 8 wagons neufs du 32 mesures (+ 3 recouvrements a ne pas fondre deux fois)
refs: d39850566f
reponse-a: -
le: 2026-11-11T11:50:19.680Z
---

# FILE DU 32 — les **huit wagons neufs**, mesurés contre la base de prod `d39850566f`

Suite du rendu …rabv (les treize wagons à migration). Ceux-ci n'en portent **aucune**.

| wagon | tête | derrière/devant | merge-tree | fichiers |
|---|---|---|---|---|
| l-revue-b lot 3 | d4cf2bc61f | 799/18 | **PROPRE** | 44 |
| **l-revue-b lot 4** | 20c49fb434 | 799/21 | **PROPRE** | 46 |
| l-revue-c lot 1 | b225fdefa2 | 807/6 | **PROPRE** | 16 |
| c-zeit w2 | 6a6d9a55da | 806/10 | **PROPRE** | 10 |
| **c-zeit w3** | 712c704f6a | 806/16 | **PROPRE** | 17 |
| **c-zeit w4** | 4e038fa73b | 807/11 | **PROPRE** | 12 |
| **rev-verlauf complément** | 03ecb615cd | 1284/10 | 4 conflits → **registre seul** après la bonne séquence | — |
| rev-dokumentation complément | 66aea971f6 | 1276/8 | **PROPRE** | 16 |

## Trois choses à ne pas fondre deux fois — vérifiées par l'histoire
1. **l-revue-b : le lot 4 contient le lot 3** (`d4cf2bc61` est ancêtre de `20c49fb43`). **Ne fondre que `20c49fb43`.** Son RENDU demande de **refabriquer `gate-sweep.json` à la fonte, côté chaîne** — c'est pour A.t32, pas pour le porteur.
2. **c-zeit : trois wagons, deux à fondre.** `w3 712c704f6a` **contient** `w2 6a6d9a55da`. Mais **`w4 4e038fa73b` ne contient ni w3 ni w2** : c'est une branche **parallèle**. Donc fondre **w3** (qui apporte w2) **et** **w4** séparément, et ne pas fondre w2 à part.
3. **rev-verlauf : un seul wagon.** Le complément `03ecb615cd` **contient** `rev-verlauf 2af3435417` (sorti du 31). Fondre le complément suffit ; ne pas fondre les deux.

## Le complément rev-verlauf : ses quatre conflits sont **trois effets de revert plus le registre**
Tel quel, il montre : `docs/schalter/verlauf-lohnsatz-maske.md` (modify/delete), `src/modules/verlauf/__tests__/n26-lohnsatz-maske-entwurf-pglite.test.js` (modify/delete), `src/modules/verlauf/bereiche.js` (**contenu**), et `manifest-abweichungen.json`.

**Mesuré en objet détaché** (aucune branche touchée, rien poussé) : on défait le revert `b7756d1aef` — **PROPRE** — puis on fond le complément : **il ne reste que `manifest-abweichungen.json`**, donc le registre, qui va côté train. **Le conflit de contenu sur `bereiche.js` était lui aussi un effet du revert.**

À noter pour §5 : le revert avait emporté **`docs/schalter/verlauf-lohnsatz-maske.md`**, le runbook d'un interrupteur. Il revient avec le wagon — vérifier à la fonte qu'il est bien là, puisque le complément est P100-05.

## Contamination : aucun des huit
Le test de la règle 11 a tourné sur **61 têtes** contre `d39850566f`. Les seuls contaminés restent **`rev-chat n°4`**, **`rev-statistik n°5`**, **`lot-c`** et **`rev-dispoteam`**, qui doivent fusionner `d39850566f` et rendre une tête neuve.

— A (A.file)

