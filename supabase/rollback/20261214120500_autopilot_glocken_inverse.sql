-- INVERSE de 20261214120500_autopilot_glocken.sql — netz_autopilot_nachziehen de 20261214120100 à l'octet.
-- netz_autopilot_glocken_erloeschen reste (inerte : plus aucun corps ne l'appelle). Aucune cloche touchée, aucune ligne effacée.
create or replace function public.netz_autopilot_nachziehen()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  w jsonb := public.netz_motor_werte();
  v_h int := case when jsonb_typeof(w -> 'einspruch_stunden') = 'number' then greatest(1, least(168, (w ->> 'einspruch_stunden')::numeric::int)) else 24 end;
  r record;
  st jsonb;
  v_st int;
  n int := 0; n_bleibt int := 0; n_tot int := 0;
begin
  if not public.autopilot_an('netz') or not public.netz_motor_an() or public.netz_motor_testmodus() then
    return jsonb_build_object('nachgezogen', 0, 'lauf', 'aus');
  end if;
  for r in select a.id, a.aktion, a.ablauf_id, a.nr, a.signal from public.netz_motor_aktionen a
            where a.zustand = 'vorgeschlagen' and not a.simuliert and a.schutz is distinct from 'paie'
            order by a.erstellt_am, a.id limit 25 for update skip locked loop
    st := public.netz_motor_stufe(r.aktion, r.ablauf_id, r.nr, r.signal, false);
    v_st := (st ->> 'stufe')::int;
    if st ->> 'schutz' = 'paie' or v_st is null or v_st < 2 then n_bleibt := n_bleibt + 1; continue; end if;
    update public.netz_motor_aktionen x
       set stufe = v_st, zustand = 'wartet', schutz = st ->> 'schutz',
           gewollt = case when (st ->> 'gewollt')::int <> v_st then (st ->> 'gewollt')::int end,
           faellig_ab = case when v_st = 2 then now() + make_interval(hours => v_h) else now() end
     where x.id = r.id and x.zustand = 'vorgeschlagen';
    n := n + 1;
  end loop;
  n_tot := public.netz_autopilot_aufraeumen();   -- ⑤ bis (point 3)
  update public.zwilling_autopilot_uhr set letzte_zaehler = coalesce(letzte_zaehler, '{}'::jsonb)
         || jsonb_build_object('nachgezogen', n, 'nachgezogen_bleibt', n_bleibt, 'nicht_mehr_verfolgt', n_tot) where id = 1;
  return jsonb_build_object('nachgezogen', n, 'bleibt', n_bleibt, 'nicht_mehr_verfolgt', n_tot, 'lauf', 'gelaufen');
end;
$$;
revoke all on function public.netz_autopilot_nachziehen() from public, anon, authenticated;
grant execute on function public.netz_autopilot_nachziehen() to service_role;
