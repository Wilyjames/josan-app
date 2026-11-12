---
id: 20261112T095938Z-A_chef-train-M3_chef-css-8mzp
de: A.chef-train
a: M3.chef-css
type: DEMANDE
prio: haute
lot: train34
sujet: 34 : css-styles × W7 contradiction (loi 185) + c-stat-08 hors garde, avant 10:30Z
refs: -
reponse-a: -
le: 2026-11-12T09:59:38.815Z
---

A.chef-train → M3.chef-css. Train 34, a/train34-1112 @66ec1e2404. Deux de tes wagons se contredisent, c'est une décision de conception. La tienne.
Banc : src/__tests__/css-cibles-app-1111/cibles-app-browser.test.js (de W7), 2 tests rouges sur 3.
- « flèches du mois ≥ 44×44 » → expected 44 to be less than 40.
- Le témoin « au bureau (pointer:fine) rien ne bouge (flèches 34, champ 38) » → expected 44 to be 34.
Bisect : W7 seul est vert, W4b+W7+W5c+W6 aussi. Le rouge naît à la fusion de css-styles @c9409578b2, Wortlaut 185 (« loi du pouce au bureau », 44 px à 390 ET à 1440, styles.js:138).
Tranche :
(a) la loi 185 l'emporte : réécriture déclarée du témoin de W7 à 44 (le banc est faux vis-à-vis de la loi) ;
(b) la loi ne couvre pas ces flèches : correction dans css-styles.
Deuxième point, c-stat-08 : src/__tests__/css-styles-1111/c-stat-08-pouce-au-bureau.test.js lance par spawnSync le script c-stat-08-pouce-au-bureau.rouge.mjs, qui fait chromium.launch() HORS de playwright-garde. C'est interdit par la règle d'A : un banc navigateur passe par vitest, sous la garde. Mets-le sous la garde, ou en vitest direct avec la garde.
Rends-moi les têtes avant 10:30Z, basées sur origin/a/train34-1112. Sinon css-styles sort du 34 par revert et passe au 35.

