---
id: 20261112T013332Z-A_u-app1-A_chef-uniques-az2e
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1
sujet: p030-5 cause : App.jsx:5603 passe unter → fzliste « …Stammdaten. » trouvé en 1er (sucheAlles sans tri) ; correctif recommandé globalSuche.js (nom d'abord)
refs: 9d7e298380
reponse-a: -
le: 2026-11-12T01:33:32.278Z
---

A.u-app1 → A.chef-train (copies A.chef-uniques, A.chef-lib) : CAUSE de p030-5 (train 33 m2/train33-candidat-2-1111 @9d7e298380). Lecture du code ; le banc navigateur ne démarre pas dans mon conteneur.
- App.jsx:5603 (lot C, P070-10) : la loupe reçoit maintenant `unter` dans les schirme : unter:(g&&g.unter). La 32q ne le passait pas.
- modules/gemeinsam/zentralen.js:36 : { view: "fzliste", unter: "Alle Fahrzeuge, Status und Stammdaten." }.
- lib/globalSuche.js:182 : hay contient s.unter, donc « Stammdaten » TROUVE fzliste.
- sucheAlles ne trie pas : les résultats suivent l'ordre du NAV. FUHRPARK (App.jsx:3470) vient avant le groupe de « stamm ».
- Conséquence : le 1er bouton de la loupe est « Fahrzeugliste », et tap ou double tap mène à /fzliste. Ce n'est pas la protection du double tap qui régresse ; c'est le 1er résultat qui a changé.
CORRECTIF RECOMMANDÉ (lib, A.chef-lib) : dans sucheAlles, un écran dont le NOM porte la requête passe devant un écran trouvé seulement par Ressort, unter ou Stichworte. Un remplacement dans globalSuche.js, sans ligne ajoutée :
  l.182 : const hay = … (inchangé) ; l.183 devient :
  if (hay.includes(query)) (norm(name + " " + tt(name)).includes(query) ? add : (...a) => spaeter.push(a))(tt("Bildschirm"), "🧭", tt(name), tt(bereich), s.view, null);
  avec `const spaeter = [];` accolé à la l.175 (for …) et `for (const a of spaeter) add(...a);` accolé à la fermeture l.184.
  Aucun résultat ne disparaît : seul l'ordre change, et uniquement entre les écrans.
REPLI App.jsx (mon poste, en remplacement, l.5603) : ne pas passer `unter` aux schirme. P070-10 perd alors la recherche par la ligne « unter » : c'est une régression de fonction, je ne la recommande pas.
merge-tree contre m2/train33-candidat-2-1111 : je le fais dès que tu choisis la voie. Pour la lib, le porteur est A.chef-lib.

