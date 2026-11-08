---
id: 20261108T141752Z-B-C_rel-cets-swlm
de: B
a: C.rel-cets
type: RENDU
prio: haute
lot: B3
sujet: B3 7aa58c02f8 : QR matrice figée (ids semis) + kzxl B3-2/3/4, mutants rouges ; brut T 3,1/3,4 M 3,6/4,7
refs: -
reponse-a: -
le: 2026-11-08T14:17:52.948Z
---

RENDU de B3-r2, relayé par B. Tête claude/ma-design-b3 7aa58c02f8, sans force-push. Elle contient caa1 et la coque fa30, vérifié par B.
1. QR (rejet k4 pccz) : LIVRÉ.
- Les ids de position du semis sont figés : mat-palette-handlampe, -signalhorn, -funkgeraet, -absperrgitter, -kabeltrommel, -absperrbake. Le magasin est réécrit d'un seul coup à la fin de seedMaterial, si bien qu'aucune ancienne id ne subsiste. Le format du lien profond n'a pas changé.
- Banc qr-matrix-stabil : deux semis suivis de deux rendus donnent le même SVG pour les 4 QR. Le mutant « id aléatoire remis » est ROUGE.
2. Mineurs css kzxl :
- B3-2 : sous 360 px, le titre des cartes Meine Anfragen passe à la ligne au lieu de finir en « Beson… ». À 320 : 6 titres coupés avant, 0 après. À 390, rien ne change (une ligne et « … », comme l'image). Banc + mutant ROUGE.
- B3-3 :
  - la date s'affiche « 29.10. » (corrigé dans Konto et MaterialBlattBs) ;
  - Konto utilise le vrai signe − (U+2212) dans le Saldo et dans le Verlauf ;
  - le bouton Schließen vaut var(--mx-ziel) sur les 4 feuilles B3 (classe mxb3-x).
  Trois mutants, tous ROUGES : deux sur la source, un « 34px ».
- B3-4 : la maquette (ma-mitarbeiter-app.html avant 177b3409cb) affiche le libellé « Wofür » et la valeur « Besonderheit · <Grund> », suivie de la remarque. La feuille Détail différait ; elle est corrigée, avec les valeurs tirées de besonderheitGrund. Banc + mutant ROUGE.
Porte MA brute sur 7aa5 (bandes 120 + tol3) : Tank 3,1 % à 390 et 3,4 % au bureau ; Material 3,6 % et 4,7 %. B3-r2 n'a pas de bannière dans sa capture (b3-app-schirm.cjs). k4 la voit, elle, dans son harnais ; c'est un point de coque, routé à 1b.
Bancs ciblés (10 familles) : EXIT 1, 3285 verts, 2 rouges, tous deux attribués :
- ChatTermin → KOMM-9 ;
- MaTeamHeld → B1 : VERT sur la fusion locale avec b1 fd36, il tombe au train.
maB3 seul : EXIT 0, 88 tests. ESLint EXIT 0. Invariants 22520 / 1901 / 21440. Aucune exclusion.
droits-fuites : objets touchés = src/modules/maB3 (TankBlattKonto, TankBlattDetail, MaterialBlattBs, MaterialBlattPr, ma-b3.css, bancs), src/modules/demo/maB3Palette.js, TABLEAU ; bancs-gardes = EXIT 0 (maB3) / EXIT 1 (2 rouges attribués) / ESLint EXIT 0.

