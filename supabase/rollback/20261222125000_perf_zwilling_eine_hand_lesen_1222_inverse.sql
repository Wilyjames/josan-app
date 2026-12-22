-- =============================================================================
-- INVERSE de 20261222125000_perf_zwilling_eine_hand_lesen_1222 (C2-VITESSE-SERVEUR, 22.12.2026) : zwilling_eine_hand_lesen reprend le
-- corps de 20261213740400 à l'octet ; les deux fonctions neuves sont retirées. Idempotent.
-- Plus simple : laisser la migration et remettre read_from["perf:zwilling_eine_hand_lesen_1222"] à « aus » (effet immédiat).
-- =============================================================================

create or replace function public.zwilling_eine_hand_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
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

drop function if exists public.zwilling_eine_hand_lesen_1222();
drop function if exists public.perf_zwilling_eine_hand_lesen_1222_an();
