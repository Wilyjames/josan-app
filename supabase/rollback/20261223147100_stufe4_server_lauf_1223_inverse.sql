-- Inverse de 20261223147100 : le job, puis les fonctions. Les ordres et ce qu'ils ont écrit restent (forme de l'app, « Rückgängig » compris).
do $do$
begin
  if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(text)') is not null
     and exists (select 1 from cron.job where jobname = 'stufe4-server-lauf') then
    perform cron.unschedule('stufe4-server-lauf');
  end if;
end $do$;
drop function if exists public.stufe4_lauf(timestamptz);
drop function if exists public.stufe4_ausfuehren(public.zwilling_auftraege, timestamptz);
drop function if exists public.stufe4_kv_schreiben(text, jsonb);
drop function if exists public.stufe4_faelle(timestamptz, text);
drop function if exists public.stufe4_liste(jsonb);
drop function if exists public.stufe4_zahl(jsonb);
