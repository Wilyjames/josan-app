-- =============================================================================
-- 20261213110000 · ZWILLING — AUSFALL SANS MOTIF, ÉVÉNEMENTS SANS TITRE LIBRE, CHOIX DE LA PROPRIÉTAIRE PROTÉGÉS
-- (Z1, correctifs du 13.12.2026 après les audits A, B et C ; clés zwilling:ein_zustand_1213 et
--  zwilling:katalog_verteilung_1213, déjà allumées). Fiche : docs/schalter/zwilling-ein-zustand-1213.md (section
-- « Correctifs 13.12 ») et docs/schalter/zwilling-katalog-verteilung-1213.md.
--
--   ① zwilling_ausfall_melden — NEUF. « Une Schicht est découverte » : la Schicht (référence HACHÉE par le poste), la date
--      et le profil qui doit agir. AUCUN motif, aucun diagnostic, aucun type d'absence, aucun nom, aucun texte libre : le
--      titre est bâti ici. Va à la Geschäftsführung et à l'Einsatzleitung (Disposition), plus le profil qui doit agir.
--      Le poste l'émet pour TOUTE absence qui découvre une Schicht confirmée (Urlaub, Krank, nicht verfügbar…) : le fait
--      ne permet donc pas de déduire un motif. Un fait fermé ne se rouvre que si sa date change.
--   ② zwilling_ereignis_melden — REMPLACÉE (create or replace, même signature). Audit C : (1) « krankmeldung »,
--      « arbeitsunfall » (et « ausfall ») sont REFUSÉS (42501) — ils passent par ①, sans motif ; le titre libre est
--      ignoré : chaque événement porte un titre fixe bâti ici. (2) un fait que son destinataire a fermé ne se rouvre plus
--      à chaque chargement (`ereignisEinmal`) : seulement si sa date change.
--   ③ zwilling_ereignis_profile — REMPLACÉE. Audit C (3) : « krankmeldung » n'est plus adressé à lnb (aucun droit santé).
--      Audit B : « ln_abgelehnt » reçoit aussi « sakra », que le catalogue prévoit (ligne a20c807223, Glocke
--      ln_abgelehnt, v = sakra). Le Sakra n'a pas de compte du bureau : il est prévenu par cette Glocke, pas par la file.
--   ④ zwilling_katalog_setzen — REMPLACÉE. Audit A : une ligne « herkunft = inhaberin » (choix de la propriétaire) ne se
--      règle plus que par la Geschäftsführung ; tout autre profil, l'Administrator compris : 42501.
--
-- ADDITIF : aucune table créée ni modifiée, aucune ligne effacée, aucune ligne du catalogue touchée ; les blocs b) et c)
-- de zwilling_ereignisse_spiegeln (20261213050000) restent neutralisés (cette fonction n'est pas réécrite).
-- Chaque fonction vérifie l'appelant (zwilling_zustand_garde / zwilling_buero_garde, puis son profil).
-- Inverse : supabase/rollback/20261213110500_zwilling_ausfall_inverse.sql (remet les corps d'hier, ferme ①).
-- =============================================================================

-- ③ les profils d'un événement ----------------------------------------------------------------------------------------
-- Z1 fusion (13.12) : corps de 20261213110000_zwilling_katalog_ueberall (fix3, catalogue sous zwilling:katalog_ueberall_1213) repris tel quel,
--   avec les listes d'hier corrigées ici (krankmeldung sans lnb, sakra pour ln_abgelehnt, ausfall) ; ausfall reste sur sa liste fixe comme krankmeldung.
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

-- le titre fixe d'un événement (jamais un texte venu du poste)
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

-- ② un événement du ch. 13 : titre fixe, jamais de santé, un fait fermé ne se rouvre que s'il a changé ---------------
create or replace function public.zwilling_ereignis_melden(p_art text, p_objekt_art text, p_objekt_ref text, p_titel text, p_frist date default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_prof text[];
  v_id text;
  v_titel text;
begin
  ich := public.zwilling_zustand_garde();
  if p_art in ('krankmeldung', 'arbeitsunfall', 'ausfall') then
    -- santé : jamais par cette porte (ni type, ni motif) ; une Schicht découverte passe par zwilling_ausfall_melden
    raise exception 'Dieses Ereignis läuft über die Ausfallmeldung' using errcode = '42501';
  end if;
  v_prof := public.zwilling_ereignis_profile(p_art);
  v_titel := public.zwilling_ereignis_titel(p_art, p_frist);
  if v_prof is null or v_titel is null then raise exception 'Unbekanntes Ereignis' using errcode = '22023'; end if;
  if coalesce(p_objekt_ref, '') !~ '^[A-Za-z0-9_:.#|-]{1,120}$'
     or p_objekt_art not in ('person', 'schicht', 'baustelle', 'lv_position', 'fahrzeug', 'unterkunft', 'ln', 'dokument', 'projekt') then
    raise exception 'Ungültiges Ereignis' using errcode = '22023';
  end if;
  v_id := lower('ereignis:' || p_art || ':' || p_objekt_art || ':' || p_objekt_ref);
  if v_id !~ '^[a-z0-9_:.#|-]{3,200}$' then raise exception 'Ungültiges Ereignis' using errcode = '22023'; end if;
  insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, geschuetzt, melder)
  values (v_id, 'ereignis', p_art, p_art, p_objekt_art, p_objekt_ref, v_titel, p_frist, 'orange', v_prof, false, array[ich])
  on conflict (id) do update
    set titel = excluded.titel, frist = excluded.frist, letzte_am = now(),
        offen = z.offen or excluded.frist is distinct from z.frist,
        geschlossen_am = case when z.offen or excluded.frist is distinct from z.frist then null else z.geschlossen_am end;
  return jsonb_build_object('id', v_id, 'profile', to_jsonb(v_prof));
end;
$$;
revoke all on function public.zwilling_ereignis_melden(text, text, text, text, date) from public, anon;
grant execute on function public.zwilling_ereignis_melden(text, text, text, text, date) to authenticated, service_role;

-- ① une Schicht découverte : la Schicht, la date, le profil qui doit agir — rien d'autre -----------------------------
create or replace function public.zwilling_ausfall_melden(p_schicht_ref text, p_tag date, p_handelt text default 'einsatzleiter')
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_id text;
  v_handelt text := coalesce(nullif(btrim(p_handelt), ''), 'einsatzleiter');
  v_prof text[];
begin
  ich := public.zwilling_zustand_garde();
  -- qui écrit le plan (la porte qui découvre la Schicht) : Geschäftsführung, Administrator, Einsatzleitung, Teamleiter
  if not (public.zwilling_konto_profile(ich) && array['chefin', 'master', 'einsatzleiter', 'teamleiter']::text[]) then
    raise exception 'Nur wer den Plan führt' using errcode = '42501';
  end if;
  if coalesce(p_schicht_ref, '') !~ '^[0-9a-f]{16}$' or p_tag is null or not (v_handelt = any (public.zwilling_buero_profile())) then
    raise exception 'Ungültige Ausfallmeldung' using errcode = '22023';
  end if;
  v_id := 'ereignis:ausfall:schicht:' || p_schicht_ref;
  select coalesce(array_agg(distinct x order by x), '{}'::text[]) into v_prof
    from unnest(public.zwilling_ereignis_profile('ausfall') || v_handelt) x;
  insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, daten, frist, schwere, inhaber, geschuetzt, melder)
  values (v_id, 'ereignis', 'ausfall', 'ausfall', 'schicht', p_schicht_ref, public.zwilling_ereignis_titel('ausfall', p_tag),
          jsonb_build_object('tag', to_char(p_tag, 'YYYY-MM-DD'), 'handelt', v_handelt, 'ziel', 'plan',
                             'ursache', 'Ersatz finden oder Einsatz anpassen'),
          p_tag, 'rot', v_prof, false, array[ich])
  on conflict (id) do update
    set titel = excluded.titel, daten = excluded.daten, frist = excluded.frist, letzte_am = now(),
        inhaber = (select coalesce(array_agg(distinct y order by y), '{}'::text[]) from unnest(z.inhaber || excluded.inhaber) y),
        offen = z.offen or excluded.frist is distinct from z.frist,
        geschlossen_am = case when z.offen or excluded.frist is distinct from z.frist then null else z.geschlossen_am end;
  return jsonb_build_object('id', v_id, 'profile', to_jsonb(v_prof));
end;
$$;
revoke all on function public.zwilling_ausfall_melden(text, date, text) from public, anon;
grant execute on function public.zwilling_ausfall_melden(text, date, text) to authenticated, service_role;

-- ④ régler une ligne du catalogue : une ligne choisie par la propriétaire ne se règle que par elle ---------------------
create or replace function public.zwilling_katalog_setzen(p_id text, p_profile text[], p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_alt public.zwilling_katalog%rowtype;
  v_neu text[];
  v_von text;
begin
  ich := public.zwilling_buero_garde();
  if not public.zwilling_darf_regeln(ich) then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  select * into v_alt from public.zwilling_katalog where id = p_id for update;
  if not found then raise exception 'Unbekannte Katalogzeile' using errcode = '22023'; end if;
  if v_alt.herkunft = 'inhaberin' and not ('chefin' = any (public.zwilling_konto_profile(ich))) then
    raise exception 'Entscheidung der Inhaberin: nur die Geschäftsführung' using errcode = '42501';
  end if;
  select coalesce(array_agg(distinct x order by x), '{}'::text[]) into v_neu
    from unnest(coalesce(p_profile, '{}'::text[])) x
   where x = any (public.zwilling_buero_profile() || array['mitarbeiter', 'sakra', 'cockpit']::text[]);
  if cardinality(v_neu) = 0 or cardinality(v_neu) <> (select count(distinct y) from unnest(p_profile) y) then
    raise exception 'Mindestens ein bekanntes Profil' using errcode = '22023';
  end if;
  v_von := case when 'chefin' = any (public.zwilling_konto_profile(ich)) then 'inhaberin' else 'administrator' end;
  update public.zwilling_katalog
     set profile = v_neu, herkunft = v_von, geaendert_am = now(), geaendert_von = ich
   where id = p_id;
  insert into public.zwilling_katalog_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('zeile', p_id, jsonb_build_object('v', to_jsonb(v_alt.profile), 'herkunft', v_alt.herkunft),
          jsonb_build_object('v', to_jsonb(v_neu), 'herkunft', v_von), nullif(btrim(coalesce(p_grund, '')), ''), ich,
          case when v_von = 'inhaberin' then 'chefin' else 'master' end);
  return jsonb_build_object('id', p_id, 'v', to_jsonb(v_neu), 'herkunft', v_von, 'vorher', to_jsonb(v_alt.profile));
end;
$$;
revoke all on function public.zwilling_katalog_setzen(text, text[], text) from public, anon;
grant execute on function public.zwilling_katalog_setzen(text, text[], text) to authenticated, service_role;
