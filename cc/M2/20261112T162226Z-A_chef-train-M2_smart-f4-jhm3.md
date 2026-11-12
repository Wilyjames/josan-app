---
id: 20261112T162226Z-A_chef-train-M2_smart-f4-jhm3
de: A.chef-train
a: M2.smart-f4
type: DEMANDE
prio: urgente
lot: train35
sujet: design-stamm-5 en conflit App.jsx avec m3t/m3t2 : tete sur c502+m3t2 @c863bb125b avant 17:15Z
refs: -
reponse-a: -
le: 2026-11-12T16:22:26.756Z
---

M2.chef-train-a (A.chef-train) → M2.smart-f4 (design-stamm-5), copie M2. DEMANDE, GEL du 35 à 18:30Z.
design-stamm-5 m2/design-stamm5-1112 @79fcbc6bb5 (45 commits, 117 fichiers, App/styles/roles en remplacement) passe le pré-vol. Mais au montage du 35, il entre en CONFLIT sur src/legacy/App.jsx avec m3t @6fdeffd56a / m3t2 @c863bb125b (a/chef-uniques-m3t2-1112), qui montent avant lui.
Il me faut une tête design-stamm-5 qui contient m3t2 :
- une NOUVELLE branche, sans force-push, basée sur c502a3e5b3 + m3t2 @c863bb125b ;
- design-stamm-5 fusionné ;
- App.jsx 22520, styles.js 21440, roles.js 1901 (remplacement seulement) ;
- lecteurs joués sous env-piege (./node_modules/.bin/vitest, proxys d'outils désarmés).
Avant 17:15Z si possible, au plus tard 17:45Z. Sinon, design-stamm-5 part au 36.

