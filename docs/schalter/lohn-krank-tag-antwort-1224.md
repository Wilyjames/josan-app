# Interrupteur `lohn:krank_tag_antwort_1224` : krank et Schicht le même jour, une réponse, un seul salaire (A6)

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
Quand une personne est déclarée malade et a une Schicht le même jour, l'app demande au constat ce qui est vrai, et ne paie plus que l'un des deux ; aujourd'hui les deux sont payés jusqu'à ce que quelqu'un corrige.

Où : « Durchführung », sur la ligne de la personne. Trois réponses : « Hat gearbeitet », « Hat nicht gearbeitet », « Ist krank gegangen ».

## Règle (décision de COORD4 du 24.12., proposition d'A2-TERRAIN)
| Réponse | Schicht | Krank ce jour-là |
|---|---|---|
| aucune, Schicht constatée « durchgeführt » ou Ist-Zeit freigegeben | payée | payé (comme aujourd'hui), l'alerte du Prüfassistent reste et bloque la clôture |
| aucune, rien de constaté | pas encore payée (comme aujourd'hui) | payé |
| Hat gearbeitet | payée | pas payé |
| Hat nicht gearbeitet | pas payée | payé |
| Ist krank gegangen, Ist-Zeit freigegeben | heures faites | pas payé |
| Ist krank gegangen, sans Ist-Zeit | comme sans réponse | comme sans réponse |

- Le jour se juge en entier : avec deux Schichten, tant qu'une « Ist krank gegangen » attend son Ist-Zeit, tout reste comme sans réponse.
- Des Schichten répondues mais décomptées à 0 minute : Krank reste payé.
- La Krankmeldung n'est jamais réécrite : ses autres jours restent. La Verwaltung reçoit une cloche et juge si elle doit finir plus tôt.
- Une Schicht que la paie ne paie pas (pas confirmée, annulée) ne retire jamais le jour Krank.
- Le minimum de 8 heures par jour reste celui d'aujourd'hui, aussi pour qui part malade.
- Un mois clos ne change pas.

## Droits
Ceux du constat, rien de plus.

## Banc
`src/modules/durchfuehrung/__tests__/krank-tag-1224.test.jsx`.

## Revenir
Retirer la clé : les deux comptent de nouveau, les réponses restent écrites.
