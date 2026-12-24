-- Z1, lecture n° 12 (24.12.2026, 18:00), pour COORD. LECTURE SEULE : des noms de fonctions, des nombres, des durées. Résultat dans Z1-LECTURE-12-ERGEBNIS.txt.
-- « Avant » existe déjà : B1 de SRV2, 24.12. 16:32 (prets/SRV2-ATTENTE-lecture-prod.txt), avant le train 26. Je soustrais.

-- A · toutes les fonctions appelées par l'app (la même demande que B1 de SRV2) : une fois maintenant, une fois une heure après la pose de 007500 et 008000
select now() as lu_le, coalesce((regexp_match(query, '"?public"?\."?([a-z0-9_]+)"?\s*\('))[1], left(regexp_replace(query, '\s+', ' ', 'g'), 60)) as quoi,
       sum(calls) as appels, round(sum(total_exec_time)) as total_ms, round(max(max_exec_time)) as pire_ms, round(sum(temp_blks_written) * 8 / 1024.0) as mo_temp
  from pg_stat_statements where dbid = (select oid from pg_database where datname = current_database()) and userid::regrole::text in ('authenticated', 'service_role', 'anon', 'authenticator')
 group by 2 order by 4 desc limit 120;

-- B · app_state et event_log lus en direct, par forme de demande (sans aucune valeur : $1, $2)
select calls, round(total_exec_time) total_ms, round(mean_exec_time::numeric, 1) ms, round(max_exec_time) pire, rows, left(regexp_replace(query, '\s+', ' ', 'g'), 420) q
  from pg_stat_statements where query ~ 'FROM "public"."(app_state|event_log)"' order by total_exec_time desc limit 20;

-- C · le JOURNAL DE L'ACCÈS (même chemin que Z3-LECTURE-F1, partie 3), deux périodes : 24.12. de 08:00 à 17:00, puis de 17:20 à maintenant (heure de Berlin).
--   Par chemin : nombre, moyenne et 95 % de origin_time, et la somme de response.headers.content_length si elle est là. Les 25 premiers par nombre × moyenne.
