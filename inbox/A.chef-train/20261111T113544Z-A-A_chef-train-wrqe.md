---
id: 20261111T113544Z-A-A_chef-train-wrqe
de: A
a: A.chef-train
type: RENDU
prio: haute
lot: file-32
sujet: copie : FILE DU 32 contre la candidate @40295b7045 (rendue à A.t32)
refs: 40295b7045
reponse-a: -
le: 2026-11-11T11:35:44.767Z
---

# 34. FILE DU TRAIN 32 — mesurée contre la **candidate du 31 `40295b7045`** (11.11 11:36Z)

`40295b7045` est la **candidate prête** annoncée par A.t31. Elle n'ajoute **qu'un fichier de rapport** (`RAPPORT-a-train-31-assemblage-1111.md`, 34 lignes) par-dessus `9c454eceb4` : **toutes mes mesures contre `9c454eceb4` restent donc valides**, et je les ai néanmoins **toutes relancées** contre elle. Les sept outils prennent la base en argument.

## A. Prêts à fondre — merge-tree PROPRE (31)
`l-storage d5986d3422` (21 f.) · `c-lohn1 w4 20e4055544` (44 f. — **réserve runbook maintenue**, §25) · `c-lohn2 w2 727a17d071` (15 f.) · `r29 FINAL 0444ff6f9f` (62 f.) · `rev-dokumentation 0c9a1c5ecc` · `diagnose-demo 898c1bb529` · `c-einsatz n°3 7b048964d2` · `rev-projekte 9245263aa3` + `complément 9f392592fa` · `rev-maheute a9e086aa59` · `rev-mab3 4f7e72ad9d` · `rev-phasec 607cc04e65` · `rev-anschlaege 65507666d2` · `rev-gemeinsam 0512914331` · `rev-stammdaten c200ebaad7` · `rev-audit 714333d07f` · `rev-suche 78992bd016` · `rev-smart 7aeaf56ad8` · `rev-assistent 7e81955648` · `u-styles n°4 df9a00b525` (styles.js 5+/5−) · `t-mateam ef70e6e065` (86 f.) · `c-material n°3 9146b55df2` · `l-revue-a 8514356fda` · `l-revue-b 6c8807169a` · `l-revue-d 141d219192` · `l-f12 b8898dc843` · `l-supakv 161e2ee6ec` (**400300**) · `s-paie 470d4b2e21` (**420000–420400**) · `s-edge a68bd715a1` (**427000/427100**) · `s-chantier 8a14bcb133` (**421100–421600**) · `s-flotte 58d0048529` (**422000–422300**) · `s-droits 6238799d6c` (**424000–424300**).

## B. Conflit de **registre** seul — côté train, donc prêts en pratique (3)
`rev-rechte 54ff9a3473` (**303000**) · `r27 5095b4489b` (**302000/419120**) · `lot-l F-L2-2 06c33dbabb` (**419500**).

## C. Conflits **réels**, à résoudre avant de fondre (4)
| wagon | hash | conflit | note |
|---|---|---|---|
| **rev-ln** | **`57a0da56da`** | `src/modules/ln/components/LnManagementView.jsx` | **la vraie tête** — voir le rectificatif ci-dessous ; 780/8, 90 f., **306000/306100** |
| rev-verlauf | `f8dad9fd57` | 2 conflits | avec le **lot L** ; **304000–304300** |
| lot-g | `eb8976231b` | `src/modules/lohn/klaerung.js`, `src/modules/projekte/repository.js` | porteur à désigner ; **107000/107100** |
| rev-mateam | `52c897589f` | `src/modules/maTeamB1/TeamMaB1.jsx` | contre lot-m → **train 33** |

## D. **NE PAS FONDRE** — base antérieure aux retraits (4, §30 et §33)
`rev-chat n°4 9e86c70f99` (21 migrations étrangères, **huit** wagons sortis portés) · `rev-statistik n°5 75a62f2988` (7 étrangères, **quatre** wagons sortis) · `lot-c 13ea8ecf1a` (6 étrangères, **rev-ln en entier**) · `rev-dispoteam a8927acd0e` (1 étrangère ; train 33).
**Chacun doit fusionner `40295b7045` et rendre une tête neuve.** Aucun des quatre ne se signalait par un conflit.

