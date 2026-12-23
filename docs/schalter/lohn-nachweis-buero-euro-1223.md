# Interrupteur `lohn:nachweis_buero_euro_1223` : le Nachweis Büro dit l'euro que la paie Büro verse (P7-LOHN)

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
Le Nachweis d'une personne du Büro peut montrer un autre montant que celui qu'elle reçoit ; avec la clé, il montre le montant payé.

Qui : le personnel du Büro sans Vertragsart, en Teilzeit et malade, ou au Fixgehalt. Sens : **la paie ne bouge pas**, le document monte le plus souvent.

## Règle citée
`src/modules/lohn/buero.js` : F3 (Fixgehalt), L-B2 (Krank Büro payé pour tout contrat), et la fiche Büro sans Vertragsart traitée comme Vollzeit. Un mois Büro clos lit sa photo.

## Avant et après (données inventées, 20,00 €/h, clés de la production)
| Novembre | Payé (Büro et DATEV) | Nachweis AUS | Nachweis AN |
|---|---|---|---|
| Sans Vertragsart, 1 jour et 5 jours d'Urlaub | 960,00 € | 160,00 € | 960,00 € |
| Teilzeit, 1 jour et 5 jours de Krank | 960,00 € | 160,00 € | 960,00 € |
| Fixgehalt 3 000 € | 3 000,00 € | 960,00 € | 3 000,00 € |

Où : l'écran Nachweis (Büro) et la page Büro du PDF du Mitarbeiter-Verlauf. L'Excel et le PDF Büro ne portent pas d'euros de salaire.

## Lisible (23.12.2026, relecture de RECETTE)
Le premier état mettait l'écart dans la ligne Grundlohn ; elle devenait négative dans 83 mois sur 1 500 tirés au hasard (total juste). Maintenant chaque ligne (Urlaub, Krank, UP, Feiertag) porte les heures et l'euro que le Büro paie, par exemple 6 h par jour au lieu de 8. Au Fixgehalt, une seule ligne « Fixgehalt » porte le montant. Même épreuve : 0 ligne négative, le total égal à la paie, heures × taux égal à la somme de chaque ligne.

## Banc
`src/modules/lohn/__tests__/p7-nachweis-buero-euro-1223.test.js`. Revenir : retirer la clé.
