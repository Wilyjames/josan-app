-- =============================================================================
-- 20261222125000 · C2-VITESSE-SERVEUR (22.12.2026, compte 2, ordre COORD2) — zwilling_eine_hand_lesen : les niveaux des ancres en une passe.
-- Clé NEUVE read_from["perf:zwilling_eine_hand_lesen_1222"] = "an" (AUS par défaut). Fiche : docs/schalter/perf-zwilling-eine-hand-lesen-1222.md.
-- ÉCRITE SEULEMENT : COORD2 la pose en staging, compare les md5, puis la prod. DÉPEND de 20261222100000 (zwilling_katalog_satz_1221, en prod).
--
-- CONSTAT : relevé des RPC sans argument (Chefin, Berlin, clés de prod) : zwilling_eine_hand_lesen ≈ 127–133 ms au banc (≈ ×2 en
--   prod) : pour chacune des 91 ancres (kette, modell, band) + le Dauerauftrag, zwilling_eine_hand_stufe(id) (→ zwilling_selbst_stufe_mit :
--   zwilling_selbst_bereich, zwilling_selbst_wert ×2, zwilling_autonomie_grenze, clés relues) puis encore zwilling_autonomie_grenze(id).
-- CORRECTIF (clé AN) : zwilling_eine_hand_lesen_1222 lit bereich et grenze dans zwilling_katalog_satz_1221() (C2-VITESSE P1, prouvé égal
--   ligne à ligne aux deux fonctions, ohne_deckel compris), zwilling_selbst_wert une fois par Bereich, les clés une fois ; puis recompose
--   zwilling_eine_hand_stufe → zwilling_autonomie_stufe → zwilling_selbst_stufe_mit avec LEURS expressions, recopiées. Même JSON.
-- AUS : zwilling_eine_hand_lesen = le corps de 20261213740400 + UNE ligne en tête (l'aiguillage de la clé).
-- ROLLBACK : supabase/rollback/20261222125000_perf_zwilling_eine_hand_lesen_1222_inverse.sql.
-- BANC : src/__tests__/c2-vitesse-serveur-1222/zwilling-eine-hand-lesen-1222-pglite.test.js
-- =============================================================================

create or replace function public.perf_zwilling_eine_hand_lesen_1222_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'perf:zwilling_eine_hand_lesen_1222' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.perf_zwilling_eine_hand_lesen_1222_an() from public, anon, authenticated;
grant execute on function public.perf_zwilling_eine_hand_lesen_1222_an() to service_role;

create or replace function public.zwilling_eine_hand_lesen_1222()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  -- les clés et le réglage global, UNE fois (les fonctions d'origine les relisent à chaque ligne : même valeur dans l'appel)
  v_regler boolean := public.zwilling_regler_an();
  v_tx boolean := public.zwilling_autopilot_tx();
  v_eigene boolean := public.zwilling_selbst_eigene_an();
  v_deckel boolean := public.zwilling_selbst_stopp_deckel_an();
  v_global int := public.zwilling_selbst_wert('global');
  r jsonb;
begin
  perform public.zwilling_eine_hand_garde();
  with ids as (
    select distinct a.katalog_id as id from public.zwilling_anker a where a.art in ('kette', 'modell', 'band')
    union select 'eb9e8e1432'),
  s as materialized (   -- zwilling_selbst_bereich(id) et zwilling_autonomie_grenze(id), pour tout le catalogue en une requête (20261222100000)
    select x.id, x.bereich, x.grenze from public.zwilling_katalog_satz_1221() x where x.id in (select ids.id from ids)),
  w as materialized (   -- zwilling_selbst_wert(bereich), une fois par Bereich
    select d.bereich, public.zwilling_selbst_wert(d.bereich) as wert from (select distinct s.bereich from s) d),
  h as materialized (   -- zwilling_eine_hand_stufe(id) (20261213120000) → zwilling_autonomie_stufe (20261214120200) → zwilling_selbst_stufe_mit(id, null) (20261219670000)
    select k.id, s.grenze,
           case when v_regler then coalesce(
             case when v_tx
               then least(coalesce(
                      (select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id),
                      case when k.art <> 'aktion' or (k.herkunft = 'inhaberin' and not v_eigene) then case when k.art = 'aktion' then 2 else 1 end end,
                      w.wert,
                      null::int, v_global, 2),
                    s.grenze,
                    case when v_deckel and w.wert = 1 then 1 else 5 end)
               else least(coalesce((select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id),
                                   case when k.art = 'aktion' then 2 else 1 end),
                          s.grenze) end, 1) else 1 end as stufe
      from public.zwilling_katalog k join s on s.id = k.id left join w on w.bereich is not distinct from s.bereich)
  select jsonb_build_object(
    'kette', coalesce((select jsonb_object_agg(a.element, jsonb_build_object('katalog_id', a.katalog_id, 'stufe', h.stufe, 'grenze', h.grenze))
                         from public.zwilling_anker a join h on h.id = a.katalog_id where a.art = 'kette'), '{}'::jsonb),
    'modell', coalesce((select jsonb_object_agg(a.element, jsonb_build_object('katalog_id', a.katalog_id, 'stufe', h.stufe, 'grenze', h.grenze))
                          from public.zwilling_anker a join h on h.id = a.katalog_id where a.art = 'modell'), '{}'::jsonb),
    'dauerauftrag', (select jsonb_build_object('katalog_id', h.id, 'stufe', h.stufe, 'grenze', h.grenze) from h where h.id = 'eb9e8e1432'),
    'band', coalesce((select jsonb_object_agg(a.element, jsonb_build_object('katalog_id', a.katalog_id, 'stufe', h.stufe, 'grenze', h.grenze))
                        from public.zwilling_anker a join h on h.id = a.katalog_id where a.art = 'band'), '{}'::jsonb),
    'regler', v_regler,
    'noetig', jsonb_build_object('sammel', 3, 'allein', 4))
    into r;
  return r;
end;
$$;
revoke all on function public.zwilling_eine_hand_lesen_1222() from public, anon, authenticated;
grant execute on function public.zwilling_eine_hand_lesen_1222() to service_role;

-- zwilling_eine_hand_lesen : le corps de 20261213740400 + l'aiguillage de la clé (première ligne).
create or replace function public.zwilling_eine_hand_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if public.perf_zwilling_eine_hand_lesen_1222_an() then return public.zwilling_eine_hand_lesen_1222(); end if;   -- C2-VITESSE-SERVEUR 1222 : clé AN → la même lecture, niveaux en une passe (AUS : le corps de 20261213740400, ci-dessous)
  perform public.zwilling_eine_hand_garde();
  return jsonb_build_object(
    'kette', coalesce((select jsonb_object_agg(a.element, jsonb_build_object('katalog_id', a.katalog_id, 'stufe', public.zwilling_eine_hand_stufe(a.katalog_id),
                                                                         'grenze', public.zwilling_autonomie_grenze(a.katalog_id)))
                         from public.zwilling_anker a where a.art = 'kette'), '{}'::jsonb),
    'modell', coalesce((select jsonb_object_agg(a.element, jsonb_build_object('katalog_id', a.katalog_id, 'stufe', public.zwilling_eine_hand_stufe(a.katalog_id),
                                                                          'grenze', public.zwilling_autonomie_grenze(a.katalog_id)))
                          from public.zwilling_anker a where a.art = 'modell'), '{}'::jsonb),
    'dauerauftrag', (select jsonb_build_object('katalog_id', k.id, 'stufe', public.zwilling_eine_hand_stufe(k.id), 'grenze', public.zwilling_autonomie_grenze(k.id))
                       from public.zwilling_katalog k where k.id = 'eb9e8e1432'),
    'band', coalesce((select jsonb_object_agg(a.element, jsonb_build_object('katalog_id', a.katalog_id, 'stufe', public.zwilling_eine_hand_stufe(a.katalog_id),   -- Z1 F5b band (13.12) : les actions de bande rattachées (hier : —)
                                                                        'grenze', public.zwilling_autonomie_grenze(a.katalog_id)))
                        from public.zwilling_anker a where a.art = 'band'), '{}'::jsonb),
    'regler', public.zwilling_regler_an(),
    'noetig', jsonb_build_object('sammel', 3, 'allein', 4));
end;
$$;
revoke all on function public.zwilling_eine_hand_lesen() from public, anon;
grant execute on function public.zwilling_eine_hand_lesen() to authenticated, service_role;
