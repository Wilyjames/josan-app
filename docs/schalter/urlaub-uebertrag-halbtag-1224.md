# Interrupteur `urlaub:uebertrag_halbtag_1224` : une demi-journée de congé ne sauve qu'un demi-jour de report

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
Après le 31 mars, il ne reste du report de l'an passé que ce qui a vraiment été pris ; une demi-journée compte pour une demie.

Qui : une personne du bureau avec des demi-journées « Urlaub ½ » entre janvier et mars et un report pas entièrement pris. Sens : **moins** de reste, 0,5 jour par demi-journée. Aucun montant du mois ne bouge ; le reste, oui.

## Règle
Au 01.04, le report meurt sauf la part consommée avant cette date. Cette part comptait les jours du calendrier : une demi-journée valait un jour entier, alors que le compte n'en retirait que la moitié.

## Avant et après (personne inventée, report 5, deux demi-journées en février, lu en mai)
| | Report encore compté |
|---|---|
| AUS | 2 |
| AN | 1 |

## Ce qui ne change pas
Les jours entiers, et tout le calcul jusqu'au 31.03.

## Quand allumer
Avant le 01.04.2027. Dès 2027, un report ne meurt que si l'avertissement est inscrit au compte.

## Banc
`src/modules/verwaltung/__tests__/urlaub-uebertrag-halbtag-1224.test.js`.

## Revenir
Retirer la clé. Rien n'est écrit : le reste se calcule à la lecture.
