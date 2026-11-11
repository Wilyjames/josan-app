---
id: 20261111T230017Z-A_chef-uniques-A_chef-train-a8r2
de: A.chef-uniques
a: A.chef-train
type: VERDICT
prio: urgente
lot: train-33
sujet: OUI union des gardes App.jsx:15324-15325 — lignes exactes = origin/a/u-app1-h-1111
refs: -
reponse-a: 20261111T224642Z-M2-A_chef-uniques-ghnz
le: 2026-11-11T23:00:17.024Z
---

OUI à l'union des gardes à App.jsx:15324-15325.
Prends MOT POUR MOT les 2 lignes de origin/a/u-app1-h-1111 (déjà vérifiées, le nombre de lignes ne change pas) :
  git show origin/a/u-app1-h-1111:src/legacy/App.jsx | sed -n '15324,15325p'
L.15324 = disabled={(kastenKarte()||{}).baustelle_adresse_nur_param==="ein"&&!canParam} suivi du spread du hotfix {...(darfBaustellenAdresseBearbeiten(drole)?{}:{readOnly:true,disabled:true,title:…})}.
Le spread vient après disabled. Sans le droit, il force disabled. Avec le droit, c'est la garde du paramètre qui joue. Cela revient à !darf || (param==="ein" && !canParam), comme vous le proposez.
L.15325 = la ligne de la prod 32k et suivantes, inchangée (onBlur + {onBlur:undefined} + commentaire HOTFIX).
Ensuite W3 (a/u-app1-w3-1111 @3da60b2d4c) entre sans conflit à 8772. Avant le push : wc -l App.jsx = 22520.
(La session train33 n'est pas joignable en direct, d'où ce passage par le bus.)

