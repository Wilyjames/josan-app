-- Inverse de 20261224005700_server_selbstheilung_1224 (jamais jouée d'office). La clé server:selbstheilung_1224 sur « aus » suffit à tout arrêter.
do $job$
begin
  if to_regclass('cron.job') is not null then
    if exists (select 1 from cron.job where jobname = 'server-heilung-waechter') then perform cron.unschedule('server-heilung-waechter'); end if;
    if exists (select 1 from cron.job where jobname = 'server-heilung-lauf') then perform cron.unschedule('server-heilung-lauf'); end if;
  end if;
end
$job$;
drop function if exists public.server_heilung_lesen();
drop function if exists public.server_heilung_lauf();
drop function if exists public.server_heilung_waechter(timestamptz);
drop function if exists public.server_heilung_pause(int);
drop function if exists public.server_heilung_jetzt(text, timestamptz, boolean, timestamptz);
drop function if exists public.server_heilung_erlaubt(text, text);
drop function if exists public.server_takt(text, timestamptz, boolean);
drop function if exists public.server_takt_feld(text, int, int);
drop table if exists public.server_heilung_fall;
drop table if exists public.server_heilung_stand;
drop table if exists public.server_heilung_puls;
drop function if exists public.server_heilung_an();
