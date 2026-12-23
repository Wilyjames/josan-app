-- C2-VITESSE-SERVEUR (23.12.2026) — LECTURE SEULE, à lancer par COORD2 en production. Rien n'écrit. Aucun nom, aucun montant rendu.

-- L1 · les tâches qui ont dérapé depuis le 20.12. (moyenne d'avant contre moyenne d'après)
with l as (
  select j.jobname, d.start_time >= timestamptz '2026-12-20 00:00+01' as neu, d.status,
         extract(epoch from d.end_time - d.start_time) as s
    from cron.job_run_details d join cron.job j using (jobid)
   where d.start_time >= timestamptz '2026-12-10 00:00+01' and d.end_time is not null)
select jobname, count(*) filter (where not neu) n_avant, round(avg(s) filter (where not neu)::numeric, 3) s_avant,
       count(*) filter (where neu) n_apres, round(avg(s) filter (where neu)::numeric, 3) s_apres, round(max(s) filter (where neu)::numeric, 1) s_max,
       count(*) filter (where neu and status <> 'succeeded') echecs, round(sum(s) filter (where neu)::numeric) s_total_apres
  from l group by jobname
 order by coalesce(avg(s) filter (where neu), 0) - coalesce(avg(s) filter (where not neu), 0) desc;

-- L2 · les tailles qui commandent waechter_uhr_ticken et le rappel horaire
select (select count(*) from public.notifications where zurueckgezogen_am is null and quelle_id like 'auto-terrain:%') cloches_rappel_ouvertes,
       (select count(*) from public.schicht_zeilen) lignes_plan, (select count(*) from public.schichten) schichten, (select count(*) from public.plan_wochen where deleted_at is null) semaines,
       (select count(*) from public.mitarbeiter) mitarbeiter, (select count(*) from public.ma_dokumente where deleted_at is null) pieces, (select count(*) from public.dokument_typen where aktiv) types,
       (select count(*) from public.app_state where key like 'plan:week:%') semaines_kv, (select sum(length(value)) from public.app_state where key like 'plan:week:%') octets_semaines_kv,
       (select length(value) from public.app_state where key = 'app:stammdaten') octets_stammdaten, (select uebernommen from public.waechter_uhr where id = 1) uebernommen;
explain (analyze, buffers, costs off) select count(public.ma_gesperrte_funktionen(id)) from public.mitarbeiter;
explain (analyze, buffers, costs off) select count(*) from public.mitarbeiter where public.ma_voraussetzung_offen(id);

-- L3 · le temps réel : tables publiées, écritures depuis la remise à zéro, abonnés en ce moment
select p.schemaname || '.' || p.tablename as tabelle, coalesce(s.n_tup_ins + s.n_tup_upd + s.n_tup_del, 0) ecritures, s.n_live_tup lignes, c.relreplident identite,
       (select count(*) from realtime.subscription r where r.entity = c.oid) abonnes
  from pg_publication_tables p join pg_class c on c.oid = format('%I.%I', p.schemaname, p.tablename)::regclass left join pg_stat_user_tables s on s.relid = c.oid
 where p.pubname = 'supabase_realtime' order by 2 desc;

-- L4 · mes migrations p2 à p10 et celles d'aujourd'hui : enregistrées ? (P12 n'a pas de migration : application seule)
select v.version, exists (select 1 from supabase_migrations.schema_migrations m where m.version = v.version) enregistree
  from unnest(array['20261222122000','20261222123000','20261222125000','20261222125100','20261222125200','20261222125300','20261222125400','20261222125500','20261223110000','20261223130000']) v(version);

-- L5 · les fonctions les plus chères depuis la dernière remise à zéro (texte coupé, aucun paramètre)
select calls, round(mean_exec_time::numeric, 1) ms, round(max_exec_time::numeric) ms_max, round((total_exec_time / 1000)::numeric) s_total, shared_blks_hit / greatest(calls, 1) blocs, left(regexp_replace(query, '\s+', ' ', 'g'), 140) q
  from extensions.pg_stat_statements order by total_exec_time desc limit 60;

-- L6 · state:dokumente : les lignes par pièce portent-elles la version en cours ? « faux » = chaque dokumente_ketten_der_ids déplie toute la liste
select a.version, octet_length(a.value) octets, public.dokumente_kopf_je_fiche(a.key, a.version, a.updated_at, octet_length(a.value)) is not null as koepfe_a_jour,
       exists (select 1 from public.dokumente_zeilen_stand z where z.key = a.key and z.version = a.version and z.am is not distinct from a.updated_at and z.laenge = octet_length(a.value)) as lignes_a_jour,
       (select s.veraltet from public.dokumente_blob_stand s where s.key = a.key) as blob_en_retard
  from public.app_state a where a.key = 'state:dokumente';

-- L7 · ce que kv_zeilen_lesen recompose : lignes et octets par clé (les 25 plus lourdes), et les clés les plus grosses de app_state
select schluessel, count(*) lignes, sum(pg_column_size(daten)) octets from public.kv_zeilen group by 1 order by 3 desc limit 25;
select key, octet_length(value) octets, version from public.app_state order by 2 desc nulls last limit 25;

-- L8 · APRÈS la pose de 20261223130000, 131000 (et une écriture de clé) et 132000 : relancer L1, puis L5 deux fois à 30 minutes d'écart.
--      La différence des deux L5 (calls, s_total) donne le vrai coût par appel ; la moyenne depuis le 22.10. ne le montre pas.
select value is not null as da, pg_column_compression(value) as kompression, pg_column_size(value) as octets from public.app_config where key = 'read_from';
