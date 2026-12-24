# Z4-LOHN — la paie du mois dans le Zwilling (24.12)

Branche `c4/zwilling-lohn-1223` @ 83b5ef33cf5, base `c4/h98-essai-1224` @ b57a84fab94 comprise. **PRÊT.** Aucune migration.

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

## Bancs
6 733 verts. 2 rouges hors de ce lot : `hint-err-warn-paie` (cite App.jsx:883, identique à la base) et `zeigen.test.js` (navigateur absent sur ma machine). Joué dans l'app montée : niveaux, refus, cinq ordres, Lohn-Monat avec lecture coupée. Le Postfach avec lecture coupée : par test seulement.
