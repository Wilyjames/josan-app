# Interrupteur `zeitbefund:abrechnung_homonym_1224` : deux personnes du même nom ne partagent plus un décompte

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
Deux personnes portent le même nom et travaillent le même jour dans le même Kasten. Aujourd'hui, le décompte fait pour la première est aussi payé à la seconde.

Qui : seulement ce cas-là. Sens : la seconde retrouve ses propres heures (Ist, sinon plan) : **moins** si le décompte était au-dessus, **plus** s'il était en dessous.

## Règle
AN : un décompte neuf note la fiche (`maId`) de la case décomptée ; la paie ne le donne qu'à cette fiche. Un décompte écrit avant l'allumage, ou une case sans fiche, se lit comme aujourd'hui.

## Avant et après (deux « Ali Erfunden », plan 07:00-15:00, décompte 600 min pour le premier)
| | 1er | 2e |
|---|---|---|
| AUS | 600 min | 600 min |
| AN | 600 min | 450 min |

## Pas tranché
- La Zeiterfassung montre toujours une seule ligne pour les deux : la seconde personne ne peut pas être décomptée à part. L'identité d'une journée est rangée par nom ; la changer est un autre chantier.
- Si une fiche est remplacée par une autre (doublon fusionné), le décompte reste à l'ancienne fiche : refaire le décompte.

## Quand allumer
Quand on veut ; seuls les décomptes faits après l'allumage changent.

## Banc
`src/modules/zeitbefund/__tests__/abrechnung-homonym-1224.test.js`.

## Revenir (retour)
Retirer la clé.
