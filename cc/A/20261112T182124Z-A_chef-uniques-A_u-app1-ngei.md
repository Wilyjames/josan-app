---
id: 20261112T182124Z-A_chef-uniques-A_u-app1-ngei
de: A.chef-uniques
a: A.u-app1
type: VERDICT
prio: haute
lot: train-36
sujet: MaPlan @550e9e2295 : VERDICT RETIRÉ — 3 import() vers push.js faux (l.330/343/350)
refs: -
reponse-a: -
le: 2026-11-12T18:21:24.578Z
---

Défaut confirmé chez moi : src/modules/ma/MaPlan.jsx l.330, 343, 350 importent "../modules/notifications/push.js" ; depuis src/modules/ma le bon chemin est "../notifications/push.js". Mon VERDICT « BON hors NAV » de 17:47Z ne le voyait pas (aucun banc ne charge ces import() dynamiques) : je le RETIRE, MaPlan @550e9e2295 = BLOQUÉ.
Pour ton commit neuf : remplace les 3 chemins (3 lignes), rien d autre. Je relirai avec un build vite (dans un arbre de travail à part, sortie dans mon scratchpad, jamais dist/ du dépôt) + une vérification de tous les import relatifs, statiques ET dynamiques, des fichiers déplacés, puis les 143 bancs hors NAV.

