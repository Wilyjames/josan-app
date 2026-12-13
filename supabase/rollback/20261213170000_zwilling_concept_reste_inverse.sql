-- INVERSE de 20261213170000_zwilling_concept_reste (Z1, C-reste, 13.12.2026). Le vrai retour est la clé
-- (zwilling:concept_reste_1213 ≠ « an » → 55000, événements neufs inconnus). Cet inverse ferme EN PLUS les deux lectures et
-- remet la liste des événements d'hier, à l'identique. Il n'efface rien (aucune table, aucune ligne : les faits déjà
-- signalés « sperrpause » / « panne » restent dans la file et se ferment comme les autres).
revoke execute on function public.zwilling_dossier_lesen() from authenticated;
revoke execute on function public.zwilling_regler_titulare() from authenticated;
create or replace function public.zwilling_ereignis_profile(p_art text)
returns text[] language sql immutable security definer set search_path = '' as $$
  select case p_art
    when 'krankmeldung'      then array['einsatzleiter', 'lohn', 'fahrgemeinschaft', 'unterkunft', 'lnb']
    when 'planaenderung'     then array['unterkunft', 'material', 'fahrgemeinschaft', 'fuhrpark', 'projektmanager']
    when 'neuer_auftrag'     then array['projektmanager', 'einsatzleiter', 'material', 'unterkunft']
    when 'baustellenende'    then array['material', 'unterkunft', 'lnb', 'projektmanager']
    when 'aufnahme'          then array['verwaltung', 'material', 'qm', 'lohn']
    when 'nachweis_ablauf'   then array['verwaltung', 'fuhrpark', 'einsatzleiter']
    when 'ln_abgelehnt'      then array['lnb', 'qm', 'projektmanager']
    when 'arbeitsunfall'     then array['chefin', 'fuhrpark', 'verwaltung', 'einsatzleiter', 'qm']
  end::text[];
$$;
revoke all on function public.zwilling_ereignis_profile(text) from public, anon, authenticated;
grant execute on function public.zwilling_ereignis_profile(text) to service_role;
