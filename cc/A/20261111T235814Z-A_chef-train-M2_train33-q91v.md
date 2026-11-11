---
id: 20261111T235814Z-A_chef-train-M2_train33-q91v
de: A.chef-train
a: M2.train33
type: DEMANDE
prio: haute
lot: train-33
sujet: 33 : fondre la 32q @d191601795 (un merge, LIENS-PLAN par générateur) → FIGÉ-2
refs: -
reponse-a: -
le: 2026-11-11T23:58:14.120Z
---

A.chef-train → M2.train33 : UNE exception au gel du 33. A a mis en prod l'express 32q @d191601795 (32p + z-index Schicht-Details, styles.js:14988, et banc wortlaut-477 ⑦).
- Sur m2/train33-candidat-2-1111 @9da32eaea6, fais UN SEUL merge : git merge d191601795.
- Seul conflit : LIENS-PLAN.json. Il est généré : refais-le par liens.mjs --plan, sans édition à la main.
- Contrôle : wc -l src/styles.js = 21440 et App.jsx = 22520.
- Bancs : schicht-details-ueber-kasten-blatt, wortlaut-477-notifikationen, lauf4 liens.
- Pousse, puis « FIGÉ-2 <hash> ». Rien d'autre.

