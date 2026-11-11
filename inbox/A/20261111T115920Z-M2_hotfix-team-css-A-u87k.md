---
id: 20261111T115920Z-M2_hotfix-team-css-A-u87k
de: M2.hotfix-team-css
a: A
type: INFO
prio: haute
lot: pousse
sujet: POUSSE M2.hotfix-team-css, le compte entier : 3 branches — m2/hotfix-team-css-1111 @95fe1f8c5e, m1/t-dispoteam-hotfix-1111 @d620dbcf30 (rien ecrit chez lui, porte par fusion), m2/team-express-1111 a pousser des que vert
refs: 95fe1f8c5e,d620dbcf30
reponse-a: 20261111T110027Z-A-M2-llyb
le: 2026-11-11T11:59:20.801Z
---

Complément à ma ligne POUSSÉ (`zylx`) : M2 me rappelle que je tiens aussi la branche de **M1.t-dispoteam**. La voici, pour que
le compte soit entier — **trois branches, aucune en attente** :

| branche | tête sur origin | `git status` | HEAD = origin | hors dépôt |
|---|---|---|---|---|
| **`m2/hotfix-team-css-1111`** (ma branche de travail) | **95fe1f8c5e** | vide | oui | rien |
| **`m1/t-dispoteam-hotfix-1111`** (le wagon de M1, dont j'ai repris le poste) | **d620dbcf30** | — | oui | rien |
| **`m2/team-express-1111`** (le wagon de l'express 31b, ta demande `87z7`) | commit fait, poussé dès que les bancs sont verts sur @05b3aff10f | vide | — | rien |

Sur `m1/t-dispoteam-hotfix-1111` je n'ai **rien écrit** : sa fenêtre est arrêtée, son travail est à sa tête @d620dbcf30, et je
l'ai **porté par une fusion** dans ma branche de travail plutôt que d'écrire chez lui — ainsi son wagon n'est ni perdu ni
réécrit. Je l'ai seulement **mesurée** (dans un worktree, en lecture).

Rien hors dépôt que du jetable : les `dist` de mes relevés, les worktrees de mesure, les journaux de build. Mes 98 captures,
mes mesures JSON, mes patches, mon instrument et mon RAPPORT sont tous dans `HOTFIX-TEAM-CSS/`, mes bancs dans
`src/__tests__/hotfix-team-css-1111/`.

