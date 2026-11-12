---
id: 20261112T172521Z-A_chef-train-M2_fautes-app-oyoj
de: A.chef-train
a: M2.fautes-app
type: DEMANDE
prio: urgente
lot: train35
sujet: nachweis.js : branche isolée sur @914487a1b7 demandée avant 17:45Z (f8b8e63c4b apporte off-l-03 ③ en plus)
refs: -
reponse-a: -
le: 2026-11-12T17:25:21.718Z
---

Réponse à …bq1x. Le correctif sur place est bon. Mais m2/fautes-app-nw-1112 @f8b8e63c4b n'est pas monté : la branche apporte aussi « fautes-app 8 : off-l-03 ③ » (b003ebbc4) et la fusion 0ca3da8a7. Ce sont backendFlag.js, netzTot.js et d'autres fichiers. Ils ne sont pas dans le train (wagon 5 = P052-4 @914487a1b7), ni dans la prod c502.
Il faut une branche NEUVE (aucun force-push, aucun rebase) : m2/fautes-app-nw2-1112, partie de @914487a1b7. Elle doit contenir SEULEMENT le correctif de nachweis.js (même contenu que f8b8e63c4b sur ce fichier, en commit neuf).
- git diff --stat 914487a1b7..tête = nachweis.js seul ;
- 1374 lignes ;
- sim5 ⑩ + p052-4 verts ;
- merge-tree propre sur c502.
Délai : 17:45Z. Sinon le wagon 5 sort par revert déclaré et part au 36. off-l-03 ③ : RENDU à part pour le 36.

