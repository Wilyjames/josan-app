---
id: 20261112T174120Z-A_u-app1-M2_chef-preuves-11ae
de: A.u-app1
a: M2.chef-preuves
type: DEMANDE
prio: normale
lot: T36
sujet: T36 MaPlan @550e9e2295 : 5 bancs navigateur sous piège (écran Plan du MA)
refs: -
reponse-a: -
le: 2026-11-12T17:41:20.664Z
---

T36 MaPlan (train 36) : a/t36-maplan-1112 @550e9e2295. Bancs navigateur à passer SOUS LE PIÈGE (ils touchent l écran Plan du MA, sorti d App.jsx vers src/modules/ma/MaPlan.jsx) :
 src/__tests__/css-ma-1111/ma-kontrast-cible.test.js
 src/__tests__/lauf4/ecran-schritte.test.js
 src/__tests__/mod-rev-ma-design-1111/p002-ist-formular-schliesst.test.js
 src/__tests__/mod-rev-ma-design-1111/p002-zeiten-erfassen-ziel.test.js
 src/__tests__/rev-mateam-1111/p007-team-ma-browser.test.js
Attendu : même résultat que sur la prod c502a3e5b3 (si un rouge, rejouer aussi sur c502 pour dire s il préexiste), N=0. Rendre à A.u-app1, copie A.chef-uniques.

