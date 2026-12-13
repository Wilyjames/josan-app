-- =============================================================================
-- Inverse de 20261213740400_zwilling_band_eine_hand.sql — n'efface RIEN.
-- zwilling_eine_hand_lesen() reprend le corps d'hier (20261213120000), sans la clé 'band'. La ligne art='band' et le
-- contrôle élargi restent en place : sans la clé 'band' dans la lecture, aucune action de bande ne trouve de niveau
-- (« ohne Zeile », elle reste un clic). Rejouable.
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
    'regler', public.zwilling_regler_an(),
    'noetig', jsonb_build_object('sammel', 3, 'allein', 4));
end;
$$;
revoke all on function public.zwilling_eine_hand_lesen() from public, anon;
grant execute on function public.zwilling_eine_hand_lesen() to authenticated, service_role;
