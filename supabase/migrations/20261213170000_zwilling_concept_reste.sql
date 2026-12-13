-- =============================================================================
-- 20261213170000 · ZWILLING — LE RESTE DU CONCEPT : DOSSIER DES DÉCISIONS, TITULAIRES, PERTURBATIONS
-- (Z1, C-reste, 13.12.2026 ; clé zwilling:concept_reste_1213 ; fiche docs/schalter/zwilling-concept-reste-1213.md).
--
-- ADDITIF SEULEMENT : aucune table créée ni modifiée, rien n'est jamais effacé, AUCUNE table de paie n'est lue.
--   · zwilling_dossier_lesen (concept A ch. 7 « Le Dossier garde chaque décision du régulateur ») : UNE lecture des deux
--     journaux qui existent déjà — zwilling_regler_verlauf (Fristen, Soll des objectifs, autonomie, scénarios) et
--     zwilling_soll_verlauf (Soll de la chaîne) — dans l'ordre du temps. Leitung seulement (Geschäftsführung, Administrator).
--   · zwilling_regler_titulare (M4.7 « nombre de comptes au lieu du titulaire ») : pour chaque profil du bureau, QUI le tient
--     (nom du compte actif) et s'il est absent aujourd'hui. Leitung seulement.
--   · zwilling_ereignis_profile et zwilling_ereignis_titel remplacées par un SUR-ENSEMBLE des corps de 20261213110500
--     (concept A ch. 2 « Sperrpause et panne non suivies ») : tout ce qui existait, à l'identique (catalogue de fix3,
--     listes de fix1, ausfall) ; « sperrpause » et « panne » ne sont connus QUE clé allumée (éteinte : null →
--     « Unbekanntes Ereignis », comme hier).
-- AUS : 55000 sur les deux lectures ; les deux événements neufs inconnus — l'app d'hier.
-- Dépend de 20261213030000 (profils du bureau), 20261213050000 (événements), 20261213060000 (Soll), 20261213090000 (Regler),
-- 20261213110000 / 20261213110500 (catalogue partout, Ausfall : les corps repris en ③).
-- =============================================================================

create or replace function public.zwilling_concept_reste_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:concept_reste_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_concept_reste_an() from public, anon, authenticated;
grant execute on function public.zwilling_concept_reste_an() to service_role;

-- la garde : bureau + Regler allumé (zwilling_regler_garde), clé du reste allumée, Leitung
create or replace function public.zwilling_concept_reste_garde()
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  ich := public.zwilling_regler_garde();
  if not public.zwilling_concept_reste_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if public.zwilling_regler_leitung(ich) is null then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  return ich;
end;
$$;
revoke all on function public.zwilling_concept_reste_garde() from public, anon, authenticated;
grant execute on function public.zwilling_concept_reste_garde() to service_role;

-- ① le Dossier : chaque décision du régulateur, une seule liste (les 120 dernières)
create or replace function public.zwilling_dossier_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_concept_reste_garde();
  return jsonb_build_object(
    'eintraege', coalesce((select jsonb_agg(x order by (x ->> 'am') desc) from (
        select jsonb_build_object('quelle', 'regler', 'art', h.art, 'ziel', h.ziel, 'vorher', h.vorher, 'nachher', h.nachher,
                                  'grund', h.grund, 'von_profil', h.von_profil, 'am', h.am) x, h.am
          from public.zwilling_regler_verlauf h
        union all
        select jsonb_build_object('quelle', 'kette', 'art', 'soll', 'ziel', s.ziel, 'vorher', s.vorher, 'nachher', s.nachher,
                                  'grund', null, 'von_profil', s.von_profil, 'am', s.am) x, s.am
          from public.zwilling_soll_verlauf s
        order by 2 desc limit 120) q), '[]'::jsonb),
    'gelesen_am', now());
end;
$$;
revoke all on function public.zwilling_dossier_lesen() from public, anon;
grant execute on function public.zwilling_dossier_lesen() to authenticated, service_role;

-- ② les titulaires de chaque profil du bureau (comptes actifs ; absent = fenêtre d'absence connue ce jour)
create or replace function public.zwilling_regler_titulare()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
begin
  perform public.zwilling_concept_reste_garde();
  return coalesce((select jsonb_agg(jsonb_build_object('profil', b,
            'titulare', coalesce((select jsonb_agg(jsonb_build_object('name', coalesce(nullif(btrim(p.name), ''), 'Ohne Namen'),
                                    'abwesend', public.zwilling_konto_abwesend(p.id, v_tag)) order by p.name)
                                  from public.profiles p where p.id = any (public.zwilling_profil_konten(b))), '[]'::jsonb),
            'vertretung', (select v.vertretung from public.zwilling_vertretung v where v.profil = b)) order by o)
          from unnest(public.zwilling_buero_profile()) with ordinality u(b, o)), '[]'::jsonb);
end;
$$;
revoke all on function public.zwilling_regler_titulare() from public, anon;
grant execute on function public.zwilling_regler_titulare() to authenticated, service_role;

-- ③ les perturbations : Sperrpause (une Sperrpause tombe ou glisse) et Panne (un véhicule tombe en panne).
--   Corps posés par 20261213110500_zwilling_ausfall (fix3 + fix1) repris MOT POUR MOT ; seules les deux lignes neuves s'ajoutent
--   (profils : seulement clé allumée ; titre fixe : jamais un texte venu du poste). zwilling_ereignis_melden n'est pas touchée.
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
