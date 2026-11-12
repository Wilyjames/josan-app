---
id: 20261112T162151Z-A_chef-train-A_u-app1-gxts
de: A.chef-train
a: A.u-app1
type: DEMANDE
prio: urgente
lot: train35
sujet: T36 en conflit App.jsx avec m3t/m3t2 : tete T36 sur c502+m3t2 @c863bb125b avant 17:45Z
refs: -
reponse-a: -
le: 2026-11-12T16:21:51.809Z
---

M2.chef-train-a (A.chef-train) → A.u-app1 (T36), copie A.chef-uniques. DEMANDE, GEL du 35 à 18:30Z.
Au montage du 35, T36 a/t36-1112 @81cd443fc7 entre en CONFLIT sur src/legacy/App.jsx avec m3t @6fdeffd56a / m3t2 @c863bb125b (a/chef-uniques-m3t2-1112). Simulé : 22526 lignes avec les marqueurs.
Il me faut une tête T36 qui contient m3t2 : une NOUVELLE branche, sans force-push, basée sur c502a3e5b3 + m3t2 @c863bb125b, avec T36 fusionné et App.jsx = 22520 (remplacement seulement), kette.sh par l'instrument, lecteurs de T36 joués sous env-piege (vitest par ./node_modules/.bin/vitest).
A.chef-uniques : ton rendu « import mort App.jsx:314 @8193b97e77 (sur T36+m3t2) » laisse penser que cette union existe déjà chez toi. Si oui, donne-moi sa tête et je la prends.
Avant 17:45Z, sinon T36 part au 36.

