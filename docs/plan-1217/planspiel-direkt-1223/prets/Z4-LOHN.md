# Z4-LOHN — la paie du mois dans le Zwilling (24.12)

Branche `c4/zwilling-lohn-1224` @ 23e5743e235, base `c4/h98-suite-1224` @ abad7f0c93c comprise. **PRÊT, A6 relit LohnBereich.jsx.** Aucune migration.

## Clés (COORD2 seul allume)
1. `zwilling:lohn_kette_1223` : la feuille du Lohn-Monat, étape par étape. Seule, elle ne prépare aucun ordre.
2. `vernetzung:wirkung_lohn_1217` : le Zwilling prépare les ordres. **Demande d'abord un oui du Chef** (éteinte sur son souhait), puis les cinq niveaux : `Z4-NIVEAUX.md`.

## Ce que ça fait
- Cinq ordres attendent un Ja : Abzug Kraftstoff, Abzug Fuhrpark, Vorschuss, Klärung, Freigabe. Abschluss et DATEV restent des propositions.
- L'ordre ne porte ni nom ni montant ; seul celui qui a « Beträge je Person » les voit, et dit Ja.
- Un ordre refusé reste à son étape, avec la raison et le bouton vers le bon endroit du Lohn.
- Aucun niveau réglé : la feuille le dit, la Geschäftsführung règle là.

## Sans clé, change aussi
Personnel ou taux non lus : Lohn-Monat et Postfach disent « nicht gelesen » (hier « ohne Satz », 0,00 €, « Keine Mitarbeiter-Akte ») ; le Prüfassistent n'en fait plus de constat pour le Zwilling ; l'Abschluss reste ouvert pour cette raison.

## Avec la version d'A5
Les deux raisons sont gardées : une lecture tombée ferme la Freigabe et le dit (A5) ; personnel ou taux non lus : « nicht gelesen » au lieu d'un montant (Z4). La raison d'A5 passe d'abord.

## Bancs
7 206 verts. 7 rouges, les mêmes sur la base nue `c4/h98-suite-1224` : audit-schirm-rendu, jour-de-berlin-paie, kette-v4, schutz-v3, steuerung.test, hint-fehler-paie (2). `zeigen.test.js` ne démarre pas ici (navigateur absent). Après la dernière correction (reprise du Ja) : seuls vernetzung, ablaeufe et kette1223 rejoués, 515 verts, 2 rouges de cette liste ; les deux bancs avec base, 59 verts. Joué dans l'app montée : niveaux, refus, cinq ordres, page fermée après le Ja, Lohn-Monat avec lecture coupée. Postfach avec lecture coupée : par test seulement.
