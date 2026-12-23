-- SRV3-GRUND (23.12.2026) — LECTURE SEULE, à lancer par COORD2 en production (rôle postgres). Rien n'écrit.
-- Aucun nom, aucune valeur : des tailles, des nombres, des durées. Me rendre le résultat tel quel.

-- G1 · la sauvegarde : les 10 dernières photos, ce qu'elles ne prennent pas, et la preuve R2
select art, to_char(erstellt_am, 'YYYY-MM-DD HH24:MI') am, pg_size_pretty(gewicht_bytes) poids, ausgelassen, geleert_am is not null videe, r2_geprueft_am is not null prouvee_r2
  from public.sicherungen order by erstellt_am desc limit 10;
select count(*) photos, count(*) filter (where r2_geprueft_am is not null) prouvees_r2, max(r2_geprueft_am) derniere_preuve_r2 from public.sicherungen;
select split_part(key, ':', 1) famille, count(*) cles, pg_size_pretty(sum(octet_length(value))) texte, pg_size_pretty(sum(pg_column_size(value))::bigint) garde from public.app_state group by 1 order by sum(octet_length(value)) desc nulls last;

-- G2 · le temps réel AUJOURD'HUI (le total « depuis le 22.10 » mélange avant et après les corrections de novembre)
--      à lancer deux fois à 10 minutes d'écart : la différence donne le coût d'aujourd'hui
select now(), calls, round(total_exec_time / 1000) s, round(mean_exec_time::numeric, 2) ms, round(max_exec_time::numeric) pire, rows, left(regexp_replace(query, '\s+', ' ', 'g'), 90) q
  from extensions.pg_stat_statements where query ilike '%list_changes%' or query ilike '%realtime.%' order by total_exec_time desc limit 8;
select pg_current_wal_lsn() wal, pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), '0/0')) wal_total;
select slot_name, plugin, active, pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), confirmed_flush_lsn)) retard from pg_replication_slots;
select tablename from pg_publication_tables where pubname = 'supabase_realtime';
select entity::text, claims_role::text, count(*) abonnements from realtime.subscription group by 1, 2 order by 3 desc;
select count(*) signaux, count(*) filter (where updated_at > now() - interval '24 hours') bouges_24h from public.app_state_signal;

-- G3 · qui remplit le journal d'écriture (WAL)
select calls, pg_size_pretty(wal_bytes::numeric) wal, round(total_exec_time / 1000) s, left(regexp_replace(query, '\s+', ' ', 'g'), 90) q
  from extensions.pg_stat_statements order by wal_bytes desc limit 15;

-- G4 · les tâches de fond sur 3 jours
select j.jobname, j.schedule, j.active, count(*) passages, count(*) filter (where d.status <> 'succeeded') echecs,
       round(avg(extract(epoch from d.end_time - d.start_time))::numeric, 2) moyenne_s, round(max(extract(epoch from d.end_time - d.start_time))::numeric, 1) pire_s,
       round(sum(extract(epoch from d.end_time - d.start_time))::numeric) total_s
  from cron.job j left join cron.job_run_details d using (jobid) group by 1, 2, 3 order by total_s desc nulls last;

-- G5 · les 40 plus grosses tables, et ce qui grossit
select c.relname, k.klasse, s.n_live_tup lignes, s.n_dead_tup mortes, pg_size_pretty(pg_total_relation_size(c.oid)) total, pg_size_pretty(pg_indexes_size(c.oid)) index,
       s.n_tup_ins ajouts, s.n_tup_upd maj, s.n_tup_del retraits, s.last_autovacuum::date vide_le
  from pg_class c join pg_namespace n on n.oid = c.relnamespace left join pg_stat_user_tables s on s.relid = c.oid left join public.tabellen_klassen k on k.tabelle = c.relname
 where n.nspname = 'public' and c.relkind in ('r', 'p') order by pg_total_relation_size(c.oid) desc limit 40;
select pg_size_pretty(pg_database_size(current_database())) base, (select stats_reset from pg_stat_database where datname = current_database()) compteurs_depuis;

