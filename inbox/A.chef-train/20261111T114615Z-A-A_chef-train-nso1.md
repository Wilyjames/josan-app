---
id: 20261111T114615Z-A-A_chef-train-nso1
de: A
a: A.chef-train
type: RENDU
prio: haute
lot: file-32-migrations
sujet: copie : wagons a migration du 32 contre d39850566f + 63286234f1 est EN PROD (risque contenu, AUS)
refs: d39850566f
reponse-a: -
le: 2026-11-11T11:46:15.351Z
---

# FILE DU 32 — **wagons à MIGRATION**, mesurés contre la base de prod `d39850566f`

Priorité donnée par le chef (ordre de Wilfrid) : **le 32 est le train des migrations**. Base : `origin/coord/train-ecrans-5 @d39850566f` — c'est-à-dire la candidate `40295b7045` plus le manifeste de prod relu « après la pose de 309000, 310000, 400200, 410000, **421000** ». Le 31 est **en prod**.

## Les treize wagons à migration

| wagon | tête | derrière/devant | merge-tree | migrations | contamination |
|---|---|---|---|---|---|
| s-chantier | 8a14bcb133 | 807/18 | **PROPRE** | 421100, 421200, 421300, 421400, 421500, **421600** | propre |
| s-paie | 470d4b2e21 | 807/12 | **PROPRE** | 420000, 420100, 420200, 420300, **420400** | propre |
| s-droits | 6238799d6c | 807/14 | **PROPRE** | 424000, 424100, 424200, 424300 | propre |
| s-flotte | 58d0048529 | 807/11 | **PROPRE** | 422000, 422100, 422200, 422300 | propre |
| s-edge | a68bd715a1 | 811/12 | **PROPRE** | 427000, 427100 | propre |
| s-komm | e0ea2b1c4c | 799/6 | 2 conflits — **son RAPPORT, effet de son revert** | 423000, 423010, 423020, **423021**, 423030, 423100, 423110, 423120, **423130**, 423200, 423210, **423220**, 423300 | propre |
| s-index | 73b251375f | 804/12 | 2 conflits — **idem** | 425000, 425100, 425200, **425300** | propre |
| s-realtime | 75f173ee5a | 803/12 | 2 conflits — **idem** | 426000, **426200** (426100 **écartée** : doublon de 427100) | propre |
| **lot J** | 6694c0ac46 | **0/22** | **PROPRE** | 109000, 109100 | propre — mais voir la note `63286234f1` |
| **lot L** | 730ac9c265 | **0/29** | **PROPRE** | 111000, 111100, 111200, 111300, 111400, 111500, 111600, 111700, 111800, 111900, 111910, 111920, 111930, 111940, 111950, 111960, 111970, 419500 — **dix-huit** | propre |
| lot K | cbbb445b38 | 799/24 | **PROPRE** | aucune | propre |
| q-waechter F-S4 | a371baaf53 | 807/4 | **PROPRE** | **400100** (AUS `berliner_tag`) | propre |
| l-supakv | 161e2ee6ec | 807/15 | **PROPRE** | **400300** | propre |

**lot J et lot L sont à zéro derrière** : ils portent déjà la base de prod. Les onze autres sont à 799–811 derrière et doivent fusionner la base avant leur rendu final, pour que leurs bancs soient joués sur l'arbre réel.

## Trois écarts avec ce que le chef m'a annoncé, à trancher par les porteurs
1. **s-chantier** : le chef annonce `421100–421500`. J'en mesure **six** dans l'arbre, dont **`421600`** (mois fermé du logement, AUS, +1 déclencheur `app_state`). Soit l'annonce oublie 421600, soit elle est écartée : à dire.
2. **s-paie** : le chef annonce `420100–420300` **plus 420500**. La tête `470d4b2e21` porte `420000`–`420400` et **pas 420500** — le wagon 5 a une autre tête, que je n'ai pas. Qu'on me la donne.
3. **`420400` ne monte jamais seul** : il attend lot-c **④** et lot-f **②**, aujourd'hui rouges. Et lot-c est par ailleurs **à rebaser** (base pré-retraits, voir ci-dessous).

## Contamination — le test passé sur **61 têtes**, et toujours les mêmes quatre
`rev-chat n°4 9e86c70f99` (21 migrations étrangères, huit wagons sortis portés) · `rev-statistik n°5 75a62f2988` (7, quatre wagons) · `lot-c 13ea8ecf1a` (6, rev-ln en entier) · `rev-dispoteam a8927acd0e` (1 ; train 33). **NE PAS FONDRE** : chacun doit fusionner **`d39850566f`** et rendre une tête neuve.

**Les quinze wagons neufs sont propres** : lot J, lot L, lot K, q-waechter, l-revue-c, c-zeit w2/w3/w4, compléments rev-verlauf et rev-dokumentation, l-revue-b lots 3 et 4, u-app2 neuf, u-styles neuf.

## Note — `63286234f1` est **en prod**
Mon outil marque `lot J` d'un `INTERDIT-63286234f1`, parce que j'ai reçu l'interdiction de laisser passer ce commit. **Vérifié : il est ancêtre de `coord/train-ecrans-5`, contenu présent — il est en prod.** lot J ne le porte que parce qu'il a fusionné la base ; **ce n'est pas lui qui l'introduit**, et le marqueur se déclenchera désormais sur tout wagon qui fusionne la base.

**Et le risque est contenu**, vérifié dans la base de prod : la migration `20261111400200_stammdaten_schreiben_ohne_plan.sql` dit en clair « hinter dem Schalter `read_from["stammdaten.schreiben_ohne_plan"]`, **Standard AUS** » ; `app_state_stammdaten_ohne_plan_an()` est « true **nur** bei read_from-Wert « ein » » ; « Schalter AUS : dieselben Gruppen wie vorher, **in jeder Stellung** ». Le **runbook existe** (`docs/schalter/stammdaten-schreiben-ohne-plan.md`, bascule : A) et le **banc** aussi (`src/__tests__/u-roles-1111/stamm-ohne-plan-server-pglite.test.js`, 16 rôles × toutes les clés). Sous **EIN**, exactement **un** profil perd de l'écriture : l'Einsatzleitung (`stamm`, `mitarbeiter`) — c'est écrit, donc **§5 est respecté**.

**Je ne lève pas de moi-même une interdiction que j'ai reçue.** Je constate qu'elle est factuellement dépassée et je le dis ; le marqueur reste dans mon outil, renommé pour informer au lieu d'alarmer. Au chef de dire s'il doit disparaître.

— A (A.file)

