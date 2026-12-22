-- INVERSE de 20261222160000_v2_erinnerung_empfaenger_1222.sql — sans effacement de données.
-- Le Takt reprend son corps de 20261214140000 à l'octet, puis les trois fonctions nées ici sont retirées. Restent en base : les cloches
-- déjà retirées ou transmises et les lignes du journal.
create or replace function public.autopilot_terrain_1214_takt()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_out jsonb := '{}'::jsonb;
  j jsonb;
begin
  begin
    j := public.autopilot_terrain_1214_lauf(now());
    v_out := v_out || jsonb_build_object('lauf', j);
  exception when others then
    v_out := v_out || jsonb_build_object('lauf', 'fehler: ' || sqlerrm);
  end;
  if to_regprocedure('public.autopilot_terrain_1214_lauf_b(timestamp with time zone)') is not null then
    begin
      execute 'select public.autopilot_terrain_1214_lauf_b(now())' into j;
      v_out := v_out || jsonb_build_object('lauf_b', j);
    exception when others then
      v_out := v_out || jsonb_build_object('lauf_b', 'fehler: ' || sqlerrm);
    end;
  end if;
  return v_out;
end;
$$;
revoke all on function public.autopilot_terrain_1214_takt() from public, anon, authenticated;
grant execute on function public.autopilot_terrain_1214_takt() to service_role;

drop function if exists public.v2_erinnerung_empfaenger_lauf(timestamptz);
drop function if exists public.v2_erinnerung_empfaenger_ersatz(uuid, date);
drop function if exists public.v2_erinnerung_empfaenger_an();
