-- =============================================================================
-- 20261213640700 · Q6 LIGNE 166 — « ANNEHMEN » PAR LE MÊME MÉCANISME POUR LE PLAN (Personal- et Baustelle-Ausfall)
-- (Z1 / HF3, 13.12.2026 ; clé zwilling:q6_konzept_1213, et la garde du Regler). Concept l.337 : « l'action typée est le
-- seul chemin d'écriture ; un scénario applique les mêmes actions sur une copie. Simuler et exécuter passent par le même
-- mécanisme. »
-- Dépend de 20261213090000 (Regler, zwilling_szenario, verlauf), 20261213153000 (J3 : rechnen/speichern, baustelle_stopp),
-- 20261113433610 (plan_schreiben_plan_ok), 20261213640300 (zwilling_q6_an via 640100).
--
-- POURQUOI DEUX TEMPS. Aucun serveur n'écrit le Wochenplan : seule l'app l'écrit, avec sa détection de conflit. Ouvrir ici
-- un second chemin d'écriture pourrait écraser une semaine en cours d'édition. Donc :
--   ① SIMULER (client, leitstand/simulator.js) → les « Aktionen » : les cases exactes du plan qui changent (indices
--      bloc / jour / ligne, AUCUN nom) ;
--   ② ENREGISTRER (zwilling_szenario_speichern) : le serveur vérifie chaque case sur le plan réel et garde l'empreinte
--      (md5) de la semaine simulée ;
--   ③ ÜBERNEHMEN (zwilling_szenario_uebernehmen) : droit (Leitung du Regler ET droit d'écrire le plan), Rückfrage (sans
--      « bestätigt » : le résumé, rien ne change), Übung → jamais, plan changé depuis la simulation → « neu simulieren » ;
--      puis la décision est notée (angenommen, Verlauf) et les MÊMES Aktionen sont rendues à l'app ;
--   ④ l'app applique ces cases par son chemin d'écriture habituel, puis confirme (zwilling_szenario_angewendet : combien
--      appliquées, combien refusées → Verlauf, une seule fois).
-- Sortes neuves : « ausfall_personal » (la case perd sa personne, la Funktion reste : le besoin reste ouvert),
-- « plan_baustelle » (la case du chantier est retirée). Les autres (ablauf_ausfall, fahrgemeinschaft) : pas ici.
--
-- Objets existants changés, sans perte : la contrainte zwilling_szenario.art est ÉLARGIE de deux valeurs ;
-- zwilling_szenario_rechnen et zwilling_szenario_speichern sont reposées sur leur dernier texte (153000) + les sortes neuves ;
-- zwilling_szenario_annehmen (corps de t7 627100, lui-même sur 090000) refuse désormais les deux sortes du plan
-- (les branches d'hier recopiées au caractère près). L'inverse (supabase/rollback) rend les textes de 153000.
-- AUS (clé q6 absente ou ≠ « an ») : les sortes neuves répondent 55000 ; frist, vertretung, baustelle_stopp inchangées.
-- AUCUNE table de paie n'est lue. Aucun nom de personne n'entre ni ne sort.
-- =============================================================================

alter table public.zwilling_szenario drop constraint if exists zwilling_szenario_art_check;
alter table public.zwilling_szenario add constraint zwilling_szenario_art_check
  check (art in ('frist', 'vertretung', 'baustelle_stopp', 'ausfall_personal', 'plan_baustelle'));
comment on table public.zwilling_szenario is 'Z1 (13.12.2026) : un scénario sur la copie commune (Fristen, Vertretung, Baustellen-Stopp — J3 ; Personal- et Baustelle-Ausfall du plan — Q6 l.166) ; training = jamais appliqué. Nie löschen.';

-- La semaine du plan telle qu'elle est stockée (texte), ou null.
create or replace function public.zwilling_q6_plan_woche(p_tag text)
returns text language sql stable security definer set search_path = '' as $$
  select s.value from public.app_state s where s.key = 'plan:week:' || p_tag;
$$;

-- « ausfall_personal » / « plan_baustelle » :
--   {"woche": "<tag>", "aktionen": [{"b": 0–199, "t": 0–6, "p": 0–199}, …] (1–400, sans doublon),
--    "funktion": t (≤ 40, ausfall) | "baustelle": t (≤ 120, plan_baustelle), "anzahl": 1–20 (ausfall),
--    "zeilen": [{"key": t, "heute": n|null, "simuliert": n|null}, …] (≤ 12 : les nombres simulés, rendus tels quels)}
-- Chaque case doit exister dans la semaine RÉELLE et porter une personne. → { art, woche, zellen, zeilen, stand }.
create or replace function public.zwilling_q6_plan_szenario_rechnen(p_art text, p_eingaben jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_tag   text := p_eingaben ->> 'woche';
  v_roh   text;
  v_w     jsonb;
  a       jsonb;
  v_zelle jsonb;
  v_n     int;
begin
  if not public.zwilling_q6_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if coalesce(v_tag, '') = '' or char_length(v_tag) > 40 or v_tag !~ '^[0-9A-Za-z._-]+$'
     or jsonb_typeof(p_eingaben -> 'aktionen') is distinct from 'array'
     or jsonb_array_length(p_eingaben -> 'aktionen') = 0 or jsonb_array_length(p_eingaben -> 'aktionen') > 400
     or exists (select 1 from jsonb_array_elements(p_eingaben -> 'aktionen') e
                 where coalesce(jsonb_typeof(e), '') <> 'object'
                    or coalesce(e ->> 'b', '') !~ '^\d{1,3}$' or (e ->> 'b')::int > 199
                    or coalesce(e ->> 't', '') !~ '^[0-6]$'
                    or coalesce(e ->> 'p', '') !~ '^\d{1,3}$' or (e ->> 'p')::int > 199)
     or (select count(distinct (e ->> 'b') || ':' || (e ->> 't') || ':' || (e ->> 'p')) from jsonb_array_elements(p_eingaben -> 'aktionen') e)
        <> jsonb_array_length(p_eingaben -> 'aktionen')
     or (p_art = 'ausfall_personal' and (coalesce(btrim(p_eingaben ->> 'funktion'), '') = '' or char_length(p_eingaben ->> 'funktion') > 40
                                         or coalesce(p_eingaben ->> 'anzahl', '') !~ '^\d{1,2}$' or (p_eingaben ->> 'anzahl')::int not between 1 and 20))
     or (p_art = 'plan_baustelle' and (coalesce(btrim(p_eingaben ->> 'baustelle'), '') = '' or char_length(p_eingaben ->> 'baustelle') > 120))
     or (p_eingaben ? 'zeilen' and (jsonb_typeof(p_eingaben -> 'zeilen') <> 'array' or jsonb_array_length(p_eingaben -> 'zeilen') > 12
         or exists (select 1 from jsonb_array_elements(p_eingaben -> 'zeilen') z
                     where coalesce(jsonb_typeof(z), '') <> 'object' or coalesce(z ->> 'key', '') !~ '^[a-z:_0-9]{1,40}$'
                        or coalesce(jsonb_typeof(z -> 'heute'), 'null') not in ('number', 'null')
                        or coalesce(jsonb_typeof(z -> 'simuliert'), 'null') not in ('number', 'null')))) then
    raise exception 'Ungültiges Szenario' using errcode = '22023';
  end if;
  v_roh := public.zwilling_q6_plan_woche(v_tag);
  begin v_w := v_roh::jsonb; exception when others then v_w := null; end;
  if v_w is null or coalesce(jsonb_typeof(v_w -> 'blocks'), '') <> 'array' then
    raise exception 'Woche nicht im Plan' using errcode = '22023';
  end if;
  for a in select value from jsonb_array_elements(p_eingaben -> 'aktionen') loop
    v_zelle := v_w -> 'blocks' -> ((a ->> 'b')::int) -> 'p' -> ((a ->> 'p')::int) -> ((a ->> 't')::int);
    if coalesce(jsonb_typeof(v_zelle), '') <> 'array'
       or (public._uk_js_clean(public._uk_js_text(v_zelle -> 1)) = '' and public._uk_js_clean(public._uk_js_text(v_zelle -> 2)) = ''
           and public._uk_js_clean(public._uk_js_text(v_zelle -> 4)) = '' and public._uk_js_clean(public._uk_js_text(v_zelle -> 5)) = '') then
      raise exception 'Schicht nicht im Plan' using errcode = '22023';
    end if;
  end loop;
  v_n := jsonb_array_length(p_eingaben -> 'aktionen');
  return jsonb_build_object('art', p_art, 'woche', v_tag, 'zellen', v_n,
    'zeilen', coalesce((select jsonb_agg(jsonb_build_object('key', z ->> 'key', 'heute', z -> 'heute', 'simuliert', z -> 'simuliert'))
                          from jsonb_array_elements(coalesce(p_eingaben -> 'zeilen', '[]'::jsonb)) z), '[]'::jsonb),
    'stand', md5(v_roh));
end;
$$;

-- rechnen : le texte de 153000 + les deux sortes du plan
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

-- speichern : le texte de 153000 ; une sorte du plan en « entwurf » demande aussi le droit d'écrire le plan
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

-- ③ übernehmen : Rückfrage, droit, plan inchangé, puis la décision et les Aktionen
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

-- ④ ce que l'app a appliqué, une fois, par qui a accepté (ou la Leitung)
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

-- annehmen : le corps le plus récent, celui de t7 (20261213627100_q5_t7_szenario_genau : refus PT409 « Seit der Simulation
-- geändert » sous zwilling:q5_t7_1213, trace du résultat montré), recopié au caractère près ; seul ajout : une sorte du plan
-- n'y passe jamais (elle n'appliquerait rien et serait notée « angenommen »). Les deux fonctions d'aide de t7 sont reposées
-- ici à l'identique (create or replace, même texte) : la migration tient seule sur cette branche, et après la fusion de
-- t7 elle ne change rien à leur texte.
create or replace function public.zwilling_q5_t7_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:q5_t7_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;

create or replace function public.zwilling_szenario_veraltet(p_art text, p_eingaben jsonb, p_seit timestamptz)
returns boolean language sql stable security definer set search_path = '' as $$
  select case
    when p_art = 'frist' then exists (
      select 1 from public.zwilling_frist f
       where f.art = 'schritt' and f.geaendert_am > p_seit
         and split_part(f.element, '#', 1) in (select e ->> 'modell' from jsonb_array_elements(coalesce(p_eingaben -> 'fristen', '[]'::jsonb)) e))
    when p_art = 'vertretung' then exists (select 1 from public.zwilling_vertretung v where v.geaendert_am > p_seit)
    else false end;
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

do $q6u$
begin
  revoke all on function public.zwilling_q6_plan_woche(text) from public, anon, authenticated;
  grant execute on function public.zwilling_q6_plan_woche(text) to service_role;
  revoke all on function public.zwilling_q6_plan_szenario_rechnen(text, jsonb) from public, anon, authenticated;
  grant execute on function public.zwilling_q6_plan_szenario_rechnen(text, jsonb) to service_role;
  revoke all on function public.zwilling_szenario_rechnen(text, jsonb) from public, anon, authenticated;
  grant execute on function public.zwilling_szenario_rechnen(text, jsonb) to service_role;
  revoke all on function public.zwilling_szenario_speichern(text, text, text, jsonb) from public, anon;
  grant execute on function public.zwilling_szenario_speichern(text, text, text, jsonb) to authenticated, service_role;
  revoke all on function public.zwilling_q5_t7_an() from public, anon, authenticated;
  grant execute on function public.zwilling_q5_t7_an() to service_role;
  revoke all on function public.zwilling_szenario_veraltet(text, jsonb, timestamptz) from public, anon, authenticated;
  grant execute on function public.zwilling_szenario_veraltet(text, jsonb, timestamptz) to service_role;
  revoke all on function public.zwilling_szenario_annehmen(uuid) from public, anon;
  grant execute on function public.zwilling_szenario_annehmen(uuid) to authenticated, service_role;
  revoke all on function public.zwilling_szenario_uebernehmen(uuid, boolean) from public, anon;
  grant execute on function public.zwilling_szenario_uebernehmen(uuid, boolean) to authenticated, service_role;
  revoke all on function public.zwilling_szenario_angewendet(uuid, int, int) from public, anon;
  grant execute on function public.zwilling_szenario_angewendet(uuid, int, int) to authenticated, service_role;
end;
$q6u$;
