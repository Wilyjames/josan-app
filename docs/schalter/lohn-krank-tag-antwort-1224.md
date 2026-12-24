# Interrupteur `lohn:krank_tag_antwort_1224` : krank et Schicht le même jour, une réponse, un seul salaire (A6)

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
Quand une personne est déclarée malade et a une Schicht le même jour, l'app demande au constat ce qui est vrai, et ne paie plus deux fois le même jour ; aujourd'hui les deux sont payés jusqu'à ce que quelqu'un corrige.

Où : « Durchführung », sur la ligne de la personne. Trois réponses : « Hat gearbeitet », « Hat nicht gearbeitet », « Ist krank gegangen ».

## Règle (décision de COORD4 du 24.12., proposition d'A2-TERRAIN)
| Réponse | Schicht | Krank ce jour-là |
|---|---|---|
| aucune, Schicht constatée « durchgeführt » ou Ist-Zeit freigegeben | payée | payé (comme aujourd'hui), l'alerte du Prüfassistent reste et bloque la clôture |
| aucune, rien de constaté | pas encore payée (comme aujourd'hui) | payé |
| Hat gearbeitet | payée | pas payé |
| Hat nicht gearbeitet | pas payée | payé |
| Ist krank gegangen, Ist-Zeit freigegeben | heures faites | le reste de la Schicht prévue (8 h prévues, parti après 2 h : 2 h + 6 h) |
| Ist krank gegangen, sans Ist-Zeit | comme sans réponse | comme sans réponse |

- Le jour se juge en entier : avec deux Schichten, tant qu'une « Ist krank gegangen » attend son Ist-Zeit, tout reste comme sans réponse.
- Des Schichten répondues mais décomptées à 0 minute : Krank reste payé.
- La Krankmeldung n'est jamais réécrite : ses autres jours restent. La Verwaltung reçoit une cloche et juge si elle doit finir plus tôt.
- Une Schicht que la paie ne paie pas (pas confirmée, annulée) ne retire jamais le jour Krank.
- Le jour interrompu donne exactement les heures du jour fait en entier, une seule fois. Schicht prévue de 6 h et minimum de 8 heures au contrat : 2 h de travail + 6 h Krank ; sans ce minimum (Minijob, Büro, Sonderfall) : 2 h + 4 h. L'Aufstockung ne s'ajoute donc pas en plus ces jours-là, et le Stundenkonto reçoit le plan, comme un jour fait en entier. Heures nettes, pause enlevée.
- Parti à la fin prévue ou plus tard : aucun Krank, et le minimum de 8 heures vaut comme pour tout le monde.
- Une deuxième Schicht du même jour constatée « nicht durchgeführt, krank » est elle aussi payée comme Krank, pour ses heures prévues.
- Nachtschicht : le reste compte au jour où la Schicht commence. La Krankmeldung ne commence que le lendemain et l'Ist-Zeit s'arrête avant la fin prévue : l'app demande « Ist krank gegangen » ou « Schicht war früher zu Ende ».
- Le Lohn-Manager corrige par son décompte de la Schicht : les heures faites changent, le reste en Krank suit.
- Le contrat décide comme pour tout Krank : s'il ne paie pas Krank, le reste est écrit, sans argent.
- La fiche du mois montre deux lignes ce jour-là : la Schicht, et « Krank, Rest der Schicht ».
- Si la Krankmeldung est retirée après la réponse, le Prüfassistent le dit : le reste de la Schicht n'est pas payé, et le mois ne se clôt pas.
- Un mois clos ne change pas.

## Droits
Ceux du constat, rien de plus.

## Banc
`src/modules/durchfuehrung/__tests__/krank-tag-1224.test.jsx`.

## Revenir
Retirer la clé : les deux comptent de nouveau, les réponses restent écrites.
