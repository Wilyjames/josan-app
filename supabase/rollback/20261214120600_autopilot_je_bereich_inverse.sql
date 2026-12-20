-- INVERSE de 20261214120600 : netz_autopilot_heute rendue au corps de 20261214120100 (à l'octet) ; les deux fonctions neuves ôtées.
-- Aucune ligne effacée.
create or replace function public.netz_autopilot_heute(p_von timestamptz, p_bis timestamptz)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  w jsonb := public.netz_motor_werte();
  v_h int := case when jsonb_typeof(w -> 'einspruch_stunden') = 'number' then greatest(1, least(168, (w ->> 'einspruch_stunden')::numeric::int)) else 24 end;
  v_seit timestamptz := (select u.an_seit from public.zwilling_autopilot_uhr u where u.id = 1);
  v_mensch jsonb;
begin
  select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'grund', m.grund) order by m.erstellt_am, m.id), '[]'::jsonb) into v_mensch
    from (select x.id, x.erstellt_am,
                 case when s ->> 'schutz' = 'paie' then 'lohn'
                      when public.netz_autopilot_projekte(x.ablauf_id) then 'projekte'
                      when (s ->> 'stufe')::int = 2 then 'einspruch'
                      when s ->> 'schutz' = 'neu' then 'neu' else 'frage' end grund
            from (select v.* from public.tagesbericht_netz_vorschlaege v where v.stand = 'offen' order by v.erstellt_am, v.id limit 200) x
           cross join lateral (select public.netz_motor_stufe(case x.tun when 'starten' then 'starten' else 'schliessen' end, x.ablauf_id,
                                      case x.tun when 'starten' then 1 else x.nr end, x.quelle, false) s) j
           where (s ->> 'stufe')::int < 2
              or ((s ->> 'stufe')::int = 2 and x.tun <> 'starten' and greatest(x.erstellt_am, v_seit) > now() - make_interval(hours => v_h))) m;
  return jsonb_build_object('autopilot', true, 'einspruch_stunden', v_h,
    'automatisch_heute',
      (select count(*) from public.netz_motor_aktionen a where not a.simuliert and a.zustand = 'ausgefuehrt' and a.erledigt_von = 'motor'
         and a.erledigt_am >= p_von and a.erledigt_am < p_bis)::int
      + (select count(*) from public.tagesbericht_netz_vorschlaege v where v.stand = 'automatisch'
         and v.automatisch_grund in ('stufe3', 'motor_erledigt', 'periode_vorbei') and v.automatisch_am >= p_von and v.automatisch_am < p_bis)::int,
    'einspruch', (select count(*) from public.netz_motor_aktionen a where not a.simuliert and a.zustand = 'wartet' and a.stufe = 2
                    and a.faellig_ab > now())::int,
    'mensch', v_mensch,
    -- les Abläufe dont les gestes restent à un humain (paie, Projekte, non classé, niveau d'hier ≤ 1) : le Cockpit n'y montre
    -- « wartet auf die Weitergabe » / « überfällig » que pour eux ; ailleurs le moteur relance et transmet seul
    'menschlich', (select coalesce(jsonb_agg(jsonb_build_object('ablauf', m.id, 'grund', m.grund) order by m.id), '[]'::jsonb)
                     from (select a.id, case when j.s ->> 'schutz' = 'paie' then 'lohn' when public.netz_autopilot_projekte(a.id) then 'projekte'
                                             when j.s ->> 'schutz' = 'neu' then 'neu' else 'frage' end grund
                             from public.tagesbericht_ablaeufe a
                            cross join lateral (select public.netz_motor_stufe('weitergeben', a.id, null, null, false) s) j
                            where (j.s ->> 'stufe')::int < 2) m));
end;
$$;

revoke all on function public.netz_autopilot_heute(timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.netz_autopilot_heute(timestamptz, timestamptz) to service_role;
drop function if exists public.netz_autopilot_je_bereich(timestamptz, timestamptz);
drop function if exists public.netz_autopilot_bereich(text);
