-- =============================================================================
--  Z1 · Q2 ligne 80, reste « par qui, quand » (13.12.2026) — Rejouer et prouver (concept 5.10).
--  La chaîne d'une semaine close est écrite UNE fois dans zwilling_kette_woche, avec geschrieben_am et geschrieben_von
--  (20261213140000). La lecture ne les rendait pas. Ici, la MÊME lecture (mêmes gardes : bureau, clé du Leitstand ;
--  mêmes 12 semaines) rend en plus, par ligne :
--    · geschrieben_am  — l'instant de l'écriture ;
--    · durch_profil    — le profil principal de l'auteur (zwilling_verteil_profile, profil principal seul), JAMAIS un nom ;
--    · in_vertretung   — les profils que l'auteur remplaçait ce jour-là (zwilling_vertreten_von), [] sinon.
--  Additif : aucune table, aucune colonne, aucune RLS changées ; une seule fonction remplacée, même signature, mêmes droits.
--  Aucune donnée de paie ni de santé. Inverse : supabase/rollback/20261213730200_q2_kette_woche_wer_wann_inverse.sql
--  (la lecture d'avant, à l'identique ; rien n'est effacé).
-- =============================================================================

create or replace function public.zwilling_kette_woche_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_leitstand_garde();
  return jsonb_build_object('zeilen', coalesce((select jsonb_agg(jsonb_build_object('montag', w.montag, 'glied', w.glied, 'stunden', w.stunden,
             'geschrieben_am', w.geschrieben_am,
             'durch_profil', case when w.geschrieben_von is null then null else (public.zwilling_verteil_profile(w.geschrieben_von))[1] end,
             'in_vertretung', case when w.geschrieben_von is null then '[]'::jsonb
               else coalesce((select jsonb_agg(e ->> 'profil' order by e ->> 'profil')
                                from jsonb_array_elements(public.zwilling_vertreten_von(w.geschrieben_von, (w.geschrieben_am at time zone 'Europe/Berlin')::date)) e), '[]'::jsonb) end)
             order by w.montag, w.glied)
           from public.zwilling_kette_woche w where w.montag >= public.zwilling_montag_heute() - 84), '[]'::jsonb),
    'montag_heute', public.zwilling_montag_heute());
end;
$$;
revoke all on function public.zwilling_kette_woche_lesen() from public, anon;
grant execute on function public.zwilling_kette_woche_lesen() to authenticated, service_role;
