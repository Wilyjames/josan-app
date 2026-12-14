-- INVERSE de 20261214140100_autopilot_terrain_lot2.sql (AUTO-TERRAIN lot 2, 14.12.2026) — sans effacement.
-- ① le Takt B est désarmé ; ② le lauf B rend toujours { "aus": true } sans rien lire ni écrire ;
-- ③ autopilot_terrain_1214_heute reprend le corps du lot 1 (mes gestes seulement) ; ④ le journal et ses lignes restent.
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

create or replace function public.autopilot_terrain_1214_lauf_b(p_jetzt timestamptz default now())
returns jsonb language sql volatile security definer set search_path = '' as $$
  select jsonb_build_object('aus', true);
$$;
revoke all on function public.autopilot_terrain_1214_lauf_b(timestamptz) from public, anon, authenticated;
grant execute on function public.autopilot_terrain_1214_lauf_b(timestamptz) to service_role;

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
