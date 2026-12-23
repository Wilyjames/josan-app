-- C2-VITESSE-SERVEUR (23.12.2026) — LECTURE pour COORD2, production. T2 et T3 finissent par un rollback. Des durées et des nombres, aucun contenu.

-- T1 · le tick et les deux tâches horaires depuis la pose de 11:58 : passages, moyenne, pire
select j.jobname, case when d.start_time >= '2026-12-23 11:58 Europe/Berlin'::timestamptz then 'après' else 'avant' end as quand, count(*) as n,
       round(avg(extract(epoch from d.end_time - d.start_time)) * 1000) as ms, round(max(extract(epoch from d.end_time - d.start_time)) * 1000) as pire
  from cron.job_run_details d join cron.job j using (jobid)
 where d.start_time > '2026-12-22 12:00 Europe/Berlin'::timestamptz and d.end_time is not null group by 1, 2 having avg(extract(epoch from d.end_time - d.start_time)) > 0.2 order by 4 desc;

-- T2 · le tick, étape par étape (à lancer entre deux ticks : minute 8 ou 9, 18 ou 19…)
begin;
set local statement_timeout = '120s'; set local lock_timeout = '3s';
create temp table mess (nr int generated always as identity, was text, ms numeric) on commit drop;
do $m$
declare t timestamptz; f text;
begin
  foreach f in array array['dokumente_ablauf_pruefen()', 'erinnerungen_verarbeiten()', 'event_log_partitionen_vorbereiten(3)', 'ks_beleg_mahnungen_fuehren()', 'uk_bedarf_fuehren()',
                           'aufgabe_eskalation_fuehren(now())', 'material_rueckgabe_fuehren(now())'] loop
    t := clock_timestamp();
    begin execute 'select public.' || f; exception when others then f := f || ' : erreur ' || sqlstate; end;
    insert into mess(was, ms) values (f, extract(epoch from clock_timestamp() - t) * 1000);
  end loop;
end $m$;
select was, round(ms) as ms from mess order by nr;
rollback;

-- T3 · fichiers orphelins et documents
begin;
set local statement_timeout = '120s'; set local lock_timeout = '3s';
create temp table mess (nr int generated always as identity, was text, ms numeric, n bigint) on commit drop;
do $m$
declare t timestamptz; k bigint; u uuid; ids text[];
begin
  t := clock_timestamp(); select count(*) into k from public.app_state a where a.key not like 'file:%' and a.value is not null and length(a.value) > 0;
  insert into mess(was, ms, n) values ('lire et décompresser toutes les valeurs hors fichiers', extract(epoch from clock_timestamp() - t) * 1000, k);
  t := clock_timestamp(); select count(*) into k from public.app_state a where a.key like 'state:eventlog_archiv%' and a.value is not null and length(a.value) > 0;
  insert into mess(was, ms, n) values ('dont les archives du journal', extract(epoch from clock_timestamp() - t) * 1000, k);
  t := clock_timestamp(); perform public.app_state_datei_waisen_berechnen();
  insert into mess(was, ms, n) values ('app_state_datei_waisen_berechnen', extract(epoch from clock_timestamp() - t) * 1000, (select count(*) from public.app_state where key like 'file:%'));
  select array_agg(id) into ids from (select id from public.dokumente_kopf_zeile where key = 'state:dokumente' order by pos desc limit 3) x;
  for u in (select id from public.profiles where drole = 'chefin' and coalesce(aktiv, true) limit 1) loop
    perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
    for i in 1..2 loop
      t := clock_timestamp(); select octet_length(public.dokumente_ketten_der_ids(ids)::text) into k;
      insert into mess(was, ms, n) values ('dokumente_ketten_der_ids, 3 documents, direction', extract(epoch from clock_timestamp() - t) * 1000, k);
    end loop;
  end loop;
  for u in (select id from public.profiles where role = 'mitarbeiter' and coalesce(aktiv, true) and mitarbeiter_id is not null limit 2) loop
    perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
    t := clock_timestamp(); select octet_length(public.dokumente_ketten_der_ids(ids)::text) into k;
    insert into mess(was, ms, n) values ('dokumente_ketten_der_ids, 3 documents, Mitarbeiter', extract(epoch from clock_timestamp() - t) * 1000, k);
    t := clock_timestamp(); select octet_length(public.dokumente_ma_koepfe_lesen()::text) into k;
    insert into mess(was, ms, n) values ('dokumente_ma_koepfe_lesen, Mitarbeiter', extract(epoch from clock_timestamp() - t) * 1000, k);
  end loop;
end $m$;
select was, round(ms) as ms, n from mess order by nr;
rollback;

-- T4 · fichiers orphelins, table par table : combien de temps pour relire les colonnes que la tâche parcourt (les 25 plus chères)
begin;
set local statement_timeout = '120s';
create temp table mess (was text, ms numeric, n bigint, octets bigint) on commit drop;
do $m$
declare t timestamptz; r record; k bigint; b bigint;
begin
  for r in select c.table_name, string_agg(format('coalesce(octet_length(x.%I::text || ''''), 0)', c.column_name), ' + ') as ausdruck
             from information_schema.columns c join information_schema.tables ta on ta.table_schema = c.table_schema and ta.table_name = c.table_name and ta.table_type = 'BASE TABLE'
            where c.table_schema = 'public' and c.table_name not in ('app_state', 'app_state_datei_waise', 'app_state_ma_dateiautor') and c.table_name not like 'event_log%'
              and (((c.table_name in (select trim(x) from public.kv_lese_quellen q, regexp_split_to_table(q.tabelle, '\+') x) or c.table_name = 'kv_zeilen')
                    and c.data_type in ('jsonb', 'json', 'text', 'character varying', 'ARRAY', 'uuid'))
                or (c.column_name ~* '(datei|file|foto|bild|beleg|anhang|scan|pdf|signatur)' and c.data_type in ('text', 'character varying', 'uuid', 'ARRAY', 'jsonb', 'json'))
                or (c.table_name like '%kv%' and c.data_type in ('jsonb', 'json', 'text', 'character varying')))
            group by c.table_name loop
    t := clock_timestamp(); execute format('select count(*), sum(%s) from public.%I x', r.ausdruck, r.table_name) into k, b;
    insert into mess values (r.table_name, extract(epoch from clock_timestamp() - t) * 1000, k, b);
  end loop;
end $m$;
select was, round(ms) as ms, n as lignes, octets from mess order by ms desc limit 25;
rollback;
