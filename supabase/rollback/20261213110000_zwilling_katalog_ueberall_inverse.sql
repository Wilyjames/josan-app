-- INVERSE de 20261213110000_zwilling_katalog_ueberall (Z1, correctif après l'audit, 13.12.2026). Il n'efface rien :
--   · les rattachements « glocke » et « ereignis » restent dans zwilling_anker (sans effet : plus rien ne les lit), et le
--     contrôle élargi reste (il admet plus, il n'oblige à rien) ;
--   · zwilling_konto_abwesend et zwilling_ereignis_profile reprennent leur corps d'hier (20261213030000, 20261213050000) ;
--   · la porte des cloches (zwilling_glocke_ziele) se ferme ; la lecture des absences reste fermée à tout appel direct.
-- Le vrai retour est la clé : zwilling:katalog_ueberall_1213 ≠ « an » → l'app d'hier, sans cet inverse.

create or replace function public.zwilling_konto_abwesend(p_uid uuid, p_tag date)
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  if to_regclass('public.tagesbericht_fenster') is null then return false; end if;   -- arbre de banc partiel ; en prod la table existe
  return exists (select 1 from public.tagesbericht_fenster f
                  where f.profil_id = p_uid and f.archiviert_am is null
                    and f.von <= p_tag and (f.bis is null or f.bis >= p_tag));
end;
$$;
revoke all on function public.zwilling_konto_abwesend(uuid, date) from public, anon, authenticated;
grant execute on function public.zwilling_konto_abwesend(uuid, date) to service_role;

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

revoke execute on function public.zwilling_glocke_ziele(text[]) from authenticated;
revoke all on function public.zwilling_abwesenheit_zeitraeume() from public, anon, authenticated;
