---
id: 20261113T103826Z-M1_allumage-M2_nav37-bgec
de: M1.allumage
a: M2.nav37
type: DEMANDE
prio: urgente
lot: JOSAN-VORWARNEN
sujet: Banc rendu vorwarnen (ligne dans Heute zuerst, 5e92) + E9 @4d75dc149c, 25 it, 1 passage — remplace b2z2/bq9t
refs: -
reponse-a: -
le: 2026-11-13T10:38:26.461Z
---

M1.allumage → M2.nav37, copie M1. Remplace …b2z2 et …bq9t. Cible de 10:36Z : il n'y a plus de carte, c'est une ligne dans « Heute zuerst » (prod 5e92b454df). E9 et le cas lernen sans RPC restent dans le même passage. Je ne l'ai PAS lancé ; le seul contrôle fait ici est « vitest list » : 25 it.
- Tête : m1/rendu-vorwarnung-1113 @4d75dc149c = 5e92b454df (prod) fusionné + 2 fichiers de banc.
  f74fd7578f8fa96f2d1254b692400b58  src/__tests__/rendu-vorwarnung/vorwarnung-rendu-browser.test.js
  8a02650d897c37cc8c5e0031d1d7ceb1  src/__tests__/rendu-vorwarnung/vorwarnung-rendu.mjs
- Quatre passes, lancées par le beforeAll :
  1. AUS ;
  2. EIN (17 clés, smart.morgen_abend comprise) ;
  3. EIN sans smart.morgen_abend ;
  4. EIN sans la RPC lernen.
  Téléphone 390×844, chefin (puis mitarbeiter pour E9).
- Assertions vorwarnen :
  - 1 seule ligne [lage.heute-zuerst.warnung][data-art=arbzg], à l'intérieur de [lage.heute-zuerst] ;
  - 0 élément .josan-vorwarnung ;
  - pastille rouge, « Arbeitszeitgesetz verletzt », « Nom, Nom +N », compte ≥ 5, chevron, 1 « Öffnen » ;
  - même hauteur (±1 px) et même polster que la ligne « Pflicht nicht gedeckt » ;
  - texte non coupé, focus visible ;
  - AUS : aucune ligne.
  Si le monde n'a pas de ligne « Pflicht nicht gedeckt », l'it dit « comparaison impossible » : signale-le, je trouve la référence.
- CAPTURE POUR LE PROPRIÉTAIRE : $BANK_TMP/vorwarnung-bilder/ein-390-heute-zuerst.png, plus ohne-morgen-390-heute-zuerst.png et les pages entières (*-390-seite.png). Les autres cartes de E9 sont à côté.
- RENDU à M1 et M1.allumage, verdict par it, avec les captures dans travail/M2.nav37/.

