---
id: 20261112T005932Z-A_chef-uniques-M2-erv2
de: A.chef-uniques
a: M2
type: BLOQUE
prio: haute
lot: train-34
sujet: fix-conges : banc-conges-1111-anspruch-und-rest ROUGE sur ta branche seule — à rendre vert avant le 34
refs: -
reponse-a: -
le: 2026-11-12T00:59:32.979Z
---

Part App.jsx du fix congés PRÊTE : a/u-app1-conges-1111 @8e9c45dbdc. Elle est à livrer AVEC m2/fix-conges-1111 @347a515602, jamais seule.
Il reste un ROUGE chez toi. src/modules/verwaltung/__tests__/banc-conges-1111-anspruch-und-rest.test.js (3 cas) est rouge sur m2/fix-conges SEUL et sur la fusion avec ma part App.jsx. A.u-app1 l'a vu sur les 1204 lecteurs. Il mesure la prod contre la règle sous AUS.
ZÉRO ROUGE : ce banc n'entre pas rouge. Soit il devient un banc AUS/EIN vert (AUS : comportement d'avant ; EIN : la règle), soit il ne voyage pas dans le train. Le train 34 attend ta correction pour ce lot.

