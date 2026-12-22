-- =============================================================================
-- 20261222120000 · C2-VITESSE P6 (22.12.2026, compte 2) — L'AUTOPILOTE DU JOUR CALCULE CHAQUE NIVEAU UNE FOIS.
-- Clé NEUVE read_from["perf:autopilot_heute_1221"] = "an" (AUS par défaut). Fiche : docs/schalter/perf-autopilot-heute-1221.md.
-- ÉCRITE SEULEMENT : COORD2 la pose en staging, compare les md5, puis la prod.
--
-- CONSTAT : netz_automatik_heute ≈ 371 ms en prod ; au banc (PGlite, catalogue tiré du code, 459 propositions ouvertes)
--   350 ms, dont ≈ 335 ms dans netz_autopilot_heute. Ses deux listes (« mensch », « menschlich ») appellent
--   netz_motor_stufe(…) dans un `cross join lateral (select … s) j` que Postgres APLATIT : l'appel est recopié à chaque
--   emploi de `s` (5 dans la 1re liste, 4 dans la 2e) → le même niveau est recalculé jusqu'à 5 fois par ligne.
-- LE CORRECTIF : « offset 0 » dans ces deux sous-requêtes latérales (barrière d'optimisation classique) : chaque niveau est
--   calculé UNE fois par ligne. Même requête, mêmes lignes, même ordre, même résultat (banc : md5 identique sur toutes les
--   cartes de clés). netz_motor_stufe est STABLE : l'appeler 1 fois au lieu de 5 dans la même instruction ne change rien.
-- AUS : le corps de 20261215121500 à l'octet (branche else, indentée de deux espaces).
-- ROLLBACK : supabase/rollback/20261222120000_perf_autopilot_heute_1221_inverse.sql (corps de 20261215121500, garde retirée).
-- BANC : src/__tests__/c2-vitesse-1221/autopilot-heute-1221-pglite.test.js
-- =============================================================================

create or replace function public.perf_autopilot_heute_1221_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'perf:autopilot_heute_1221' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.perf_autopilot_heute_1221_an() from public, anon, authenticated;
grant execute on function public.perf_autopilot_heute_1221_an() to service_role;

create or replace function public.netz_autopilot_heute(p_von timestamptz, p_bis timestamptz)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  w jsonb := public.netz_motor_werte();
  v_h int := case when jsonb_typeof(w -> 'einspruch_stunden') = 'number' then greatest(1, least(168, (w ->> 'einspruch_stunden')::numeric::int)) else 24 end;
  v_seit timestamptz := (select u.an_seit from public.zwilling_autopilot_uhr u where u.id = 1);
  v_mensch jsonb;
begin
  if public.perf_autopilot_heute_1221_an() then
  -- AN : le même corps ; « offset 0 » garde chaque netz_motor_stufe(…) calculé UNE fois par ligne
    select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'grund', m.grund) order by m.erstellt_am, m.id), '[]'::jsonb) into v_mensch
      from (select x.id, x.erstellt_am,
                   case when s ->> 'schutz' = 'paie' then 'lohn'
                        when public.netz_autopilot_projekte(x.ablauf_id) then 'projekte'
                        when (s ->> 'stufe')::int = 2 then 'einspruch'
                        when s ->> 'schutz' = 'neu' then 'neu' else 'frage' end grund
              from (select v.* from public.tagesbericht_netz_vorschlaege v where v.stand = 'offen' order by v.erstellt_am, v.id limit 200) x
             cross join lateral (select public.netz_motor_stufe(case x.tun when 'starten' then 'starten' else 'schliessen' end, x.ablauf_id,
                                        case x.tun when 'starten' then 1 else x.nr end, x.quelle, false) s offset 0) j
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
                              cross join lateral (select public.netz_motor_stufe('weitergeben', a.id, null, null, false) s offset 0) j
                              where (j.s ->> 'stufe')::int < 2) m));
  else
  -- AUS : le corps de 20261215121500, à l'octet (indenté)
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
  end if;
end;
$$;
