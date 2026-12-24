# Interrupteur `urlaub:einheit_jahreswechsel_1224` : un compte de congés vide garde les jours de la personne au changement d'année

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
Une personne qui travaille trois jours par semaine paie trois jours de congé pour une semaine, pas cinq, aussi après « Jahreswechsel buchen ».

Qui : une personne dont les jours de travail sont cochés autrement que lundi-vendredi, et dont le compte ne porte encore aucun congé au moment du passage. Sens : **moins** de jours retirés pour une semaine de congé (plus pour qui travaille le samedi). Aucun montant du mois ne bouge.

## Règle
`docs/schalter/lohn-urlaub-regel-tage.md` : un compte vide suit les jours de la personne. Le passage d'année écrit un report et une poche dans le compte ; il ne paraissait plus vide et repassait en lundi-vendredi. AN : le passage note dans le compte l'unité qui valait la veille (`einheit: "personne"`).

## Avant et après (personne inventée, lundi à mercredi, droit 12, congé du 01. au 05.02.2027)
| | Jours retirés | Droit de 12 jours |
|---|---|---|
| AUS | 5 | 2,4 semaines |
| AN | 3 | 4 semaines |

## Ce qui ne change pas
Un compte qui porte déjà un congé, un report ou un nombre pris garde son unité. Rien n'est recalculé après coup.

## Quand allumer
**Avant le premier « Jahreswechsel buchen » de 2027** (ouvrir la fiche d'une personne en janvier suffit à le faire). Un compte déjà passé sans la clé reste en lundi-vendredi.

## Banc
`src/modules/verwaltung/__tests__/urlaub-einheit-jahreswechsel-1224.test.js`.

## Revenir
Retirer la clé. Les comptes déjà notés gardent leur note ; elle ne vaut que tant que `lohn:urlaub_regel_tage` est allumée.
