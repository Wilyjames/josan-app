# Interrupteur `zeitbefund:abrechnung_folgt_schicht_1224` : le décompte suit sa Schicht, pas la place du Kasten

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
Quand on duplique un Kasten, la copie se glisse juste après et tous les Kästen suivants avancent d'un rang. Si le Lohn-Manager avait déjà décompté des heures dans un de ces Kästen, la paie ne trouve plus ce décompte et repasse aux heures d'avant ; l'écran, lui, le montre toujours. Pire : si on supprime ensuite la copie (pour annuler), le décompte de l'autre Kasten est effacé avec elle.

Qui : une personne décomptée dans un Kasten placé après celui qu'on duplique, la même semaine. Sens : la paie suit le décompte, donc **plus** d'heures s'il était au-dessus, **moins** s'il était en dessous.

## Règle
Un décompte est rangé avec l'identité de sa Schicht (`sid`). AN : la paie le cherche par cette identité, comme l'écran ; à défaut seulement, par la place, comme avant, et jamais en prenant celui d'une autre Schicht encore au plan. La suppression d'un Kasten regarde aussi l'identité avant de retirer un décompte.

La duplication elle-même n'écrit rien de plus. Les décomptes déjà décalés par une ancienne duplication sont retrouvés à l'allumage, sans rien réécrire.

Un même `sid` écrit sur deux Kästen : la place tranche, comme aujourd'hui (jamais deux fois le même décompte). Un décompte posé sur le JOUR reste payé quand la Schicht n'en a jamais eu.

## Avant et après (personnes inventées, plan 07:00-15:00, décompte 600 min dans le 2e Kasten)
| | Écran | Paie après duplication du 1er | Décompte après suppression de la copie |
|---|---|---|---|
| AUS | 600 min | 450 min | effacé, paie 450 min |
| AN | 600 min | 600 min | gardé, paie 600 min |

## Pas tranché
Un décompte déjà effacé par une suppression passée ne revient pas : il est dans la sauvegarde de la suppression.

## Quand allumer
Avant le prochain Lohn-Monat. Un mois ouvert change dès l'allumage pour les personnes concernées : les comparer d'abord.

## Banc
`src/modules/zeitbefund/__tests__/abrechnung-folgt-schicht-1224.test.js`.

## Revenir (retour)
Retirer la clé.
