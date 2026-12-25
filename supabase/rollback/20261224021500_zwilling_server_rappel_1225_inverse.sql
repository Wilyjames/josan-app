-- Inverse de 20261224021500 : le passage s'arrête, l'app reste seule à faire ces deux rappels. Les ordres et les cloches déjà faits restent.
do $do$ begin
  if to_regprocedure('cron.unschedule(text)') is not null and exists (select 1 from cron.job where jobname = 'zwilling-server-rappel') then perform cron.unschedule('zwilling-server-rappel'); end if;
end $do$;
drop function if exists public.zwilling_server_rappel(timestamptz);
drop function if exists public.zwilling_rappel_anforderung(text);
drop function if exists public.zwilling_rappel_dokumente(text, jsonb, jsonb);
drop function if exists public.zwilling_rappel_faelle(timestamptz, text);
