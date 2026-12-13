-- Inverse de 20261213620100 (N1, 13.12.2026) : rend zwilling_eine_hand_netz au corps SQL de 20261213120000, à l'octet.
-- N'efface rien : zwilling_regler_tx() reste (plus appelée), sans droit pour les rôles du client.
create or replace function public.zwilling_eine_hand_netz(p_ablauf text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('hand', jsonb_build_object('katalog_id', a.katalog_id, 'stufe', public.zwilling_eine_hand_stufe(a.katalog_id), 'noetig', 4,
           'darf', coalesce(public.zwilling_autonomie_darf(a.katalog_id, 4), false),
           'grund', case when coalesce(public.zwilling_autonomie_darf(a.katalog_id, 4), false) then null
                         else 'Wartet auf Ja: selbstständig erst ab Stufe 4 der Katalogzeile.' end))
    from public.zwilling_anker a where a.art = 'modell' and a.element = p_ablauf;
$$;
revoke all on function public.zwilling_eine_hand_netz(text) from public, anon, authenticated;
grant execute on function public.zwilling_eine_hand_netz(text) to service_role;
revoke all on function public.zwilling_regler_tx() from public, anon, authenticated;
