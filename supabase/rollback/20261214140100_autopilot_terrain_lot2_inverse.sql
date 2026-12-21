-- INVERSE de 20261214140100_autopilot_terrain_lot2.sql (AUTO-TERRAIN lot 2, 14.12.2026) — sans effacement de données.
-- ① le Takt B est désarmé ; ② les 7 fonctions NÉES dans 140100 sont retirées (drop function, comme les autres lots AUTO :
-- garde g6 N3) ; ③ autopilot_terrain_1214_heute (née dans 140000) reprend son corps de naissance, à l'octet ;
-- ④ le journal, ses lignes et la valeur app_config de l'interrupteur GF restent (aucun DELETE).
do $t$
begin
  if to_regprocedure('cron.unschedule(text)') is not null
     and exists (select 1 from pg_catalog.pg_namespace where nspname = 'cron') then
    if exists (select 1 from cron.job where jobname = 'autopilot-terrain-1214-b') then
      perform cron.unschedule('autopilot-terrain-1214-b');
    end if;
  end if;
end
$t$;

drop function if exists public.autopilot_terrain_1214_lauf_b(timestamptz);
drop function if exists public.autopilot_terrain_1214_meldung_gf_lesen();
drop function if exists public.autopilot_terrain_1214_meldung_gf_setzen(boolean);
drop function if exists public.autopilot_terrain_1214_meldung_gf_an();
drop function if exists public.autopilot_terrain_1214_ist_gf(uuid);
drop function if exists public.autopilot_terrain_1214_absagen(timestamptz);
drop function if exists public.autopilot_terrain_1214_vertretung(text, date);

create or replace function public.autopilot_terrain_1214_heute()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  v_von timestamptz := ((now() at time zone 'Europe/Berlin')::date)::timestamp at time zone 'Europe/Berlin';
begin
  if not public.autopilot_terrain_1214_an() then
    raise exception 'Diese Funktion ist noch nicht freigeschaltet' using errcode = '55000';
  end if;
  if ich is null or not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, false)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'heute_automatisch', (select count(*) from public.autopilot_terrain_1214_journal j
                           where j.empfaenger = ich and j.stand = 'erledigt' and j.erledigt_am >= v_von),
    'wartet', coalesce((select jsonb_agg(jsonb_build_object('id', j.id, 'art', j.art, 'ref', j.ref, 'grund', j.grund,
                                                            'faellig_am', j.faellig_am) order by j.faellig_am, j.id)
                          from public.autopilot_terrain_1214_journal j
                         where j.empfaenger = ich and j.stand = 'einspruch' and j.faellig_am > now()), '[]'::jsonb));
end;
$$;
revoke all on function public.autopilot_terrain_1214_heute() from public, anon;
grant execute on function public.autopilot_terrain_1214_heute() to authenticated;
