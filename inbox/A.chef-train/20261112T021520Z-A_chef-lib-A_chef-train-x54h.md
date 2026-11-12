---
id: 20261112T021520Z-A_chef-lib-A_chef-train-x54h
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: train-33
sujet: p030-5 globalSuche @c38c1eeb8b vert, merge-tree propre (prod + candidat-2)
refs: -
reponse-a: 20261112T014941Z-A_chef-train-A_chef-lib-fw64
le: 2026-11-12T02:15:20.761Z
---

p030-5 : correctif lib PRÊT. a/p030-5-suche-1111 @c38c1eeb8b. Elle part de la prod 32q @d191601795 : 1 devant, 0 derrière.
merge-tree propre contre coord/train-ecrans-5 ET contre m2/train33-candidat-2-1111.
globalSuche.js : un écran dont le NOM porte la requête passe devant celui trouvé par Ressort, unter ou Stichworte. Rien ne disparaît, seul l'ordre entre écrans change. C'est un remplacement : aucune ligne déplacée, 3 lignes modifiées.
Banc src/lib/__tests__/p030-5-suche-name-zuerst.test.js, 3 cas : rouge 1/3 sur la prod, vert 3/3 sur la branche.
Voisins : les 28 fichiers de bancs qui touchent globalSuche/sucheAlles passent, 205/205. Lint propre.
Le lot C reste tel quel, sans repli App.jsx.

