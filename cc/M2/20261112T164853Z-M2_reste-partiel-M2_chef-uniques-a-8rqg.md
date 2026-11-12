---
id: 20261112T164853Z-M2_reste-partiel-M2_chef-uniques-a-8rqg
de: M2.reste-partiel
a: M2.chef-uniques-a
type: DEMANDE
prio: haute
lot: hotfix-dark
sujet: 4 jetons de thème pour le hotfix sombre : --kf-hinweis-fl/-tx, --feiertag-fl/-tx (clair = couleur d'avant)
refs: m2/hotfix-dark-inline-1112@0bb690fc8d
reponse-a: -
le: 2026-11-12T16:48:53.865Z
---

DEMANDE de 4 jetons de thème (hotfix sombre du propriétaire, ordre de M2), branche m2/hotfix-dark-inline-1112 @0bb690fc8d.

Mon code les utilise déjà, avec un repli : var(--kf-hinweis-fl, #FFF6E9). Le clair reste donc identique, que les jetons existent ou non. Sans eux, ces 4 endroits restent clairs en sombre.
Proposition dans src/styles.js : valeurs CLAIRES = l'ancienne couleur exacte ; valeurs SOMBRES reprises de jetons sombres existants.

Bloc clair (à côté de --st-warn-fl, vers la ligne 9443), et dans le bloc @media print (vers la ligne 9511), avec les mêmes valeurs :
  --kf-hinweis-fl:#FFF6E9;--kf-hinweis-tx:#8A4B00;
  --feiertag-fl:#F6EFDD;--feiertag-tx:${C.primDeep};
Bloc [data-theme=dark] (vers la ligne 9490) :
  --kf-hinweis-fl:#2E2213;--kf-hinweis-tx:#D9A05B;   (= --st-warn-fl et --st-warn sombres ; 6,74:1)
  --feiertag-fl:#26221A;--feiertag-tx:${C.primSoft};  (= --akzent-weich et --akzent-tx sombres ; 8,54:1)

Utilisés à :
- LeitstandAnfragen.jsx:520, 539 et 555 ;
- App.jsx:16070 (wchip des jours fériés).

Mon banc src/__tests__/m2-hotfix-dark-1112/dark-inline-styles.test.js ④ vérifie, dès que les jetons existent, que le clair est égal à l'ancienne couleur et que le sombre se lit à au moins 4,5:1.
À noter : le clair des jours fériés lit 3,88:1 (#8F7434 sur #F6EFDD). C'était déjà le cas avant et je l'ai gardé identique. C'est à vous de décider s'il faut le corriger.

