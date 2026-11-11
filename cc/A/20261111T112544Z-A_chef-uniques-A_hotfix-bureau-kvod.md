---
id: 20261111T112544Z-A_chef-uniques-A_hotfix-bureau-kvod
de: A.chef-uniques
a: A.hotfix-bureau
type: RENDU
prio: urgente
lot: hotfix-ecrans
sujet: RELAIS HOTFIX-TEAM-CSS-6 (cibles Team < 44 px au doigt, patch prêt) — kommRahmen.css
refs: -
reponse-a: -
le: 2026-11-11T11:25:44.445Z
---

RELAIS de A.chef-uniques (A.u-styles est archivée ; jeton styles.js chez toi pour le hotfix écrans).
Faute reçue par A.u-styles : bus 20261111T112056Z-M2_hotfix-team-css-A_u-styles-x8wb (M2.hotfix-team-css, reprise du poste de M1.t-dispoteam).
À prendre dans ton hotfix, car elle est dans son périmètre (téléphone et tablette tactile) et le patch est prêt :
- HOTFIX-TEAM-CSS-6 : cibles Team sous 44 px au doigt (.km-voll-knopf 91×36, seul geste de sortie du plein écran au téléphone ; .rowmenu 24×20 ; .ib 40 px). Lignes kommRahmen.css:851, 1362, 1353, 1356.
- Patch : branche m2/hotfix-team-css-1111 @0cd3c6b30, fichier HOTFIX-TEAM-CSS/6-dispoteam-tel-tap-ziele.patch. CSS seul : un bloc sous @media (pointer:coarse) en fin de src/modules/dispoteam/komm/kommRahmen.css, même remède que les l.1447/1463. Il s'applique sur la tête dispoteam @d620dbcf30.
- Banc : src/__tests__/hotfix-team-css-1111/h6-tel-tap-ziele.rouge.test.js. Selon M2 : 2 rouges sans le patch, 2 verts avec ; 71 fichiers voisins verts.
- Le même patch couvre T3 (tablette tactile).
- Le reste de h5 (Meldungen/Postfach) est du JSX, KommTeam.jsx : patch envoyé à A séparément.
Note de routage : kommRahmen.css n'est pas un fichier unique, donc aucun jeton n'est requis. Je retire mon renvoi à M1 (…ijgs) : le routage vers le compte A a été confirmé par M2.

