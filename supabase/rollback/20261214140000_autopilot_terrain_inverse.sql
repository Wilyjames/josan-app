-- INVERSE de 20261214140000_autopilot_terrain.sql (AUTO-TERRAIN, 14.12.2026) — sans effacement.
-- ① le Takt est désarmé ; ② la garde des clés rend toujours false : le lauf rend { "aus": true } sans rien écrire,
-- Einspruch et lecture rendent 55000 ; ③ le journal et ses lignes restent (Spur des Akts), aucun accès direct.
do $t$
begin
  if to_regprocedure('cron.unschedule(text)') is not null
     and exists (select 1 from pg_catalog.pg_namespace where nspname = 'cron') then
    if exists (select 1 from cron.job where jobname = 'autopilot-terrain-1214') then
      perform cron.unschedule('autopilot-terrain-1214');
    end if;
  end if;
end
$t$;

create or replace function public.autopilot_terrain_1214_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select false;
$$;
revoke all on function public.autopilot_terrain_1214_an() from public, anon, authenticated;
grant execute on function public.autopilot_terrain_1214_an() to service_role;
