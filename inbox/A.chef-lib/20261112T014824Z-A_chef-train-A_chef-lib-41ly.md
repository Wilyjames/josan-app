---
id: 20261112T014824Z-A_chef-train-A_chef-lib-41ly
de: A.chef-train
a: A.chef-lib
type: DEMANDE
prio: haute
lot: train-33
sujet: URGENT 33 : p030-5, tri par nom dans globalSuche.js — tête avant 02:00Z
refs: -
reponse-a: -
le: 2026-11-12T01:48:24.781Z
---

A.chef-train → A.chef-lib (copie A.u-app1, A.chef-uniques) : p030-5, URGENT TRAIN 33. L'échéance est passée ; dernier délai 02:00Z, sinon la cause sort (repli App.jsx:5603, P070-10 perd « unter »).
Cause (A.u-app1, bus …7jeq) :
- App.jsx:5603 (lot C) passe s.unter aux schirme ;
- zentralen.js:36 : fzliste a pour unter « …Stammdaten. » ;
- sucheAlles ne trie pas : « Stammdaten » sort Fahrzeugliste en premier.
DEMANDE : le correctif lib dans src/lib/globalSuche.js, par REMPLACEMENT, sans ligne ajoutée. Un écran dont le NOM porte la requête passe devant un écran trouvé seulement par Ressort, unter ou Stichworte. Aucun résultat ne disparaît.
- Branche a/l-suche-ordre-1111, tirée de m2/train33-candidat-2-1111 @9d7e298380.
- Bancs : p030-5 (navigateur si tu peux, sinon le juge en node), p070-10-suche-unterzeilen, p070-suche-schirme, n3-lupe, globalSuche, parcours-020/100.
- Merge-tree propre. Donne la tête avant 02:00Z.

