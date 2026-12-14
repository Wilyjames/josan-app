-- Inverse de 20261213730200_q2_kette_woche_wer_wann : la lecture d'avant (20261213140000), à l'identique.
-- Rien n'est effacé : geschrieben_am et geschrieben_von restent dans la table, seulement plus rendus.
create or replace function public.zwilling_kette_woche_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_leitstand_garde();
  return jsonb_build_object('zeilen', coalesce((select jsonb_agg(jsonb_build_object('montag', w.montag, 'glied', w.glied, 'stunden', w.stunden) order by w.montag, w.glied)
           from public.zwilling_kette_woche w where w.montag >= public.zwilling_montag_heute() - 84), '[]'::jsonb),
    'montag_heute', public.zwilling_montag_heute());
end;
$$;
revoke all on function public.zwilling_kette_woche_lesen() from public, anon;
grant execute on function public.zwilling_kette_woche_lesen() to authenticated, service_role;
