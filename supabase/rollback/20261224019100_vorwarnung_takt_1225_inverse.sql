-- Inverse de 20261224019100 : la tâche et sa fonction disparaissent ; les préavis écrits restent et se ferment comme avant (zwilling_tag_vorbei_schliessen).
do $cron$
begin
  if to_regprocedure('cron.unschedule(text)') is not null then
    if exists (select 1 from cron.job where jobname = 'zwilling-vorwarnung') then perform cron.unschedule('zwilling-vorwarnung'); end if;
  end if;
end $cron$;
drop function if exists public.zwilling_vorwarnung_takt(timestamptz);
