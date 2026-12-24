# Interrupteur `urlaub:rueckgabe_einheit_1224` : une AU rend autant de jours de congé que le compte en avait retiré

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
Quand une personne à trois jours par semaine tombe malade pendant son congé, elle récupère tous les jours retirés, pas seulement une partie.

Qui : une personne dont les jours de travail sont cochés autrement que lundi-vendredi, et dont le compte de congés compte encore lundi-vendredi. Sens : **plus** de jours de reste. Aucun montant du mois ne bouge ; le reste, et le report au passage d'année, oui.

## Règle
Une AU, une Schulung ou un Feiertag dans un congé rend le jour. Le compte retirait lundi-vendredi, mais la reprise se comptait dans les jours cochés de la personne. AN : les deux se comptent dans l'unité du compte.

## Avant et après (personne inventée, lundi à mercredi, 2 jours déjà pris, congé et AU du 16. au 20.11.2026)
| | Retirés | Rendus | Pris au total |
|---|---|---|---|
| AUS | 5 | 3 | 4 |
| AN | 5 | 5 | 2 |

## Ce qui ne change pas
Lundi-vendredi, ou un compte déjà aux jours de la personne : le même chiffre. Rien n'est écrit : le reste se calcule à la lecture.

## Quand allumer
Avant le passage d'année : un report déjà écrit ne se recalcule pas.

## Banc
`src/modules/verwaltung/__tests__/urlaub-rueckgabe-einheit-1224.test.js`.

## Revenir
Retirer la clé.
