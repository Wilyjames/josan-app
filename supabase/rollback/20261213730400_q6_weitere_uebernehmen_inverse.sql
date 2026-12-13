-- =============================================================================
-- INVERSE de 20261213730400_q6_weitere_uebernehmen : rechnen reprend le texte de 640800, übernehmen et angewendet celui
-- de 640700, annehmen celui de 730300, au caractère près. La contrainte revient à la liste de 700000 (l'union) en NOT VALID : les
-- scénarios déjà enregistrés des trois sortes restent, avec leur Verlauf ; aucune ligne n'est effacée ni modifiée. Les
-- deux fonctions neuves restent (rechnen ne les appelle plus). À ne jouer qu'à la main.
-- =============================================================================

alter table public.zwilling_szenario drop constraint if exists zwilling_szenario_art_check;
alter table public.zwilling_szenario add constraint zwilling_szenario_art_check
  check (art in ('frist', 'vertretung', 'baustelle_stopp', 'ausfall_personal', 'plan_baustelle', 'ereignis', 'plan',
                 'ablauf_ausfall', 'fahrgemeinschaft')) not valid;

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
  elsif p_art = 'ereignis' then   -- Q6 l.159 (13.12.2026)
    return public.zwilling_q6_ereignis_rechnen(p_eingaben);
  end if;
  raise exception 'Unbekannte Szenario-Art' using errcode = '22023';
end;
$$;

create or replace function public.zwilling_szenario_uebernehmen(p_id uuid, p_bestaetigt boolean default false)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_wer text;
  s public.zwilling_szenario%rowtype;
  v_jetzt text;
begin
  ich := public.zwilling_regler_garde();
  if not public.zwilling_q6_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  v_wer := public.zwilling_regler_leitung(ich);
  if v_wer is null then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  if not public.plan_schreiben_plan_ok(false) then raise exception 'Kein Schreibrecht für den Plan' using errcode = '42501'; end if;
  select * into s from public.zwilling_szenario where id = p_id for update;
  if not found then raise exception 'Unbekanntes Szenario' using errcode = '22023'; end if;
  if s.art not in ('ausfall_personal', 'plan_baustelle') then raise exception 'Diese Art wird mit „Annehmen“ übernommen' using errcode = '22023'; end if;
  if s.modus = 'training' then raise exception 'Eine Übung ändert nichts' using errcode = '0A000'; end if;
  if s.angenommen_am is not null or s.verworfen_am is not null then raise exception 'Szenario bereits abgeschlossen' using errcode = '22023'; end if;
  v_jetzt := md5(public.zwilling_q6_plan_woche(s.ergebnis ->> 'woche'));
  if v_jetzt is distinct from s.ergebnis ->> 'stand' then
    return jsonb_build_object('id', p_id, 'angenommen', false, 'grund', 'plan_geaendert');
  end if;
  if not coalesce(p_bestaetigt, false) then
    return jsonb_build_object('id', p_id, 'rueckfrage', true, 'art', s.art, 'titel', s.titel,
      'woche', s.ergebnis ->> 'woche', 'zellen', (s.ergebnis ->> 'zellen')::int, 'zeilen', s.ergebnis -> 'zeilen');
  end if;
  update public.zwilling_szenario set angenommen_am = now(), angenommen_von = ich where id = p_id;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, von, von_profil)
  values ('szenario', s.id::text, null,
          jsonb_build_object('titel', s.titel, 'art', s.art, 'woche', s.ergebnis ->> 'woche', 'zellen', (s.ergebnis ->> 'zellen')::int), ich, v_wer);
  return jsonb_build_object('id', p_id, 'angenommen', true, 'art', s.art, 'woche', s.ergebnis ->> 'woche',
    'aktionen', s.eingaben -> 'aktionen');
end;
$$;

create or replace function public.zwilling_szenario_angewendet(p_id uuid, p_ok int, p_fehler int)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_wer text;
  s public.zwilling_szenario%rowtype;
begin
  ich := public.zwilling_regler_garde();
  if not public.zwilling_q6_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  v_wer := public.zwilling_regler_leitung(ich);
  select * into s from public.zwilling_szenario where id = p_id for update;
  if not found or s.angenommen_am is null or s.art not in ('ausfall_personal', 'plan_baustelle') then
    raise exception 'Kein übernommenes Szenario' using errcode = '22023';
  end if;
  if s.angenommen_von is distinct from ich and v_wer is null then raise exception 'Nur wer übernommen hat, oder die Leitung' using errcode = '42501'; end if;
  if p_ok is null or p_fehler is null or p_ok < 0 or p_fehler < 0 or p_ok + p_fehler > (s.ergebnis ->> 'zellen')::int then
    raise exception 'Ungültige Angabe' using errcode = '22023';
  end if;
  if exists (select 1 from public.zwilling_regler_verlauf v where v.art = 'szenario' and v.ziel = s.id::text || ':angewendet') then
    raise exception 'Bereits gemeldet' using errcode = '22023';
  end if;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, von, von_profil)
  values ('szenario', s.id::text || ':angewendet', null,
          jsonb_build_object('angewendet', p_ok, 'abgelehnt', p_fehler, 'zellen', (s.ergebnis ->> 'zellen')::int), ich, v_wer);
  return jsonb_build_object('id', p_id, 'angewendet', p_ok, 'abgelehnt', p_fehler);
