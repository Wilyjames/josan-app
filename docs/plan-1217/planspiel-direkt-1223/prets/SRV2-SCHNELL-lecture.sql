-- SRV2-SCHNELL (23.12.2026) — LECTURE SEULE, à lancer par COORD2 en production AVANT la pose, puis une heure et un jour APRÈS.
-- Rien n'écrit. Aucun nom, aucune valeur : des tailles, des nombres, des durées.

-- S1 · les corps que mes migrations attendent (un md5 différent = la migration avertit et laisse cette fonction telle quelle : me le dire)
select p.proname, l.lanname, md5(replace(p.prosrc, E'\r', '')) from pg_proc p join pg_language l on l.oid = p.prolang
 where p.pronamespace = 'public'::regnamespace and p.proname in ('app_state_lesbar', 'app_state_lese_urteil', 'kv_zeilen_lesen', 'kvl_zusammensetzen',
   'kv_zeilen_domaene', 'zwilling_fakten_melden', 'verlauf_direkt_verdeckt', 'zwilling_hp_traeger') order by 1;
-- attendu : app_state_lesbar 7f51a67bcbc40ebdf5ae85341c5338ed · app_state_lese_urteil 644d52d6a30dad5395cdca7d579ec114
--   kv_zeilen_domaene, kv_zeilen_lesen, kvl_zusammensetzen : la garde de 20261223622000 les vérifie elle-même (sinon : avertissement, fonction laissée telle quelle)
--   verlauf_direkt_verdeckt cfc163f5dd4675d2bdcb58e91bd2896d · zwilling_fakten_melden 5b1a697cf2589d9c47f577598d2ee7f7 · zwilling_hp_traeger 8d65210297cc89c583eb57b69cef5186

-- S2 · les tailles qui commandent ces lectures
select (select pg_column_size(value) from public.app_config where key = 'read_from') carte_gardee, (select octet_length(value::text) from public.app_config where key = 'read_from') carte_texte,
       (select count(*) from public.zwilling_fakten) faits, (select count(*) from public.zwilling_fakten where offen) faits_ouverts, (select count(*) from public.schicht_zeilen) lignes_plan,
       (select octet_length(value) from public.app_state where key = 'state:ketten') octets_ketten, (select octet_length(value) from public.app_state where key = 'state:koordination') octets_koordination,
       (select count(*) from public.netz_motor_aktionen) actions, (select count(*) from public.netz_motor_vorgaenge) vorgaenge, (select count(*) from public.tagesbericht_netz_vorschlaege) vorschlaege;
select schluessel, count(*) lignes, pg_size_pretty(sum(pg_column_size(daten))) taille from public.kv_zeilen group by 1 order by sum(pg_column_size(daten)) desc nulls last limit 12;

-- S2b · les portes, et la taille de ce que lisent les fonctions du Netz (des nombres, aucun nom)
select tuer, scharf from public.app_state_c15_schalter order by 1;
select (select count(*) from public.tagesbericht_ablaeufe where archiviert_am is null) ablaeufe, (select count(*) from public.netz_schutz_klassen) klassen,
       (select count(distinct (ablauf_id, nr, quelle)) from public.tagesbericht_netz_vorschlaege where erstellt_am > now() - interval '28 days') sujets_vorschlaege,
       (select count(distinct (ablauf_id, nr, signal)) from public.netz_motor_vorgaenge) sujets_vorgaenge, (select count(distinct (ablauf_id, nr, signal)) from public.netz_motor_aktionen) sujets_aktionen;

-- S3 · le temps passé DANS la base (à comparer aux 212 / 905 ms vus par l'API : la différence est de l'attente, pas du calcul)
select calls, round(mean_exec_time::numeric, 1) ms, round(stddev_exec_time::numeric, 1) ecart, round(max_exec_time::numeric) pire, shared_blks_hit / greatest(calls, 1) blocs,
       shared_blks_read / greatest(calls, 1) blocs_disque, left(regexp_replace(query, '\s+', ' ', 'g'), 110) q
  from extensions.pg_stat_statements
 where query ~* '(plan_wochen_lesen|zwilling_fakten_lesen|zwilling_fakten_melden|kv_zeilen_lesen|kv_tabellen_lesen|netz_zwilling_verlauf|netz_eskalation_lesen|planspiel_lese_sicht|netz_automatik_heute|netz_dossier_profil_lesen|zwilling_autonomie_lesen|ereignisse_plan)'
 order by total_exec_time desc limit 25;

-- S4 · le bassin et les réglages
select name, setting, unit from pg_settings where name in ('max_connections', 'work_mem', 'shared_buffers', 'effective_cache_size', 'jit', 'max_parallel_workers_per_gather', 'server_version');
select usename, application_name, state, count(*), max(now() - backend_start) plus_vieille, min(now() - backend_start) plus_jeune from pg_stat_activity where datname = current_database() group by 1, 2, 3 order by 4 desc;
