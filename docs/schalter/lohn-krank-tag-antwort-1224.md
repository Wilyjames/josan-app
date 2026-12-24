# Interrupteur `lohn:krank_tag_antwort_1224` : krank et Schicht le même jour, une réponse, un seul salaire (A6)

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
Quand une personne est déclarée malade et a une Schicht le même jour, l'app demande au constat ce qui est vrai, et ne paie plus deux fois le même jour ; aujourd'hui les deux sont payés jusqu'à ce que quelqu'un corrige.

Où : « Durchführung », sur la ligne de la personne. L'alerte « Abwesend und trotzdem Stunden » ouvre la semaine de ce jour, et la ligne se voit dans « Nur offene » jusqu'à la réponse. Trois réponses : « Hat gearbeitet », « Hat nicht gearbeitet », « Ist krank gegangen ».

## Règle (décision de COORD4 du 24.12., proposition d'A2-TERRAIN)
| Réponse | Schicht | Krank ce jour-là |
|---|---|---|
| aucune, Schicht constatée « durchgeführt » ou Ist-Zeit freigegeben | payée | **pas payé** : jamais deux fois le même jour ; l'alerte du Prüfassistent reste et bloque la clôture, la fiche du mois dit « Krank, noch nicht geklärt » |
| aucune, rien de constaté | pas encore payée (comme aujourd'hui) | payé |
| Hat gearbeitet | payée | pas payé |
| Hat nicht gearbeitet | pas payée | payé |
| Ist krank gegangen, Ist-Zeit freigegeben | heures faites | le reste de la Schicht prévue (8 h prévues, parti après 2 h : 2 h + 6 h) |
| Ist krank gegangen, sans Ist-Zeit | payée en entier | pas payé, l'alerte reste |

- Le jour se juge en entier : avec deux Schichten, tant qu'une « Ist krank gegangen » attend son Ist-Zeit, elle compte entière, Krank ne compte pas, et l'alerte reste.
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
- Un Krank d'un seul jour, sans autre absence dans le mois : l'alerte reste aussi, et le mois ne se clôt pas avant la réponse.
- Une Schicht répondue « Hat gearbeitet » ou « Ist krank gegangen » reste confirmée et payée : ouvrir le Wochenplan ne la remet plus sur « noch unsicher » et ne crée plus de Planungs-Fall. Si les réponses ne se lisent pas, rien n'est touché. Le serveur ne touche que les Schichten pas encore commencées.
- L'ordre inverse : la Schicht est déjà « noch unsicher » quand la réponse arrive. Qui a le droit « Bestätigungen (stellvertretend) » la confirme avec sa réponse, par la même porte et la même trace que dans « Bestätigungen » (motif, source, nom) ; l'écran le dit avant. Sans ce droit, elle n'est pas payée tant que l'Einsatzleitung ne la confirme pas ; la ligne le dit (« Wird bezahlt, sobald die Einsatzleitung die Schicht bestätigt. Bis dahin zählt Krank. »). Une Schicht refusée par la personne garde « Ablehnung korrigieren ».
- Un mois clos ne change pas.

## Zuschläge et week-end : ce que l'app paie aujourd'hui (mesuré, rien changé)
Un jour Krank entier ne reçoit **aucun** Zuschlag, et le reste d'une Schicht interrompue non plus : les deux font pareil. Trois cas possibles avec les règles standard. Mesure avec des données inventées, 20 € l'heure, Vollzeit :

| Cas | Zuschläge, Schicht faite en entier | Zuschläge, partie malade | Zuschläge, jour Krank entier |
|---|---|---|---|
| Nachtschicht 22:00-06:00 (25 %), partie à 01:00 | 87,50 € | 65,00 € | 0 € |
| Feiertag 08:00-16:00 (125 %), partie à 10:00 | 187,50 € | 50,00 € | 0 € |
| Dimanche 08:00-16:00 (50 %), partie à 10:00 | 75,00 € | 20,00 € | 0 € |

Une règle ajoutée par le Lohn-Manager (samedi, Überstunden) suit le même chemin.

**Différence sur un samedi ou un dimanche prévu** : le jour Krank entier n'y est pas payé du tout (0 h), tant que `zeit:zf_mineurs` est éteinte (clé verrouillée). Le reste d'une Schicht commencée ce jour-là, lui, est payé.

Nombre de cas réels depuis le 01.11. : à demander à COORD2, en lecture seule, avec `docs/schalter/lohn-krank-zuschlaege-zaehlen-1224.sql` (des nombres, aucun nom).

Ces montants peuvent être dus (§ 4 EFZG, à confirmer par le Lohnbüro). Décision du Chef.

## Droits
Ceux du constat, rien de plus. La confirmation qui suit demande le droit « Bestätigungen (stellvertretend) », celui d'aujourd'hui.

## Banc
`src/modules/durchfuehrung/__tests__/krank-tag-1224.test.jsx`, `src/modules/bestaetigung/__tests__/krank-antwort-bleibt-1224.test.js`.

## Revenir
Retirer la clé : les deux comptent de nouveau, les réponses restent écrites.
