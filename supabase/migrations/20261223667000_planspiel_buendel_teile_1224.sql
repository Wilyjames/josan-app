-- =============================================================================
-- 20261223667000 · SRV2-SCHNELL (24.12.2026, compte 4) — LE CATALOGUE ET L'AUTONOMIE NE VOYAGENT PLUS QUAND L'APPAREIL LES A DÉJÀ.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUN DROIT NE CHANGE, aucune fonction existante n'est touchée, aucune clé neuve.
--
-- CONSTAT (COORD2, production, 24.12., 02:59) : à la première ouverture de la ville, zwilling_katalog_lesen (707 ko) et zwilling_autonomie_lesen (462 ko)
--   partent entières, à chaque ouverture, alors que presque rien n'y change d'un jour à l'autre.
-- CE QUE CE FICHIER POSE : UNE fonction neuve, planspiel_buendel_teile_1224_lesen(p_rufe jsonb). Elle joue planspiel_buendel_lesen_1223 (20261222180710) :
--   même liste fermée, mêmes droits (SECURITY INVOKER, RLS comprise), mêmes refus. Seule différence, pour un appel qui porte « h » (liste d'empreintes) :
--   sa réponse est rendue en morceaux « t » au lieu de « d » :
--     { "k": <champ>, "w": <valeur> }                        un petit champ, toujours entier ;
--     { "k": <champ>, "n": <n°>, "h": <md5>, "w": [ … ] }    cent lignes d'une grande liste ; sans « w » quand l'appelant a déjà cette empreinte.
--   L'empreinte est celle du CONTENU que cette personne reçoit maintenant : « déjà là » veut dire « le même, à l'octet ». Rien ne peut donc être périmé, et
--   qui perd un droit reçoit la nouvelle réponse. Un appel sans « h » est rendu exactement comme avant.
-- L'APP (planspielFassung/direkt/arbeiter/buendel.js) l'essaie ; absente (404) : l'ancien paquet, comme aujourd'hui.
-- INVERSE : supabase/rollback/20261223667000_planspiel_buendel_teile_1224_inverse.sql
-- BANC : src/modules/planspielFassung/direkt/__tests__/buendel-teile-pglite.test.js
-- =============================================================================
create or replace function public.planspiel_buendel_teile_1224_lesen(p_rufe jsonb)
returns json
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  antw json;
  e json;
  bekannt text[];
  aus json[] := '{}';
  lfd int := 0;
begin
  if jsonb_typeof(p_rufe) is distinct from 'array' then
    raise exception 'planspiel_buendel_teile_1224_lesen: p_rufe (Liste, höchstens 20)' using errcode = '22023';
  end if;
  antw := public.planspiel_buendel_lesen_1223(p_rufe);
  for e in select value from json_array_elements(antw) loop
    if jsonb_typeof(p_rufe -> lfd -> 'h') = 'array' and (e ->> 'ok') = 'true' and json_typeof(e -> 'd') = 'object' then
      select coalesce(array_agg(x), '{}') into bekannt from (select jsonb_array_elements_text(p_rufe -> lfd -> 'h') x limit 400) q;
      select json_build_object('ok', true, 't', coalesce(json_agg(q.teil order by q.feld, q.n), '[]'::json)) into e from (
        with f as materialized (
          select g.nr feld, g.key, g.value, case when json_typeof(g.value) = 'array' then json_array_length(g.value) > 200 else false end gross
            from json_each(e -> 'd') with ordinality g(key, value, nr)),
        s as materialized (
          select c.feld, c.key, c.n, c.w, md5(c.w) h from (
            select f.feld, f.key, (z.nr - 1) / 100 n, '[' || string_agg(z.value::text, ',' order by z.nr) || ']' w
              from f cross join lateral json_array_elements(case when f.gross then f.value else '[]'::json end) with ordinality z(value, nr)
             group by f.feld, f.key, (z.nr - 1) / 100) c)
        select f.feld, 0::bigint n, json_build_object('k', f.key, 'w', f.value) teil from f where not f.gross
        union all
        select s.feld, s.n, case when s.h = any (bekannt) then json_build_object('k', s.key, 'n', s.n, 'h', s.h)
                                 else json_build_object('k', s.key, 'n', s.n, 'h', s.h, 'w', s.w::json) end from s) q;
    end if;
    aus := aus || e;
    lfd := lfd + 1;
  end loop;
  return coalesce(array_to_json(aus), '[]'::json);
end
$$;

comment on function public.planspiel_buendel_teile_1224_lesen(jsonb) is
  'SRV2-SCHNELL 24.12.2026 : planspiel_buendel_lesen_1223, große Listen in Stücken mit Fingerabdruck ; was das Gerät schon hat, reist nicht noch einmal (Rechte des Aufrufers).';
revoke all on function public.planspiel_buendel_teile_1224_lesen(jsonb) from public, anon;
grant execute on function public.planspiel_buendel_teile_1224_lesen(jsonb) to authenticated, service_role;
