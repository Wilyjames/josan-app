-- =============================================================================
-- 20261213640100 · ZWILLING Q6 — 15.6 LE CURSEUR LIBRE DU LEITSTAND (Z1 HF3 ; clé zwilling:q6_konzept_1213, AUS par défaut).
-- Fiche : docs/schalter/zwilling-q6-konzept-1213.md. Dépend de 20261213140000 (zwilling_kette_woche, zwilling_leitstand_garde,
-- zwilling_montag_heute).
--   · zwilling_q6_an() : la clé, lue dans app_config.read_from (comme zwilling_leitstand_an).
--   · zwilling_kette_woche_spanne(p_wochen) : l'historique hebdomadaire de la chaîne sur p_wochen semaines (borne 1..26 ;
--     zwilling_kette_woche_lesen d'hier en lit 12). Garde du Leitstand (bureau, clé Leitstand) PUIS clé Q6 ; hors borne : 22023.
-- ADDITIF : deux fonctions neuves, aucune table, aucune fonction existante re-posée. Inverse : portes fermées, rien d'effacé.
-- =============================================================================

create or replace function public.zwilling_q6_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:q6_konzept_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_q6_an() from public, anon, authenticated;
grant execute on function public.zwilling_q6_an() to service_role;

create or replace function public.zwilling_kette_woche_spanne(p_wochen int)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_leitstand_garde();
  if not public.zwilling_q6_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if p_wochen is null or p_wochen < 1 or p_wochen > 26 then raise exception 'Ungültige Angabe' using errcode = '22023'; end if;
  return jsonb_build_object('zeilen', coalesce((select jsonb_agg(jsonb_build_object('montag', w.montag, 'glied', w.glied, 'stunden', w.stunden) order by w.montag, w.glied)
           from public.zwilling_kette_woche w where w.montag >= public.zwilling_montag_heute() - 7 * p_wochen), '[]'::jsonb),
    'montag_heute', public.zwilling_montag_heute(), 'wochen', p_wochen);
end;
$$;
revoke all on function public.zwilling_kette_woche_spanne(int) from public, anon;
grant execute on function public.zwilling_kette_woche_spanne(int) to authenticated, service_role;
