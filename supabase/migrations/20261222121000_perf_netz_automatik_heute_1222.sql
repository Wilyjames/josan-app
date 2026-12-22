-- =============================================================================
-- 20261222121000 · C2-VITESSE-SERVEUR (22.12.2026, compte 2, ordre COORD2) — netz_automatik_heute : le juge des niveaux UNE fois par ligne.
-- Clé NEUVE read_from["perf:netz_automatik_heute_1222"] = "an" (AUS par défaut). Fiche : docs/schalter/perf-netz-automatik-heute-1222.md.
-- ÉCRITE SEULEMENT : COORD2 la pose en staging, compare les md5, puis la prod.
--
-- CONSTAT : netz_automatik_heute ≈ 371 ms en prod ; au banc (PGlite, monde grossi, clés de prod) ≈ 620 ms, presque tout dans
--   netz_autopilot_heute (20261215121500). Ses deux « cross join lateral (select public.netz_motor_stufe(…) s) j » sont des
--   sous-requêtes simples : Postgres les APLATIT et recopie l'appel à chaque endroit où « s » est lu (where ×2–3, case ×2–3).
--   netz_motor_stufe (plpgsql STABLE, ≈ 1,3 ms au banc) est ainsi calculé jusqu'à 6 fois par Vorschlag ouvert (≤ 200) et
--   jusqu'à 4 fois par Ablauf.
-- CORRECTIF (clé AN) : netz_autopilot_heute_1222 = le corps de 20261215121500 à l'octet + « offset 0 » dans les deux
--   sous-requêtes (barrière d'aplatissement : un appel par ligne). Mêmes lignes, même ordre (jsonb_agg … order by), même
--   résultat : netz_motor_stufe est STABLE, rendre une fois sa valeur ne change rien.
-- AUS : netz_automatik_heute = le corps de 20261214120100 à l'octet ; netz_autopilot_heute n'est pas touchée.
-- ROLLBACK : supabase/rollback/20261222121000_perf_netz_automatik_heute_1222_inverse.sql.
-- BANC : src/__tests__/c2-vitesse-serveur-1222/netz-automatik-heute-1222-pglite.test.js
-- =============================================================================

create or replace function public.perf_netz_automatik_heute_1222_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'perf:netz_automatik_heute_1222' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.perf_netz_automatik_heute_1222_an() from public, anon, authenticated;
grant execute on function public.perf_netz_automatik_heute_1222_an() to service_role;

-- netz_autopilot_heute (20261215121500) + offset 0 aux deux sous-requêtes latérales.
create or replace function public.netz_autopilot_heute_1222(p_von timestamptz, p_bis timestamptz)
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
                                      case x.tun when 'starten' then 1 else x.nr end, x.quelle, false) s offset 0) j   -- C2-VITESSE-SERVEUR 1222 : offset 0 = la sous-requête n'est plus aplatie, netz_motor_stufe une fois par Vorschlag (hier : jusqu'à 6)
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
                            cross join lateral (select public.netz_motor_stufe('weitergeben', a.id, null, null, false) s offset 0) j   -- C2-VITESSE-SERVEUR 1222 : une fois par Ablauf (hier : jusqu'à 4)
                            where (j.s ->> 'stufe')::int < 2) m));
end;
$$;
revoke all on function public.netz_autopilot_heute_1222(timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.netz_autopilot_heute_1222(timestamptz, timestamptz) to service_role;

-- netz_automatik_heute : le corps de 20261214120100, UNE ligne changée (la dernière) : sous la clé, netz_autopilot_heute_1222.
create or replace function public.netz_automatik_heute()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date;
  v_von timestamptz;
  v_bis timestamptz;
begin
  if not public.netz_vorschlaege_folgen_an() then   -- AUTO-1214 : vrai aussi sous la clé maîtresse (③)
    raise exception 'Diese Funktion ist noch nicht freigeschaltet (netz:vorschlaege_folgen_1202)' using errcode = '55000';
  end if;
  if to_regprocedure('public.tagesbericht_ablauf_konto()') is null or public.tagesbericht_ablauf_konto() is distinct from 'leitung' then
    raise exception 'Keine Berechtigung — die Automatik liest die Geschäftsführung' using errcode = '42501';
  end if;
  v_heute := public.tagesbericht_heute();
  v_von := v_heute::timestamp at time zone 'Europe/Berlin';          -- R2 (M3) : le jour de Berlin en intervalle (index utilisable)
  v_bis := (v_heute + 1)::timestamp at time zone 'Europe/Berlin';
  return jsonb_build_object(
    -- D1 (M3) : seuls les DÉPARTS faits par le moteur (pas les rappels, relais, ni les fermetures de suivi d'une étape
    -- déjà faite dans le dossier — celle-ci est comptée par le Cockpit depuis le dossier)
    'motor_heute', (select count(*) from public.netz_motor_aktionen a where not a.simuliert and a.zustand = 'ausgefuehrt'
                      and a.aktion = 'starten' and a.erledigt_von = 'motor' and a.erledigt_am >= v_von and a.erledigt_am < v_bis),
    'vorschlaege_heute', (select count(*) from public.tagesbericht_netz_vorschlaege v where v.stand = 'automatisch'
                      and v.automatisch_grund = 'stufe3' and v.automatisch_am >= v_von and v.automatisch_am < v_bis),
    -- D1 (M3) : seules les étapes nées du moteur (herkunft motor) ; celles d'un dossier sont déjà dans « Läuft gerade »
    'laeuft', (select count(*) from public.netz_motor_vorgaenge v where v.stand = 'offen' and v.herkunft = 'motor'))
    || case when public.autopilot_an('netz') then (case when public.perf_netz_automatik_heute_1222_an() then public.netz_autopilot_heute_1222(v_von, v_bis) else public.netz_autopilot_heute(v_von, v_bis) end) else '{}'::jsonb end;   -- C2-VITESSE-SERVEUR 1222 : clé perf:netz_automatik_heute_1222 AN → la même lecture, netz_motor_stufe une fois par ligne (AUS : la ligne d'hier)   -- AUTO-1214 (14.12) : sous la clé maîtresse, ce que le Netz a fait seul et ce qui attend VRAIMENT un humain (AUS : les trois nombres d'hier)
end;
$$;
revoke all on function public.netz_automatik_heute() from public, anon;
grant execute on function public.netz_automatik_heute() to authenticated;
