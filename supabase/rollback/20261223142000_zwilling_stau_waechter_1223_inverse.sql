-- Inverse de 20261223142000. La table zwilling_stau_tage reste (aucune donnée supprimée).
do $job$
begin
  if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(text)') is not null
     and exists (select 1 from cron.job where jobname = 'zwilling-stau-waechter') then
    perform cron.unschedule('zwilling-stau-waechter');
  end if;
end
$job$;
drop function if exists public.zwilling_stau_ticken(timestamptz);
drop function if exists public.zwilling_stau_aufraeumen(timestamptz);
drop function if exists public.zwilling_stau_lesen();
drop function if exists public.zwilling_stau_rechnen(timestamptz);
drop function if exists public.zwilling_stau_glocken_inaktiv();
