-- INVERSE de 20261213170000_zwilling_concept_reste (Z1, C-reste, 13.12.2026). Le vrai retour est la clé
-- (zwilling:concept_reste_1213 ≠ « an » → 55000, événements neufs inconnus). Cet inverse ferme EN PLUS les deux lectures et
-- rend les corps de 20261213110500 (fix3 + fix1), mot pour mot. Il n'efface rien (aucune table, aucune ligne : les faits déjà
-- signalés « sperrpause » / « panne » restent dans la file et se ferment comme les autres).
revoke execute on function public.zwilling_dossier_lesen() from authenticated;
revoke execute on function public.zwilling_regler_titulare() from authenticated;
create or replace function public.zwilling_ereignis_profile(p_art text)
returns text[] language plpgsql stable security definer set search_path = '' as $$
declare
  v_alt text[];
  v_kat text[];
begin
  v_alt := case p_art
    when 'krankmeldung'      then array['einsatzleiter', 'lohn', 'fahrgemeinschaft', 'unterkunft']
    when 'planaenderung'     then array['unterkunft', 'material', 'fahrgemeinschaft', 'fuhrpark', 'projektmanager']
    when 'neuer_auftrag'     then array['projektmanager', 'einsatzleiter', 'material', 'unterkunft']
    when 'baustellenende'    then array['material', 'unterkunft', 'lnb', 'projektmanager']
    when 'aufnahme'          then array['verwaltung', 'material', 'qm', 'lohn']
    when 'nachweis_ablauf'   then array['verwaltung', 'fuhrpark', 'einsatzleiter']
    when 'ln_abgelehnt'      then array['lnb', 'qm', 'projektmanager', 'sakra']
    when 'arbeitsunfall'     then array['chefin', 'fuhrpark', 'verwaltung', 'einsatzleiter', 'qm']
    when 'ausfall'           then array['chefin', 'einsatzleiter']
  end::text[];
  if v_alt is null or p_art in ('krankmeldung', 'arbeitsunfall', 'ausfall') or not public.zwilling_ueberall_an() then
    return v_alt;
  end if;
  select array(select x from unnest(public.zwilling_zeile_profile(k.profile)) x where x = any (public.zwilling_buero_profile()))
    into v_kat
    from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id
   where a.art = 'ereignis' and a.element = p_art and a.sicher;
  if v_kat is null or cardinality(v_kat) = 0 then return v_alt; end if;
  if coalesce((select c.value ->> 'zwilling:alt_rueckbau_1213' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    return v_kat;
  end if;
  return array(select u.b from unnest(public.zwilling_buero_profile()) with ordinality u(b, o)
                where u.b = any (v_alt) or u.b = any (v_kat) order by u.o);
end;
$$;
revoke all on function public.zwilling_ereignis_profile(text) from public, anon, authenticated;
grant execute on function public.zwilling_ereignis_profile(text) to service_role;

create or replace function public.zwilling_ereignis_titel(p_art text, p_frist date)
returns text language sql immutable security definer set search_path = '' as $$
  select case p_art
    when 'planaenderung'   then 'Planänderung' || case when p_frist is not null then ' · KW ' || to_char(p_frist, 'IW') else '' end
                                || ' — Unterkunft, Material, Fahrt und Fahrzeug prüfen'
    when 'neuer_auftrag'   then 'Neuer Auftrag — Baustelle vorbereiten'
    when 'baustellenende'  then 'Baustellenende — Abschluss vorbereiten'
    when 'aufnahme'        then 'Aufnahme — Einstieg vorbereiten'
    when 'nachweis_ablauf' then 'Nachweis läuft ab — Erneuerung vorbereiten'
    when 'ln_abgelehnt'    then 'LN abgelehnt — Rücklauf prüfen'
    when 'ausfall'         then 'Schicht ohne Besetzung' || case when p_frist is not null then ' · ' || to_char(p_frist, 'DD.MM.YYYY') else '' end
  end;
$$;
revoke all on function public.zwilling_ereignis_titel(text, date) from public, anon, authenticated;
grant execute on function public.zwilling_ereignis_titel(text, date) to service_role;
