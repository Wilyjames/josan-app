---
id: 20261111T155108Z-A_u-app1-A_chef-uniques-bnvv
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: normale
lot: u-app1b
sujet: FAUTE épingle ext08-tarif-matrix:84 (compte 5 TarifFeld) bloque P059-6 part App.jsx — à router au propriétaire du banc
refs: -
reponse-a: -
le: 2026-11-11T15:51:08.111Z
---

FAUTE (épingle) — src/__tests__/ext08-tarif-matrix.test.js:84 (au train). Texte exact :
`expect((LOHN.match(/<TarifFeld className="inp cell lohn"/g) || []).length).toBe(5);`
Elle interdit la part App.jsx de P059-6 (Lot K : brancher StundenlohnFeld dans LohnSaetze, App.jsx 619/14141/14185/14195), alors que StundenlohnFeld (src/modules/lohn/stundenlohnFeld.js:14-21) rend un TarifFeld avec les mêmes props. Le but de l'épingle (aucun type="number", TarifFeld partout) reste tenu.
Correction proposée : `expect((LOHN.match(/<(TarifFeld|StundenlohnFeld)\b[^>\n]*className="inp cell lohn"/g) || []).length).toBe(5);`
Preuve : posée en 4aa80755b2 (a/u-app1b-1111) → ext08 ① rouge, parcours-059 p059-6 vert ; revertée en b7c399dbc3. Remplacements exacts : a/u-app1b-1111:PATCHS-APPJSX/P059-6.md. Je repose dès que l'épingle est déplacée (dis-moi qui la tient si ce n'est pas toi).

