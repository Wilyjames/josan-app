-- SRV2, audit du serveur (24.12.2026) : LECTURE SEULE, pour COORD. Aucune donnée : des noms de fonctions, des nombres, des durées.
-- Je soustrais la lecture de ce matin (05:22 et 05:33) : il reste ce qui se passe AUJOURD'HUI, pas depuis le 22.10.
-- Résultat attendu dans prets/SRV2-AUDIT-lecture-prod.txt . Une fois suffit ; une deuxième fois lundi vers 11 h donnerait un jour normal.

-- A0
select now() as lu_le, stats_reset, pg_current_wal_lsn() as wal from pg_stat_statements_info;

-- A1 : V1, l'interrogation du temps réel, et ce que l'écoute coûte
select sum(calls) as appels, round(sum(total_exec_time)) as total_ms, round(sum(wal_bytes) / 1e6) as wal_mo
  from pg_stat_statements s where query like 'SELECT wal->>%' or query like '%list_changes%';
select s.entity::text as "table", count(*) as abonnements, count(distinct s.claims ->> 'sub') as comptes from realtime.subscription s group by 1;

-- A2 : les fonctions du tableau V2 et celles que mes lots touchent
select f as fonction, sum(calls) as appels, round(sum(total_exec_time)) as total_ms, round((sum(total_exec_time) / nullif(sum(calls), 0))::numeric, 1) as moyenne_ms, round(sum(wal_bytes) / 1e6, 1) as wal_mo
  from (select s.calls, s.total_exec_time, s.wal_bytes, (regexp_match(s.query, '"?public"?\."?([a-z0-9_]+)"?\s*\('))[1] as f
          from pg_stat_statements s where s.dbid = (select oid from pg_database where datname = current_database())) x
 where f in ('netz_zwilling_verlauf', 'dokument_version_archivieren', 'netz_eskalation_lesen', 'dokumente_ketten_der_ids', 'zwilling_regler_lesen', 'zwilling_mein_zwilling_spiegeln',
             'dokument_setzen', 'tagesbericht_vertretungsplan', 'planspiel_buendel_lesen_1223', 'app_state_eigen_schreiben', 'app_state_eigen_schreiben_zeile', 'app_state_eigen_lesen',
             'app_state_eigen_viele_lesen', 'zwilling_fakten_lesen', 'zwilling_fakten_melden', 'zwilling_katalog_stand', 'waechter_uhr_ticken')
 group by f order by 3 desc;

-- A3 : qui remplit le journal (ce que l'interrogation du temps réel doit relire)
select round(sum(wal_bytes) / 1e6) as wal_mo, sum(calls) as appels, coalesce((regexp_match(query, '"?public"?\."?([a-z0-9_]+)"?\s*\('))[1], left(regexp_replace(query, '\s+', ' ', 'g'), 70)) as quoi
  from pg_stat_statements where dbid = (select oid from pg_database where datname = current_database()) group by 3 order by 1 desc nulls last limit 20;

-- A4 : combien de pas d'Abläufe attendent (le miroir du Netz en dépend), et les listes les plus grosses : des nombres seulement
select quelle, count(*) filter (where offen) as ouverts, count(*) as lignes from public.zwilling_fakten group by 1 order by 1;
select key, octet_length(value) as octets from public.app_state where key in ('state:msgs', 'state:dokumente', 'state:ketten', 'state:koordination') order by 2 desc;
