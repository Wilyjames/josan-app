-- =============================================================================
-- 20261214120600 · Z1 AUTO-1214 (14.12.2026) — « JE BEREICH » : la carte d'un domaine lit SES comptes (proposition d'AUTO-RES).
-- =============================================================================
-- Ajoutée AU-DESSUS de 20261214120100 (qui n'est pas réécrite). Sous la clé maîtresse seulement (netz_automatik_heute n'appelle
-- netz_autopilot_heute que sous autopilot_an('netz') ; clé AUS : les trois nombres d'hier, à l'octet).
--  ① public.netz_autopilot_bereich(p_ablauf text) → text : le Bereich d'un Ablauf = celui de sa ligne du catalogue (zwilling_anker
--     art 'modell' → zwilling_selbst_bereich, 120200) ; plusieurs lignes : la première par ordre alphabétique ; aucune : 'ablaeufe'.
--  ② public.netz_autopilot_je_bereich(p_von, p_bis) → jsonb : { "<bereich>": { "automatisch_heute": n, "einspruch": n } } — les MÊMES
--     deux comptes que netz_autopilot_heute (mêmes filtres), groupés ; la somme par compte égale le total. Aucun nom, aucun montant.
--     Les clés sont les noms de Bereich du réglage (ressourcen, planung, …) ; le code de domaine (res, plan, …) s'y ramène par
--     public.autopilot_bereich(code) (120200).
--  ③ netz_autopilot_heute = corps de 120100 + la seule ligne 'je_bereich'.
-- Lecture : inchangée — netz_automatik_heute reste réservée à la Leitung (42501 sinon) ; aucun droit élargi.
-- Aucun DELETE, aucune table. INVERSE : supabase/rollback/20261214120600_autopilot_je_bereich_inverse.sql.
-- =============================================================================

create or replace function public.netz_autopilot_bereich(p_ablauf text)
returns text language sql stable security definer set search_path = '' as $$
  select coalesce((select min(public.zwilling_selbst_bereich(a.katalog_id)) from public.zwilling_anker a
                    where a.art = 'modell' and a.element = p_ablauf), 'ablaeufe');
$$;

create or replace function public.netz_autopilot_je_bereich(p_von timestamptz, p_bis timestamptz)
returns jsonb language sql stable security definer set search_path = '' as $$
  with z as (
    select a.ablauf_id, 1 auto, 0 ein from public.netz_motor_aktionen a
     where not a.simuliert and a.zustand = 'ausgefuehrt' and a.erledigt_von = 'motor' and a.erledigt_am >= p_von and a.erledigt_am < p_bis
    union all
    select v.ablauf_id, 1, 0 from public.tagesbericht_netz_vorschlaege v
     where v.stand = 'automatisch' and v.automatisch_grund in ('stufe3', 'motor_erledigt', 'periode_vorbei')
       and v.automatisch_am >= p_von and v.automatisch_am < p_bis
    union all
    select a.ablauf_id, 0, 1 from public.netz_motor_aktionen a
     where not a.simuliert and a.zustand = 'wartet' and a.stufe = 2 and a.faellig_ab > now()),
  b as (select public.netz_autopilot_bereich(z.ablauf_id) bereich, sum(z.auto)::int auto, sum(z.ein)::int ein
          from z group by 1)
  select coalesce(jsonb_object_agg(b.bereich, jsonb_build_object('automatisch_heute', b.auto, 'einspruch', b.ein) order by b.bereich), '{}'::jsonb) from b;
$$;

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
    -- AUTO-1214 120600 (AUTO-RES) : les deux mêmes comptes, par Bereich de l'Ablauf (des nombres seulement)
    'je_bereich', public.netz_autopilot_je_bereich(p_von, p_bis),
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

do $rv$
declare f text;
begin
  foreach f in array array['netz_autopilot_bereich(text)', 'netz_autopilot_je_bereich(timestamptz, timestamptz)', 'netz_autopilot_heute(timestamptz, timestamptz)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end;
$rv$;
