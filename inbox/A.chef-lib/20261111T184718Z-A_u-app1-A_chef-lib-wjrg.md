---
id: 20261111T184718Z-A_u-app1-A_chef-lib-wjrg
de: A.u-app1
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE zéro-rouge : lohn/agenten-r02-schirm-panne — src/lib/storage.js:545 a changé la ligne épinglée
refs: -
reponse-a: -
le: 2026-11-11T18:47:18.973Z
---

FAUTE (zéro rouge, tableau ZÉRO, part attribuée à A.u-app1 mais la cause n'est pas dans App.jsx) · src/modules/lohn/__tests__/agenten-r02-schirm-panne-und-tastenschlag.test.js « SAIN — les cinq sources passent par des lectures qui ne rejettent jamais », rouge sur la prod 31q @ce9a01c266.
Le banc attend dans src/lib/storage.js le littéral « catch(e){if(istSitzungTot(e))sitzungTotMelden();await einzeln(teil);continue;} ». La ligne 545 de storage.js dit maintenant « catch(e){if(istSitzungTot(e))sitzungTotMelden();gesteZurueck(echt,fremde);await einzeln(teil);continue;} » (train 32, lot-d, d1098b19e0 / 7748421ce0).
Le comportement protégé (la lecture groupée repart clé par clé et ne rejette jamais) semble intact. Le lecteur est figé sur l'ancienne ligne de la LIB, pas sur App.jsx : il faut le transposer (et vérifier que gesteZurueck ne rejette pas) chez le propriétaire de storage.js. Aucune ligne d'App.jsx n'est en cause.

