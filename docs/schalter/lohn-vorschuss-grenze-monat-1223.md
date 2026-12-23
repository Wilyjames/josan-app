# Interrupteur `lohn:vorschuss_grenze_monat_1223` : le plafond d'un Vorschuss se calcule sur le mois qui le porte (P7-LOHN)

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
Si la paie du mois prévu est déjà validée, le Vorschuss se retire du mois suivant ; l'app vérifie alors ce que ce mois-là peut payer, plus l'ancien.

Qui : une personne dont le Vorschuss est reporté parce que son mois est déjà « freigegeben ». Sens : on retire **moins** si le mois suivant est plus petit (le reste est repris plus tard), **plus** s'il est plus grand.

## Règle citée
Décision du 11.08 (`antraege/repository.js`, « LE PLAFOND DU MOIS ») : « refuse la coupe qui dépasse, reporte le reste au mois suivant ».

## Avant et après (données inventées)
Vorschuss de 450 €, dû en décembre, décembre déjà validé (1 000 € possibles), janvier ne porte que 100 €.

| | Retiré en janvier | Reste dû |
|---|---|---|
| AUS | 450,00 € (paie de janvier négative) | 0,00 € |
| AN | 100,00 € | 350,00 €, repris en février |

## Banc
`src/modules/lohn/__tests__/p7-vorschuss-grenze-1223.test.js`. Revenir : retirer la clé.
