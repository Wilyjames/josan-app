-- Inverse de 20261224021600 : ces quatre sortes ne se ferment plus que par une personne. Les faits déjà fermés restent fermés, avec leur raison.
do $do$ begin
  if to_regprocedure('cron.unschedule(text)') is not null and exists (select 1 from cron.job where jobname = 'zwilling-ereignis-ende') then perform cron.unschedule('zwilling-ereignis-ende'); end if;
end $do$;
drop function if exists public.zwilling_ereignis_ende_1225(timestamptz);