end;
$$;

create or replace function public.zwilling_szenario_annehmen(p_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_wer text;
  s public.zwilling_szenario%rowtype;
  e jsonb;
  x record;
  v_alt text;
begin
  ich := public.zwilling_regler_garde();
  v_wer := public.zwilling_regler_leitung(ich);
  if v_wer is null then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  select * into s from public.zwilling_szenario where id = p_id for update;
  if not found then raise exception 'Unbekanntes Szenario' using errcode = '22023'; end if;
  if s.art in ('ausfall_personal', 'plan_baustelle') then   -- Q6 l.166 : le plan passe par zwilling_szenario_uebernehmen
    raise exception 'Diese Art wird im Plan übernommen' using errcode = '22023';
  end if;
  if s.modus = 'training' then raise exception 'Eine Übung ändert nichts' using errcode = '0A000'; end if;
  if s.angenommen_am is not null or s.verworfen_am is not null then raise exception 'Szenario bereits abgeschlossen' using errcode = '22023'; end if;
  -- t7 · Q5 348 (clé zwilling:q5_t7_1213) : « exactement ce qui a été simulé » — si la base de la simulation a changé depuis
  -- (une Frist d'un des Abläufe touchés, ou une Vertretung), le résultat montré n'est plus vrai : rien n'est appliqué.
  if public.zwilling_q5_t7_an() and public.zwilling_szenario_veraltet(s.art, s.eingaben, s.erstellt_am) then
    raise exception 'Seit der Simulation geändert' using errcode = 'PT409';
  end if;
  if s.art = 'frist' then
    for e in select value from jsonb_array_elements(s.eingaben -> 'fristen') loop
      perform public.zwilling_frist_setzen('schritt', (e ->> 'modell') || '#' || (e ->> 'nr'), 'firma', '', (e ->> 'wert')::numeric, 'werktage',
                                           'Szenario: ' || s.titel);
    end loop;
  else
    for x in select key, value from jsonb_each_text(coalesce(s.eingaben -> 'vertretung', '{}'::jsonb)) loop
      select v.vertretung into v_alt from public.zwilling_vertretung v where v.profil = x.key;
      insert into public.zwilling_vertretung (profil, vertretung, geaendert_am, geaendert_von) values (x.key, x.value, now(), ich)
      on conflict (profil) do update set vertretung = excluded.vertretung, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
      insert into public.zwilling_katalog_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
      values ('vertretung', x.key, jsonb_build_object('vertretung', v_alt), jsonb_build_object('vertretung', x.value), 'Szenario: ' || s.titel, ich, v_wer);
      v_alt := null;
    end loop;
  end if;
  update public.zwilling_szenario set angenommen_am = now(), angenommen_von = ich where id = p_id;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, von, von_profil)
  values ('szenario', s.id::text, null, jsonb_build_object('titel', s.titel, 'art', s.art, 'eingaben', s.eingaben)
          || case when public.zwilling_q5_t7_an() then jsonb_build_object('ergebnis', s.ergebnis, 'simuliert_am', s.erstellt_am) else '{}'::jsonb end, ich, v_wer);
  return jsonb_build_object('id', p_id, 'angenommen', true);
end;
$$;

do $q6ri$
begin
  revoke all on function public.zwilling_szenario_rechnen(text, jsonb) from public, anon, authenticated;
  grant execute on function public.zwilling_szenario_rechnen(text, jsonb) to service_role;
  revoke all on function public.zwilling_szenario_uebernehmen(uuid, boolean) from public, anon;
  grant execute on function public.zwilling_szenario_uebernehmen(uuid, boolean) to authenticated, service_role;
  revoke all on function public.zwilling_szenario_angewendet(uuid, int, int) from public, anon;
  grant execute on function public.zwilling_szenario_angewendet(uuid, int, int) to authenticated, service_role;
  revoke all on function public.zwilling_szenario_annehmen(uuid) from public, anon;
  grant execute on function public.zwilling_szenario_annehmen(uuid) to authenticated, service_role;
end;
$q6ri$;