-- G6 · les tables que ni le code, ni une fonction, ni une vue ne nomme (candidates « mortes ») : vides ou non ?
select relname, n_live_tup lignes, n_tup_ins ajouts, coalesce(seq_scan, 0) + coalesce(idx_scan, 0) lectures, pg_size_pretty(pg_total_relation_size(relid)) taille from pg_stat_user_tables
 where schemaname = 'public' and relname = any (string_to_array('alt_ablaeufe_weg_sicherung,audit_b_konv_woche_tag_alt,audit_b_ueberhang,audit_g3b_versionen_zukunft_backup,audit_g6_nz_sicherung_20261104,barem_gewichte,baustellen_hinweise,bericht_anlagen,datencenter_ansicht,datencenter_dokument_overlay,distanz_matrix,dokumentation_gliederung,dokumentation_schwellen,fahrzeug_versicherungen,finanz_ausgaben,kostenmodell_saetze,kraftstoff_belegverluste,kraftstoff_lohnabzuege,kraftstoff_nachrichten,kraftstoff_rueckzahlungen,kraftstoff_tageskosten,kunden_katalog_preise,kv_zeilen_spur,ln_postfach_abschluesse,monatsabschluss_kennzahlen,monatsabschluss_verlauf,nachtrag_dateien,projekt_anummern,projekt_baustellen,projekt_preise,projekt_soll_material,projekt_soll_stunden,rechnung_handzuordnungen,statistik_eigene_kosten,statistik_kosten_aufteilung,statistik_kostenmodell,statistik_wirtschaftsregeln,steuerfall_antworten,todo_dateien,todo_mitwirkende,todo_nachrichten,todo_status_verlauf,todo_unteraufgaben,unterkunft_belegungen,unterkunft_zahlungseingaenge,vernetzung_kettenende,whatsapp_rueckmeldungen_17_07,wiederherstellung_abbrueche,wochen_abschluesse,wochen_abschluss_verlauf,zwilling_auto_max_d1_vorher,zwilling_auto_max_katalog_vorher,zwilling_auto_max_nachzug_vorher,zwilling_auto_max_p6_vorher,zwilling_auto_max_vorher,zwilling_projekte_deckel_vorher', ',')) order by n_live_tup desc, 1;

-- G7 · index jamais lus depuis la remise à zéro des compteurs (hors clés uniques), les plus gros
select i.relname tabelle, i.indexrelname index, pg_size_pretty(pg_relation_size(i.indexrelid)) taille from pg_stat_user_indexes i join pg_index x on x.indexrelid = i.indexrelid
 where i.schemaname = 'public' and i.idx_scan = 0 and not x.indisunique order by pg_relation_size(i.indexrelid) desc limit 25;
-- G8 · grandes tables lues en entier : un index y manquerait-il ?
select relname, n_live_tup lignes, seq_scan, seq_tup_read / greatest(seq_scan, 1) lignes_par_lecture, idx_scan from pg_stat_user_tables
 where schemaname = 'public' and n_live_tup > 2000 and seq_scan > 100 order by seq_tup_read desc limit 20;

-- G9 · les corps que mes migrations attendent
select proname, md5(replace(prosrc, E'\r', '')) from pg_proc where pronamespace = 'public'::regnamespace
   and proname in ('dok_ablauf_ma_soll', 'dok_ablauf_ma_glocken', 'sicherung_taeglich', 'sicherung_export_tabellen', 'app_state_datei_waisen_berechnen') order by 1;
-- attendu : dok_ablauf_ma_soll 35145a3ce6f4033254fa5e8b851bacb8 · dok_ablauf_ma_glocken 93c264e3334d221173e0f1b3a4c8e204 (sinon 651000 avertit et ne change rien)
--           sicherung_taeglich 5f1b6597a7f392920568b1f20800fed6 · sicherung_export_tabellen 19c3f41f815ff2851596a698a5b64970 · app_state_datei_waisen_berechnen d5ec983c101b5d496ad804e095349abd
