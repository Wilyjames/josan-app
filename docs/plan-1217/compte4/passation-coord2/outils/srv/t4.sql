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

