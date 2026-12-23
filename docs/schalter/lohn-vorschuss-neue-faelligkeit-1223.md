# Interrupteur `lohn:vorschuss_neue_faelligkeit_1223` : un Vorschuss accordé de nouveau a une nouvelle échéance (A6)

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
Un Vorschuss accordé, repris, puis accordé de nouveau est retenu à une nouvelle échéance ; aujourd'hui il garde la première, qui peut être déjà passée.

Qui : une demande de Vorschuss dont l'accord a été repris. Sens : aucun montant ne change, seulement la date de la retenue.

## Règle
Point tranché le 23.12.2026 (`prets/CHEF-2243-LOHN-UND-ALLES.md` sur le bus). Un accord signé deux fois SANS reprise garde son échéance, clé allumée ou non : la date a été annoncée à la personne.

## Avant et après (données inventées)
| Accordé le 06.10., repris le 08.10., accordé le 20.11. | Échéance |
|---|---|
| AUS | 15.10., déjà passée |
| AN | 15.12. |

## Banc
`src/modules/antraege/__tests__/a6-vorschuss-neue-faelligkeit-1223.test.js`.

## Revenir
Retirer la clé. Une échéance déjà écrite reste.
