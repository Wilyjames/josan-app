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
**Ordre** : 01 → 02 → 03 → **05** → 04. `05 · 5.0` dit où vit `pg_stat_statements` (mesuré le 14.11 : schéma
`extensions`, 1.11), que `04 · 4.3` et `05 · 5.1/5.2` écrivent en dur ; si la réponse diffère, remplacer le
préfixe dans 04 et 05 avant de les jouer (avec `ON_ERROR_STOP=1` le fichier s'arrêterait — sans rien écrire,
la transaction est en lecture seule).

## Les gestes qui ÉCRIVENT (jamais un lot)
Le nom exact du rôle n'est pas écrit ici : le banc du kit (`kit-lecture-seule` ⑤) refuse ce littéral,
parce qu'il a la forme d'une clé de service. Il est écrit dans les migrations et dans la fiche du 42.
Les fonctions d'inventaire et de marquage ne sont pas dans ce kit : elles écrivent. Elles sont réservées à
**le rôle de service, ou `postgres`**, et c'est le coordinateur qui les appelle, staging d'abord :

| fonction | migration | ce qu'elle fait |
|---|---|---|
| `public.aufbewahrung_inventar()` | 150300 | relève les sauvegardes et les buckets (cron le 3 du mois) |
| `public.eventlog_kv_tage_archivieren(true)` | 150310 | copie les 121+ clés `state:eventlog_archiv_tag_*` hors d'app_state |
| `public.speicher_befund_markieren(true)` | 150320 | marque doublons, orphelins, `kv_auch_im_bucket` |
| `public.kv_familien_befund_markieren(true)` | 433760 | relève les familles de clés `app_state` |

Mesuré le 14.11 : sans un `grant execute` explicite au rôle de service, l'ACL d'une telle fonction vaut
`{postgres=X/postgres}` et **le rôle de service est refusé** — les droits par défaut ne l'accordent pas. Les
quatre l'accordent donc explicitement, dans la même forme gardée. `public`, `anon` et `authenticated` :
jamais. **0 DELETE** : on marque, on ne purge pas ; une purge est une décision du propriétaire.

Les corrections (train 42) naissent de ces mesures ; le SQL qui écrit passe par A.mig.
