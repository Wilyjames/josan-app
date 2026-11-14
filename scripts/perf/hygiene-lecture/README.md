# H10 · kit de mesure de l'hygiène de la base (lecture seule)

Préparé par la fenêtre PERF (train 40). **Aucun lot ne le joue.** M4 le joue
lui-même, staging d'abord, avec le rôle postgres, et garde la sortie.

Chaque fichier : `begin transaction read only` + `statement_timeout 15s` +
`lock_timeout 2s` + `rollback`. Aucune valeur métier n'est lue (tailles, comptes,
statistiques, texte normalisé de pg_stat_statements).

| fichier | points H10 |
|---|---|
| 01-tailles-retention.sql | rétention ~47 Mo, state:msgs qui grossit, buckets |
| 02-stockage-double.sql | stockage en double (file:/foto:) |
| 03-index.sql | index role_permissions, index jamais utilisés |
| 04-annulations-temp-schema.sql | 17 600 rollbacks/jour, fichiers temporaires, 95 rechargements de schéma |
| 05-pgss-cron-plan.sql | pg_stat_statements, relevés cron, le plan relit la semaine |

Jouer : `psql "$URL" -X -v ON_ERROR_STOP=1 -f <fichier>` (URL jamais écrite ici).
Les corrections (train 42) naîtront de ces mesures ; le SQL qui écrit passe par A.mig.
