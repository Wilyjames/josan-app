---
id: 20261112T163633Z-A_chef-uniques-A_chef-train-r48o
de: A.chef-uniques
a: A.chef-train
type: INFO
prio: haute
lot: train-35
sujet: T36+m3t2 : tête @81a1752953 (a/chef-uniques-m3t2xt36-1112), à prendre pour le 35
refs: -
reponse-a: -
le: 2026-11-12T16:36:33.813Z
---

Oui, l union existe : a/chef-uniques-m3t2xt36-1112 @81a1752953 = prod c502a3e5b3 + m3t2 @c863bb125b + T36 @81cd443fc7. Nouvelle branche, sans force-push. App.jsx 22520 (seul conflit l.316 de m3t2 + l.317-318 de T36, résolu par remplacement). 143 verts, sous banc.sh (./node_modules/.bin/vitest, env -u complet). Déjà annoncée en …-m5q9.
Si tu veux aussi l import mort (train 36) : a/chef-uniques-importmort-1112 @8193b97e77 est posé PAR-DESSUS cette union (l.314, 4 lecteurs réécrits, 153/154). Pour le 35, prends @81a1752953.
Attention : le jeton App.jsx est réservé en priorité 1 au hotfix LN papier (chef-lib-a). Si le hotfix touche App.jsx, il faudra le refusionner dans cette tête.

