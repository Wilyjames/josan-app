-- ============================================================
--  Inverse de 20261219503600_v2_chat_ereignis : zwilling_ereignis_profile et zwilling_ereignis_titel reviennent au corps
--  de 20261213170000 au caractère près (sans `chat_problem`). Puis la fonction-clé, que plus rien n'appelle, est retirée
--  (C2-RELECTURE-SQL-C2, 19.12 : l'inverse ne laisse rien, comme 20261218510000_inverse ; banc relecture-sql-c2-1219-pglite).
--  Les faits `ereignis:chat_problem:*` déjà écrits restent (rien n'est effacé) ; la porte refuse les nouveaux (22023).
-- ============================================================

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
    when 'sperrpause'        then case when public.zwilling_concept_reste_an() then array['einsatzleiter', 'projektmanager', 'fahrgemeinschaft', 'unterkunft', 'lnb'] end
    when 'panne'             then case when public.zwilling_concept_reste_an() then array['fuhrpark', 'einsatzleiter', 'fahrgemeinschaft'] end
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
    when 'sperrpause'      then 'Sperrpause entfällt — Einsatz, Fahrt und Unterkunft prüfen'
    when 'panne'           then 'Panne am Fahrzeug — Ersatz und Fahrt prüfen'
  end;
$$;
revoke all on function public.zwilling_ereignis_titel(text, date) from public, anon, authenticated;
grant execute on function public.zwilling_ereignis_titel(text, date) to service_role;

drop function if exists public.zwilling_chat_ereignis_an();
