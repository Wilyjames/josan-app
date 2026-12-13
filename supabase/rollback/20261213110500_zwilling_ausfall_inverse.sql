-- INVERSE de 20261213110500_zwilling_ausfall (Z1, 13.12.2026). N'efface rien : aucune ligne, aucune table, aucun fait.
-- Remet les corps d'hier (copiés tels quels de 20261213050000 et 20261213030000) et ferme la porte neuve de l'Ausfall.
-- Les faits « ausfall » déjà écrits restent (ouverts ou fermés), lisibles par leurs titulaires comme tout fait.
revoke execute on function public.zwilling_ausfall_melden(text, date, text) from authenticated;

-- Z1 fusion (13.12) : rend le corps posé juste avant (20261213110000_zwilling_katalog_ueberall, fix3).
create or replace function public.zwilling_ereignis_profile(p_art text)
returns text[] language plpgsql stable security definer set search_path = '' as $$
declare
  v_alt text[];
  v_kat text[];
begin
  v_alt := case p_art
    when 'krankmeldung'      then array['einsatzleiter', 'lohn', 'fahrgemeinschaft', 'unterkunft', 'lnb']
    when 'planaenderung'     then array['unterkunft', 'material', 'fahrgemeinschaft', 'fuhrpark', 'projektmanager']
    when 'neuer_auftrag'     then array['projektmanager', 'einsatzleiter', 'material', 'unterkunft']
    when 'baustellenende'    then array['material', 'unterkunft', 'lnb', 'projektmanager']
    when 'aufnahme'          then array['verwaltung', 'material', 'qm', 'lohn']
    when 'nachweis_ablauf'   then array['verwaltung', 'fuhrpark', 'einsatzleiter']
    when 'ln_abgelehnt'      then array['lnb', 'qm', 'projektmanager']
    when 'arbeitsunfall'     then array['chefin', 'fuhrpark', 'verwaltung', 'einsatzleiter', 'qm']
  end::text[];
  if v_alt is null or p_art in ('krankmeldung', 'arbeitsunfall') or not public.zwilling_ueberall_an() then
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

create or replace function public.zwilling_ereignis_melden(p_art text, p_objekt_art text, p_objekt_ref text, p_titel text, p_frist date default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_prof text[];
  v_id text;
begin
  ich := public.zwilling_zustand_garde();
  v_prof := public.zwilling_ereignis_profile(p_art);
  if v_prof is null then raise exception 'Unbekanntes Ereignis' using errcode = '22023'; end if;
  if coalesce(btrim(p_titel), '') = '' or coalesce(p_objekt_ref, '') !~ '^[A-Za-z0-9_:.#|-]{1,120}$'
     or p_objekt_art not in ('person', 'schicht', 'baustelle', 'lv_position', 'fahrzeug', 'unterkunft', 'ln', 'dokument', 'projekt') then
    raise exception 'Ungültiges Ereignis' using errcode = '22023';
  end if;
  v_id := lower('ereignis:' || p_art || ':' || p_objekt_art || ':' || p_objekt_ref);
  if v_id !~ '^[a-z0-9_:.#|-]{3,200}$' then raise exception 'Ungültiges Ereignis' using errcode = '22023'; end if;
  insert into public.zwilling_fakten as z (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, schwere, inhaber, geschuetzt, melder)
  values (v_id, 'ereignis', p_art, p_art, p_objekt_art, p_objekt_ref, left(btrim(p_titel), 300), p_frist,
          case when p_art in ('arbeitsunfall', 'krankmeldung') then 'rot' else 'orange' end, v_prof, public.zwilling_geschuetzt(p_art), array[ich])
  on conflict (id) do update set titel = excluded.titel, frist = excluded.frist, offen = true, geschlossen_am = null, letzte_am = now();
  return jsonb_build_object('id', v_id, 'profile', to_jsonb(v_prof));
end;
$$;
revoke all on function public.zwilling_ereignis_melden(text, text, text, text, date) from public, anon;
grant execute on function public.zwilling_ereignis_melden(text, text, text, text, date) to authenticated, service_role;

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
