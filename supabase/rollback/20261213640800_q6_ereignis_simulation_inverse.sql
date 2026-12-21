-- INVERSE de 20261213640800_q6_ereignis_simulation (Z1 / HF3, Q6 l.159 part 2, 13.12.2026).
-- Le vrai retour en arrière est la clé : zwilling:q6_konzept_1213 ≠ « an » → la sorte « ereignis » répond 55000. Cet inverse,
-- EN PLUS : ferme zwilling_q6_ereignis_rechnen ; rend à zwilling_szenario_rechnen et zwilling_szenario_speichern leur texte de
-- 20261213640700 (recopié au caractère près) ; resserre la contrainte zwilling_szenario.art à ses valeurs de 640700 en
-- NOT VALID : les Übungen « ereignis » déjà enregistrées restent. RIEN n'est effacé : ni table, ni ligne, ni fonction.
revoke execute on function public.zwilling_q6_ereignis_rechnen(jsonb) from service_role;
alter table public.zwilling_szenario drop constraint if exists zwilling_szenario_art_check;
alter table public.zwilling_szenario add constraint zwilling_szenario_art_check
  check (art in ('frist', 'vertretung', 'baustelle_stopp', 'ausfall_personal', 'plan_baustelle')) not valid;

-- le texte de 20261213640700
create or replace function public.zwilling_szenario_rechnen(p_art text, p_eingaben jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_modelle text[];
  v_out jsonb := '[]'::jsonb;
  m text;
  v_f jsonb;
  v_abw text[];
  v_vt jsonb;
  v_basis jsonb;
begin
  if p_art = 'frist' then
    if jsonb_typeof(p_eingaben -> 'fristen') is distinct from 'array' or jsonb_array_length(p_eingaben -> 'fristen') = 0
       or jsonb_array_length(p_eingaben -> 'fristen') > 20
       or exists (select 1 from jsonb_array_elements(p_eingaben -> 'fristen') e
                   where coalesce(e ->> 'modell', '') !~ '^[a-z0-9_]{2,40}$' or coalesce(e ->> 'nr', '') !~ '^[1-8]$'
                      or coalesce(e ->> 'wert', '') !~ '^\d+(\.\d+)?$' or (e ->> 'wert')::numeric <= 0 or (e ->> 'wert')::numeric > 365) then
      raise exception 'Ungültiges Szenario' using errcode = '22023';
    end if;
    select array_agg(distinct e ->> 'modell') into v_modelle from jsonb_array_elements(p_eingaben -> 'fristen') e;
    foreach m in array v_modelle loop
      select coalesce(jsonb_object_agg(e ->> 'nr', (e ->> 'wert')::numeric), '{}'::jsonb) into v_f
        from jsonb_array_elements(p_eingaben -> 'fristen') e where e ->> 'modell' = m;
      v_out := v_out || jsonb_build_array(jsonb_build_object('modell', m,
        'name', coalesce((select a.name from public.tagesbericht_ablaeufe a where a.id = m), m),
        'heute', public.zwilling_ablauf_rejeu(m, '{}'::jsonb, 28), 'simuliert', public.zwilling_ablauf_rejeu(m, v_f, 28)));
    end loop;
    return jsonb_build_object('art', 'frist', 'modelle', v_out, 'tage', 28);
  elsif p_art = 'vertretung' then
    if jsonb_typeof(p_eingaben -> 'abwesend') is distinct from 'array'
       or exists (select 1 from jsonb_array_elements_text(p_eingaben -> 'abwesend') x where not (x = any (public.zwilling_buero_profile())))
       or (p_eingaben ? 'vertretung' and jsonb_typeof(p_eingaben -> 'vertretung') <> 'object')
       or exists (select 1 from jsonb_each_text(coalesce(p_eingaben -> 'vertretung', '{}'::jsonb)) x
                   where not (x.key = any (public.zwilling_buero_profile())) or (x.value is not null and (not (x.value = any (public.zwilling_buero_profile())) or x.value = x.key))) then
      raise exception 'Ungültiges Szenario' using errcode = '22023';
    end if;
    select coalesce(array_agg(x), '{}'::text[]) into v_abw from jsonb_array_elements_text(p_eingaben -> 'abwesend') x;
    -- la Vertretung d'aujourd'hui, puis celle du scénario par-dessus
    select coalesce(jsonb_object_agg(v.profil, v.vertretung), '{}'::jsonb) into v_basis from public.zwilling_vertretung v where v.vertretung is not null;
    v_vt := v_basis || coalesce(p_eingaben -> 'vertretung', '{}'::jsonb);
    return jsonb_build_object('art', 'vertretung', 'abwesend', to_jsonb(v_abw),
      'heute', public.zwilling_vertretung_last(v_abw, v_basis), 'simuliert', public.zwilling_vertretung_last(v_abw, v_vt));
  elsif p_art = 'baustelle_stopp' then   -- J3 (13.12.2026)
    return public.zwilling_baustelle_stopp_rechnen(p_eingaben);
  elsif p_art in ('ausfall_personal', 'plan_baustelle') then   -- Q6 l.166 (13.12.2026)
    return public.zwilling_q6_plan_szenario_rechnen(p_art, p_eingaben);
  end if;
  raise exception 'Unbekannte Szenario-Art' using errcode = '22023';
end;
$$;

create or replace function public.zwilling_szenario_speichern(p_titel text, p_art text, p_modus text, p_eingaben jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_erg jsonb;
  v_id uuid;
begin
  ich := public.zwilling_regler_garde();
  if p_modus not in ('entwurf', 'training') or coalesce(btrim(p_titel), '') = '' or length(p_titel) > 120 then
    raise exception 'Ungültiges Szenario' using errcode = '22023';
  end if;
  if p_art = 'baustelle_stopp' and p_modus <> 'training' then   -- J3 (13.12.2026)
    raise exception 'Ein Baustellen-Stopp bleibt eine Übung — entschieden wird im Plan' using errcode = '0A000';
  end if;
  if p_modus = 'entwurf' and public.zwilling_regler_leitung(ich) is null then
    raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501';
  end if;
  if p_modus = 'entwurf' and p_art in ('ausfall_personal', 'plan_baustelle') and not public.plan_schreiben_plan_ok(false) then   -- Q6 l.166
    raise exception 'Kein Schreibrecht für den Plan' using errcode = '42501';
  end if;
  v_erg := public.zwilling_szenario_rechnen(p_art, p_eingaben);
  insert into public.zwilling_szenario (titel, art, modus, eingaben, ergebnis, erstellt_von)
  values (btrim(p_titel), p_art, p_modus, p_eingaben, v_erg, ich) returning id into v_id;
  return jsonb_build_object('id', v_id, 'ergebnis', v_erg);
end;
$$;
