-- SRV2 (24.12.2026, 16:40) : LECTURE SEULE, pour COORD. Aucune donnée : des noms de fonctions, des nombres, des durées.
-- But : séparer le temps d'AVANT les corrections (posées le 24.12. à 01:44 et après) du temps d'aujourd'hui, et voir si des demandes attendent une connexion.
-- Résultat attendu dans prets/SRV2-ATTENTE-lecture-prod.txt . B1 et B2 : une fois maintenant, une fois une heure plus tard (je soustrais).

-- B1 : toutes les fonctions appelées par l'app, nombre et temps DANS la base
select now() as lu_le, coalesce((regexp_match(query, '"?public"?\."?([a-z0-9_]+)"?\s*\('))[1], left(regexp_replace(query, '\s+', ' ', 'g'), 60)) as quoi,
       sum(calls) as appels, round(sum(total_exec_time)) as total_ms, round(max(max_exec_time)) as pire_ms, round(sum(total_plan_time)) as plan_ms
  from pg_stat_statements where dbid = (select oid from pg_database where datname = current_database()) and userid::regrole::text in ('authenticated', 'service_role', 'anon', 'authenticator')
 group by 2 order by 4 desc limit 120;

-- B2 : les connexions de l'app et la taille du serveur
select usename, application_name, state, count(*), min(backend_start) as plus_ancienne from pg_stat_activity where datname = current_database() group by 1, 2, 3 order by 4 desc;
select name, setting, unit from pg_settings where name in ('max_connections', 'shared_buffers', 'work_mem', 'max_parallel_workers', 'effective_cache_size', 'jit', 'track_functions');
select rolname, rolconfig from pg_roles where rolname in ('authenticator', 'authenticated');

-- B3 : le JOURNAL DE L'ACCÈS (pas dans la base ; le même chemin que Z3-LECTURE-F1, partie 3), en deux périodes : du 23.12. 16:00 au 24.12. 01:44, puis depuis le 24.12. 06:00 (heure de Berlin).
--   Par chemin : nombre, moyenne et 95 % de origin_time. Chemins : rpc/netz_zwilling_verlauf, rpc/planspiel_fassung et planspiel_fassung, rpc/planspiel_buendel_lesen_1223, rpc/tagesbericht_vertretungsplan,
--   rpc/hat_recht_fuer, rpc/kv_tabellen_lesen, rpc/kv_tabellen_lesen_versioniert, rpc/zwilling_regler_lesen, rpc/tagesbericht_team, rpc/zwilling_auftraege_lesen, rpc/zwilling_autonomie_lesen.
--   Et une fois, pour rpc/hat_recht_fuer seule : le nombre par heure et la moyenne. Elle coûte 1 ms dans la base ; ce qu'elle prend en plus est l'attente que je cherche.