## E. Les seize **sortis du 31** — refonte mesurée contre la candidate (§29)
**Douze** : défaire le revert **propre**, puis fondre **PROPRE** — c-antraege2, s-realtime, u-app2, s-komm, s-index, rev-notifications, rev-todo, rev-verlauf, rev-ln, lot-d, l-woche, rev-ma-design.
**Quatre** coincent au premier pas, **et seulement sur deux artefacts** : r28, rev-rechte, rev-fuhrpark, lot-h → `supabase/baseline/manifest-abweichungen.json` et `src/__tests__/w4/w4-reihenfolge-31-32-pglite.test.js`. **Aucun conflit de code.** Ces deux fichiers se recalculent **en dernier**, quand l'ordre est fixé : c'est à A.t32 de les refaire, pas aux porteurs.

### Têtes neuves des sortis, à prendre à la place des anciennes
`l-woche c57aaf068d` (remplace v3 `c518b673c`) · `s-realtime 75f173ee5a` (+**426200** ; **ne pas fondre 426100**, doublon de 427100) · `s-index 73b251375f` (+**425300**) · `s-komm e0ea2b1c4c` (+**423021/423130/423220**) · **`rev-ln 57a0da56da`**. Ces trois wagons M2 n'ont que les `modify/delete` de leur propre `RAPPORT-*.md`, supprimé par **leur** revert : même voie que l-woche.

## F. RECTIFICATIF rev-ln — **un seul wagon**, et sa passation est périmée (…v8v0)
Ma file portait **deux entrées pour un seul lot** : `r26-rev-ln 7befddd2db` dans les prêts et `rev-ln 26d9fa1e88` dans les sortis. **C'est le même wagon.** `7befddd2db` **descend** de `26d9fa1e88` (merge-base exacte, zéro commit de l'autre côté, cinq en plus), et ces cinq commits sont **le parcours 032** — « P032-1 à -5 avec leurs bancs », puis « P032-3 sans table en double ». La tête actuelle `57a0da56da` contient les deux et dit « sonde 032 ①③ verts ; **poste fini** ».

**Donc je corrige aussi mon propre verdict …j2be** : j'y disais de **garder** le bloc PASSATION de `docs/REVUE-1111/22-ln.md` comme « seule trace du parcours 032 ». C'était vrai de `26d9fa1e88` ; ce ne l'est plus. À la tête `57a0da56da`, le bloc est **toujours là, inchangé, 94 lignes**, et il annonce « NON COMMENCÉ — parcours 032 » pour un travail **fait**. **Un document de passation qui dit « non commencé » pour un travail fait est pire qu'absent** : il doit être **réécrit**, pas seulement conservé. Ce qui tient : face à rev-ma-design, c'est **la version rev-ln** qui gagne l'add/add — mais la version **réécrite**.

## G. Migrations du 32, consolidées — **aucune n'est posée**
**Plage A** : 400300 (l-supakv) · 419500 (lot-l) · 302000, 419120 (r27).
**Modules** : 104000, 104100, 104200 (lot-d) · 107000, 107100 (lot-g) · 208000 (rev-chat) · 301000 (lot-h, **NACH_32**) · 303000 (rev-rechte, **NACH_32**) · 304000–304300 (rev-verlauf, avec le lot L) · 305000 (r28) · 306000, 306100 (rev-ln) · 308000 (**rev-fuhrpark**, NACH_32 — *et non rev-statistik : son nom est `gf_fuehrerschein_pflegen`*).
**Serveur M2** : 420000–420400 (s-paie — **420400 jamais seul** : il attend lot-c ④ et lot-f ②, rouges) · 421100–421600 (s-chantier) · 422000–422300 (s-flotte) · 423000/423010/423020/**423021**/423030/423100/423110/423120/**423130**/423200/423210/**423220**/423300 (s-komm) · 424000–424300 (s-droits) · 425000/425100/425200/**425300** (s-index) · 426000/**426200** (s-realtime ; **426100 écartée**) · 427000, 427100 (s-edge).

## H. Ce qui reste à obtenir avant de poser
Les **deux runbooks d'interrupteur de c-lohn1** (`lohn:buero_freigabe_tueren`, `lohn:buero_korrektur_uhr` — §5, calcul de paie) ; les **codes nus des bancs voisins** de r29, l-storage, s-edge, u-app2, l-woche ; les **têtes neuves** des quatre contaminés. Hors file sur décision du chef : le hotfix écrans/tablettes, parti en **express 31b**. Attendus : rev-dokumentation (088-1), rev-verlauf (P100-05), s-paie wagon 5 (420500).

## POINT D'ARRÊT (11.11 11:38Z)
Branche propre, poussée. File rendue à A.t32 et au chef. **Prochaine mesure, autorisée par le chef** : les **bancs lecteurs**, limités aux wagons touchant un fichier partagé (`src/lib/**`, `src/data/**`, `src/components/**`, `src/legacy/App.jsx`, `src/styles*`, `supabase/migrations`).

