-- Zurück zu vorher : die Summe entsteht wieder nur am Schirm. `state:lohnkosten` bleibt, wie sie zuletzt war.
do $$ begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then perform cron.unschedule(jobname) from cron.job where jobname = 'lohnkosten-server'; end if;
end $$;
drop function if exists public.lohnkosten_server_ticken(), public.lohnkosten_server_faellig(timestamptz), public.lohnkosten_server_quellen(text), public.lohnkosten_server_wochen(text[]),
  public.lohnkosten_server_ablegen(text, jsonb, text, text, int), public.lohnkosten_server_fehler(text, text), public.lohnkosten_server_stand_plan(text), public.lohnkosten_server_stand_quellen(),
  public.lohnkosten_server_monate_soll(date), public.lohnkosten_server_schluessel(), public.lohnkosten_server_montag(date, text);
drop table if exists public.lohnkosten_server_monate, public.lohnkosten_server_uhr;
delete from public.tabellen_klassen where tabelle in ('lohnkosten_server_uhr', 'lohnkosten_server_monate');
