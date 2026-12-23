-- Inverse exact de 20261223462000_vernetzung_wer_hat_ja_gesagt.sql : la ligne d'un ordre comme en 20261217120400.
create or replace function public.vernetzung_auftrag_zeile(a public.zwilling_auftraege)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', a.id, 'schluessel', a.schluessel, 'geste', a.geste, 'ablauf', a.ablauf, 'schritt', a.schritt, 'entwurf', a.entwurf,
    'stufe', a.stufe, 'status', a.status, 'einspruch_bis', a.einspruch_bis, 'erstellt_am', a.erstellt_am, 'entschieden_am', a.entschieden_am,
    'ausgefuehrt_am', a.ausgefuehrt_am, 'rueckgaengig_am', a.rueckgaengig_am, 'ergebnis', a.ergebnis, 'grund', a.grund);
$$;
revoke all on function public.vernetzung_auftrag_zeile(public.zwilling_auftraege) from public, anon, authenticated;
