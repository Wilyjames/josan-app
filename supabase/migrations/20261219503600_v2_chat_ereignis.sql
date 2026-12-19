-- ============================================================
--  V2 · F16 (compte 2, 19.12.2026) — CANAL CHAT → ÉVÉNEMENT (concept §12.1, §12.2 ; audit L5). Clé serveur zwilling:chat_ereignis_1219.
--  Un message marqué « Problem » dans le chat d'une Baustelle devient un fait `ereignis` par la MÊME porte
--  zwilling_ereignis_melden (inchangée, non redéfinie ici) : une sorte de plus, `chat_problem`, objet `baustelle`.
--  JAMAIS le texte du message : la porte ignore déjà p_titel (le serveur bâtit le titre, zwilling_ereignis_titel) ;
--  l'objet est le HACHAGE de la Baustelle, la frist le jour du message. Ni nom, ni texte, ni motif.
--  Ce fichier : une fonction neuve (la clé) ; zwilling_ereignis_profile et zwilling_ereignis_titel = le corps de
--  20261213170000 au caractère près + une seule clause `chat_problem` chacune. Aucune garde touchée
--  (zwilling_zustand_garde, zwilling_ereignis_melden : intactes) ; aucune table, aucune ligne écrite.
--  Clé AUS (défaut) : zwilling_ereignis_profile('chat_problem') = null → la porte répond « Unbekanntes Ereignis »
--  (22023), comme avant ce fichier. Inverse : supabase/rollback/20261219503600_v2_chat_ereignis_inverse.sql.
-- ============================================================

create or replace function public.zwilling_chat_ereignis_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:chat_ereignis_1219' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_chat_ereignis_an() from public, anon, authenticated;
grant execute on function public.zwilling_chat_ereignis_an() to service_role;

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
    when 'chat_problem'      then case when public.zwilling_chat_ereignis_an() then array['einsatzleiter', 'projektmanager'] end   -- V2 F16 : clé zwilling:chat_ereignis_1219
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
    when 'chat_problem'    then 'Problem im Baustellen-Chat' || case when p_frist is not null then ' · ' || to_char(p_frist, 'DD.MM.YYYY') else '' end
                                || ' — Lage vor Ort klären'
  end;
$$;
revoke all on function public.zwilling_ereignis_titel(text, date) from public, anon, authenticated;
grant execute on function public.zwilling_ereignis_titel(text, date) to service_role;
