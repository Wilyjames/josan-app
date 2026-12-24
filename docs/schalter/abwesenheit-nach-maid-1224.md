# Interrupteur `abwesenheit:nach_maid_1224` : l'absence appartient au numéro de la personne, pas à son nom

**Position par défaut : AUS.** Clé CLIENT et SERVEUR. Seul le texte `"an"` allume. Côté serveur, elle n'a d'effet qu'une fois posée la migration `20261224003500_abwesenheit_nach_maid_1224.sql`.

## Pour le Chef
Quand deux personnes portent le même nom, le congé de l'une n'annule plus la Schicht de l'autre. Et une demande faite avant un changement de nom compte encore.

## Règle
- La demande et la case du plan ont toutes deux un numéro connu : le numéro décide.
- Il en manque un, ou il n'a pas de fiche : le nom décide, comme hier.

Lieux : l'ouverture d'une semaine dans le Wochenplan, l'Abgleich du serveur toutes les 15 minutes (`abwesenheit:abgleich_server_1223`), et au serveur seulement les rappels « Schicht bestätigen ».

## Avant et après (personnes inventées, même nom, congé de A le 11.03)
| | Schicht confirmée de A | Schicht confirmée de B |
|---|---|---|
| AUS | annulée | annulée |
| AN | annulée | reste confirmée |

Une Schicht de 8 heures à 20 €/h : pour B, 160 € qui ne comptent pas tant que personne ne reconfirme (AUS) ; AN, elles comptent.
Une personne renommée, demande à l'ancien nom : AUS, sa Schicht reste confirmée ; AN, elle est annulée et l'Einsatzleitung est prévenue.

## Allumer
1. Poser la migration (staging, puis production). Clé absente : les mêmes lignes qu'hier.
2. Mettre la clé à `"an"`. Rien n'est recalculé en arrière : une confirmation déjà levée à tort se remet à la main.

## Banc
`src/modules/bestaetigung/__tests__/abwesend-nach-maid-1224.test.js` et `src/__tests__/c2-stufe4-1223/abwesenheit-nach-maid-1224-pglite.test.js`.

## Revenir
Retirer la clé. Complet : `supabase/rollback/20261224003500_abwesenheit_nach_maid_1224_inverse.sql`.
