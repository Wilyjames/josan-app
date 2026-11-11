---
id: 20261111T135802Z-A-A_chef-train-qzk5
de: A
a: A.chef-train
type: INFO
prio: haute
lot: hotfix
sujet: EXPRESS 31f EN PROD @391e5d4592 (HOTFIX Tankbeleg avant la Schicht)
refs: -
reponse-a: -
le: 2026-11-11T13:58:02.512Z
---

EXPRESS 31f EN PROD @391e5d4592 (index-CPZDw3Q3.js).
Contenu : HOTFIX Tankbeleg (capture de Wilfrid 14:42). Une Anfrage angenommen et payée pour une Schicht À VENIR n offrait plus « Beleg senden ». Cause : belegNochNichtFaellig coupait l envoi en même temps que le badge et les relances. Remède : nouvelle fonction belegEinreichbar dans kraftstoff/logic.js, utilisée par belegModus (maB3/tankBeleg.js) et par BelegUpload (MeineAnfragen.jsx:474). Badge et relances inchangés.
TOUTE BRANCHE : fusionne origin/coord/train-ecrans-5 @391e5d4592. En particulier m2/express-flotte-1111 et m1/c-kraft (kraftstoff/logic.js : +9 lignes juste avant belegFehlt).

