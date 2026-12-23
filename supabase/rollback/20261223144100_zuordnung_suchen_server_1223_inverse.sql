-- Inverse de 20261223144100. La table zuordnung_suche_1223 et les propositions déjà posées restent (aucune donnée supprimée).
do $job$
begin
  if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(text)') is not null
     and exists (select 1 from cron.job where jobname = 'zuordnung-suchen') then
    perform cron.unschedule('zuordnung-suchen');
  end if;
end
$job$;
drop function if exists public.zuordnung_suchen_1223(int);
drop function if exists public.zuordnung_kandidaten_1223(int);
drop function if exists public.zuordnung_wort_1223(text);
