-- =============================================================================
-- 20261222180720 · C4-K7 (24.12.2026, compte 4, ordre COORD4) — LA SUSPENSION AUTOMATIQUE D'UNE ACTION EST RETIRÉE.
-- 20261222180700 portait une règle que personne n'a demandée : après deux erreurs de suite, l'action retombait seule au niveau 2.
-- Sa clé (zwilling:aussetzen_1222) n'a jamais été allumée. Ici partent : le déclencheur, sa fonction, le lecteur de la clé.
-- RESTENT, utilisés par l'escalier des niveaux : zwilling_autonomie_folgt_bereich (inchangée) et zwilling_autonomie_seit_lesen,
--   qui ne rend plus « an » ni « ausgesetzt ».
-- Aucune donnée touchée. Idempotent. ÉCRITE SEULEMENT : COORD2 la pose.
-- ROLLBACK : supabase/rollback/20261222180720_autopilot_aussetzen_weg_1224_inverse.sql.
-- BANC : src/modules/planspiel1215/host/plan1222/ville-autopilot/__tests__/seit-aenderung-pglite.test.js
-- =============================================================================
drop trigger if exists zwilling_aussetzen_1222 on public.zwilling_autonomie_messung;
drop function if exists public.zwilling_aussetzen_1222_tg();

create or replace function public.zwilling_autonomie_seit_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_regler_garde();
  return jsonb_build_object('zeilen', coalesce((
    select jsonb_agg(jsonb_build_object('id', l.ziel, 'am', l.am, 'eigen', l.eigen, 'vorher', l.vorher,
                                        'ausgefuehrt', m.a, 'korrigiert', m.k, 'fehler', m.f) order by l.am desc, l.ziel)
      from (select distinct on (h.ziel) h.ziel, h.am, (h.vorher ->> 'eigen')::int eigen, (h.vorher ->> 'stufe')::int vorher
              from public.zwilling_regler_verlauf h where h.art = 'autonomie' and h.ziel not like 'bereich:%'
             order by h.ziel, h.am desc, h.id desc) l
      cross join lateral (select count(*) filter (where x.ergebnis = 'ausgefuehrt')::int a, count(*) filter (where x.ergebnis = 'korrigiert')::int k,
                                 count(*) filter (where x.ergebnis = 'fehler')::int f
                            from public.zwilling_autonomie_messung x
                           where x.katalog_id = l.ziel and x.am > l.am and x.am >= now() - interval '28 days') m
     where l.am >= now() - interval '28 days'), '[]'::jsonb));
end;
$$;
revoke all on function public.zwilling_autonomie_seit_lesen() from public, anon;
grant execute on function public.zwilling_autonomie_seit_lesen() to authenticated, service_role;

drop function if exists public.zwilling_aussetzen_1222_an();
