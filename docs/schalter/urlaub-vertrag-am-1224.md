# Interrupteur `urlaub:vertrag_am_1224` : le droit aux congés lit le contrat de son année (A6)

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
Un contrat qui commence l'an prochain ne change plus les congés de cette année ; aujourd'hui, préparer en décembre une Teilzeit pour janvier ramène tout de suite l'année en cours de 24 à 12 jours.

Qui : une personne sans nombre de jours saisi, dont on change la Vertragsart pour plus tard. Sens : **plus** de jours pour l'année finie si elle passe de Vollzeit à Teilzeit, **moins** pour l'inverse. Aucun montant du mois ne bouge ; le reste de congés et le report au changement d'année, oui.

## Règle
`docs/schalter/lohn-vertrag-ab-datum-1223.md` : « l'ancien contrat vaut jusqu'à la veille ». La paie du mois le respecte déjà ; le compte de congés, non.
- Année passée : contrat du 31.12 de cette année.
- Année en cours : contrat d'aujourd'hui.
- Année à venir : contrat du 01.01.

## Avant et après (personne inventée, Teilzeit préparée le 28.12.2026 pour le 01.01.2027)
| | Droit 2026 | Droit 2027 |
|---|---|---|
| AUS | 12 | 12 |
| AN | 24 | 12 |

## Pas tranché
Un contrat qui change au milieu d'une année : le droit suit, comme hier, le contrat en cours pour l'année entière.

## Quand allumer
Avant le premier « Jahreswechsel buchen » : un report déjà écrit ne se recalcule pas.

## Banc
`src/modules/verwaltung/__tests__/urlaub-vertrag-am-1224.test.js`.

## Revenir
Retirer la clé.
