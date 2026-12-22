-- =============================================================================
-- 20261222124000 · C2-VITESSE-SERVEUR (22.12.2026, compte 2, ordre COORD2) — zwilling_autonomie_lesen : les niveaux en une passe.
-- Clé NEUVE read_from["perf:zwilling_autonomie_lesen_1222"] = "an" (AUS par défaut). Fiche : docs/schalter/perf-zwilling-autonomie-lesen-1222.md.
-- ÉCRITE SEULEMENT : COORD2 la pose en staging, compare les md5, puis la prod.
-- DÉPEND de 20261222122000 (zwilling_autonomie_stufen_1222, P2).
--
-- CONSTAT : relevé des RPC sans argument (Chefin, Berlin, clés de prod) : zwilling_autonomie_lesen ≈ 144 ms au banc (≈ ×2 en
--   prod), dont zwilling_autonomie_stufen() ≈ 107 ms (zwilling_stufe5_schwelle(id) ligne par ligne, non inlinée).
-- CORRECTIF (clé AN) : zwilling_autonomie_lesen_1222 = le corps de 20261214120800 à l'octet, sauf la source des niveaux :
--   zwilling_autonomie_stufen_1222() (P2 : même stufe, même grenze, prouvé ligne à ligne) ≈ 27 ms au banc.
-- AUS : zwilling_autonomie_lesen = le corps de 20261214120800 + UNE ligne en tête (l'aiguillage de la clé).
-- ROLLBACK : supabase/rollback/20261222124000_perf_zwilling_autonomie_lesen_1222_inverse.sql.
-- BANC : src/__tests__/c2-vitesse-serveur-1222/zwilling-autonomie-lesen-1222-pglite.test.js
-- =============================================================================

create or replace function public.perf_zwilling_autonomie_lesen_1222_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'perf:zwilling_autonomie_lesen_1222' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.perf_zwilling_autonomie_lesen_1222_an() from public, anon, authenticated;
grant execute on function public.perf_zwilling_autonomie_lesen_1222_an() to service_role;

-- zwilling_autonomie_lesen (20261214120800), niveaux par zwilling_autonomie_stufen_1222.
create or replace function public.zwilling_autonomie_lesen_1222()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  ich := public.zwilling_regler_garde();
  return jsonb_build_object(
    'zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'd', k.domaene, 'm', k.modul, 'b', k.bildschirm, 'e', k.eintrag, 'art', k.art,
                  'v', to_jsonb(k.profile), 'stufe', s.stufe, 'grenze', s.grenze,
                  'gesetzt', exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id),
                  'verlauf', public.zwilling_autonomie_verlauf(k.id)) order by k.domaene, k.modul, k.id)
                  from public.zwilling_katalog k join public.zwilling_autonomie_stufen_1222() s on s.katalog_id = k.id), '[]'::jsonb),   -- C2-VITESSE-SERVEUR 1222 : la copie ensembliste de P2 (20261222122000 ; Stufe 5 en semi-jointure, même stufe et même grenze ligne à ligne)
    'darf_autonomie', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false));
end;
$$;
revoke all on function public.zwilling_autonomie_lesen_1222() from public, anon, authenticated;
grant execute on function public.zwilling_autonomie_lesen_1222() to service_role;

-- zwilling_autonomie_lesen : le corps de 20261214120800 + l'aiguillage de la clé (première ligne).
create or replace function public.zwilling_autonomie_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  if public.perf_zwilling_autonomie_lesen_1222_an() then return public.zwilling_autonomie_lesen_1222(); end if;   -- C2-VITESSE-SERVEUR 1222 : clé AN → la même lecture, niveaux par zwilling_autonomie_stufen_1222 (AUS : le corps de 20261214120800, ci-dessous)
  ich := public.zwilling_regler_garde();
  return jsonb_build_object(
    'zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'd', k.domaene, 'm', k.modul, 'b', k.bildschirm, 'e', k.eintrag, 'art', k.art,
                  'v', to_jsonb(k.profile), 'stufe', s.stufe, 'grenze', s.grenze,
                  'gesetzt', exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id),
                  'verlauf', public.zwilling_autonomie_verlauf(k.id)) order by k.domaene, k.modul, k.id)
                  from public.zwilling_katalog k join public.zwilling_autonomie_stufen() s on s.katalog_id = k.id), '[]'::jsonb),
    'darf_autonomie', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false));
end;
$$;
