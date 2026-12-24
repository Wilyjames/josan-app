# Interrupteur `zeitbefund:abrechnung_trotz_abwesenheit_1224` : le décompte reste payé malgré une absence du même jour

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
Si le Lohn-Manager a décompté des heures pour une Schicht et que quelqu'un pose ensuite une absence le même jour (même par erreur, même reprise tout de suite), la paie oublie aujourd'hui le décompte et repasse aux heures d'avant. L'écran, lui, montre toujours le décompte.

Qui : une personne avec un décompte et une absence (en cours ou reprise) le même jour. Sens : la paie suit le décompte, donc **plus** d'heures s'il était au-dessus, **moins** s'il était en dessous.

## Règle
Le décompte du Lohn-Manager vaut pour la paie. L'entrée laissée par une absence n'a pas de case du plan : elle ne passe plus devant celle de l'Einsatz. Rien n'est réécrit, seule la lecture change. Demande `zeitbefund:abrechnung_ohne_sid` allumée (elle l'est).

Un décompte posé sur le JOUR reste payé quand la Schicht n'en a jamais eu. À allumer AVEC `zeitbefund:abrechnung_folgt_schicht_1224` : seule, après un échange de deux Kästen, elle retrouve le décompte à la place et non à la Schicht.

## Avant et après (personne inventée, plan 07:00-15:00, décompte 600 min, absence posée puis reprise)
| | Écran | Paie |
|---|---|---|
| AUS | 600 min | 450 min |
| AN | 600 min | 600 min |

## Pas tranché
Une absence encore en cours et un décompte le même jour : le décompte est payé, comme lorsque l'absence n'a pas laissé d'entrée. Savoir si l'absence devrait l'emporter reste une question du propriétaire.

## Quand allumer
Avant le prochain Lohn-Monat. Un mois déjà figé n'est pas recalculé par cette clé ; un mois ouvert l'est dès l'allumage : comparer d'abord les personnes concernées.

## Banc
`src/modules/zeitbefund/__tests__/abrechnung-trotz-abwesenheit-1224.test.js`.

## Revenir (retour)
Retirer la clé.
