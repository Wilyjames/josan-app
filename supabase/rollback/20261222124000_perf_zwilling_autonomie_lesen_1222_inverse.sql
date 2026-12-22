-- =============================================================================
-- INVERSE de 20261222124000_perf_zwilling_autonomie_lesen_1222 (C2-VITESSE-SERVEUR, 22.12.2026) : zwilling_autonomie_lesen reprend
-- le corps de 20261214120800 à l'octet ; les deux fonctions neuves sont retirées. Idempotent.
-- Plus simple : laisser la migration et remettre read_from["perf:zwilling_autonomie_lesen_1222"] à « aus » (effet immédiat).
-- =============================================================================

create or replace function public.zwilling_autonomie_lesen()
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
                  from public.zwilling_katalog k join public.zwilling_autonomie_stufen() s on s.katalog_id = k.id), '[]'::jsonb),
    'darf_autonomie', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false));
end;
$$;

drop function if exists public.zwilling_autonomie_lesen_1222();
drop function if exists public.perf_zwilling_autonomie_lesen_1222_an();
