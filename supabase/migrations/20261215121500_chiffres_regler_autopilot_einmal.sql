-- =============================================================================
-- 20261215121500 · REPRISE 15.12.2026 — hotfix:chiffres_regler_1215 : « Heute automatisch ausgeführt » compte chaque geste UNE fois.
-- =============================================================================
-- Relevé de la prod (15.12, lecture seule) : 16 « heute automatisch ausgeführt » = 4 gestes du moteur + 12 Vorschläge passés
-- seuls, dont 3 « motor_erledigt » — or un Vorschlag « motor_erledigt » est, par construction (20261202000900), CLOS PAR un
-- geste du moteur (automatisch_aktion), déjà compté une fois parmi les gestes du moteur. Historique : 24 sur 24. La vraie valeur
-- est 13. Le même double compte touche le Cockpit « Heute erledigt » et la phrase du Katalog (Selbstständigkeit).
--  ① public.hotfix_chiffres_regler_1215_an() → boolean : read_from["hotfix:chiffres_regler_1215"] = "an" (absente, autre valeur : faux).
--  ② netz_autopilot_heute et netz_autopilot_je_bereich = corps de 20261214120600 + UNE ligne : sous la clé, un Vorschlag
--     « motor_erledigt » dont le geste couvrant a été exécuté par le moteur (déjà compté) n'est plus compté une seconde fois.
--     Clé AUS : la condition est fausse — les deux fonctions rendent exactement les nombres d'aujourd'hui.
-- Lecture : inchangée (netz_automatik_heute reste réservée à la Leitung ; les deux fonctions restent fermées à anon/authenticated).
-- Aucun DELETE, aucun DROP, aucune table, aucune donnée de paie. INVERSE :
-- supabase/rollback/20261215121500_chiffres_regler_autopilot_einmal_inverse.sql (les deux corps de 120600 à l'octet, la fonction
-- ① laissée en place, inerte).
-- =============================================================================

create or replace function public.hotfix_chiffres_regler_1215_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'hotfix:chiffres_regler_1215' = 'an' from public.app_config c where c.key = 'read_from'), false);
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
         and not (public.hotfix_chiffres_regler_1215_an() and v.automatisch_grund = 'motor_erledigt' and exists (select 1 from public.netz_motor_aktionen d where d.id = v.automatisch_aktion and not d.simuliert and d.zustand = 'ausgefuehrt' and d.erledigt_von = 'motor'))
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
         and v.automatisch_grund in ('stufe3', 'motor_erledigt', 'periode_vorbei') and v.automatisch_am >= p_von and v.automatisch_am < p_bis
         and not (public.hotfix_chiffres_regler_1215_an() and v.automatisch_grund = 'motor_erledigt' and exists (select 1 from public.netz_motor_aktionen d where d.id = v.automatisch_aktion and not d.simuliert and d.zustand = 'ausgefuehrt' and d.erledigt_von = 'motor')))::int,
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
  foreach f in array array['hotfix_chiffres_regler_1215_an()', 'netz_autopilot_je_bereich(timestamptz, timestamptz)', 'netz_autopilot_heute(timestamptz, timestamptz)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end;
$rv$;
