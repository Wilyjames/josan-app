-- =============================================================================
-- 20261213730400 · ZWILLING — Q6 l.166, RESTE (arbitrage Z1 13.12) : « Simuler et exécuter passent par le même
-- mécanisme » pour les trois sortes simulées sans suite : fahrgemeinschaft, ablauf_ausfall, neue_baustelle.
-- Le serveur enregistre la décision, comme pour 640700 : Rückfrage puis décision, Leitung seulement, Übung jamais, base
-- changée depuis la simulation → refus (« plan_geaendert » / « vertretung_geaendert »), Verlauf. Il n'écrit RIEN d'autre :
--   · fahrgemeinschaft : l'app rejoue fgAnalyse avec la stufe du scénario et enregistre les Vorschläge par le chemin du
--     module (fgVorschlagRepository.speichern) ; la confirmation reste le « Bestätigen » de la Fahrgemeinschaft ;
--     zwilling_szenario_angewendet compte les groupes posés ;
--   · ablauf_ausfall : l'app ouvre l'écran Vertretung/Abwesenheit du Netz Cockpit ; la personne décide. La garde santé de
--     N3 (zwilling_ereignis_melden refuse « ausfall ») n'est PAS touchée ; une porte « funktion_ausfall » reste à N3 ;
--   · neue_baustelle : l'app ouvre le formulaire « Neues Projekt » existant, von/bis préremplis ; la personne enregistre.
-- Reposées sur leur dernier texte : zwilling_szenario_rechnen (640800), zwilling_szenario_uebernehmen et
-- zwilling_szenario_angewendet (640700), zwilling_szenario_annehmen (730300) — + les branches neuves, rien d'autre.
-- Deux fonctions neuves (zwilling_q6_ablauf_stand, zwilling_q6_weitere_rechnen), service_role seul. Contrainte élargie.
-- AUS (clé zwilling:q6_konzept_1213 absente ou ≠ « an ») : les sortes neuves répondent 55000 ; le reste inchangé.
-- AUCUNE table de paie n'est lue. Aucun nom de personne n'entre ni ne sort. ADDITIF ; inverse dans supabase/rollback.
-- =============================================================================

alter table public.zwilling_szenario drop constraint if exists zwilling_szenario_art_check;
alter table public.zwilling_szenario add constraint zwilling_szenario_art_check
  check (art in ('frist', 'vertretung', 'baustelle_stopp', 'ausfall_personal', 'plan_baustelle', 'ereignis', 'plan',
                 'fahrgemeinschaft', 'ablauf_ausfall', 'neue_baustelle'));   -- l'UNION (« plan » : F2B 700000 ; arbitrage Z1)

-- La base d'un « ablauf_ausfall » : qui tient et qui remplace la Funktion (Zuordnungen) et les absences de ces personnes
-- (Fenster). Une empreinte, jamais un nom ni un identifiant en sortie.
-- HF3 (13.12, correction sur place : 730400 n'est posée nulle part) : plpgsql et non sql — le corps n'est lu qu'à l'appel ;
-- la pose ne dépend plus de l'ordre où tagesbericht_zuordnungen / _fenster sont posées (bancs pglite de Tagesbericht).
create or replace function public.zwilling_q6_ablauf_stand(p_funktion text)
returns text language plpgsql stable security definer set search_path = '' as $$
begin
  return md5(coalesce((select jsonb_agg(jsonb_build_array(z.id, z.art, z.gueltig_ab, z.gueltig_bis, z.archiviert_am, z.geaendert_am) order by z.id)
                         from public.tagesbericht_zuordnungen z where z.funktion_id = p_funktion), '[]'::jsonb)::text
             || coalesce((select max(f.geaendert_am)::text from public.tagesbericht_fenster f
                           where f.profil_id in (select z.profil_id from public.tagesbericht_zuordnungen z where z.funktion_id = p_funktion)), ''));
end;
$$;

-- « fahrgemeinschaft » : {"woche": t, "datum": "YYYY-MM-DD", "baustelle": t (≤ 120), "szenario": A–D,
--   "stufe": streng | standard | locker | gross, "signatur": md5 des groupes simulés, "gruppen": 0–100, "zeilen": […]}
-- « ablauf_ausfall »  : {"funktion": id de tagesbericht_funktionen, "ab_tag": 0–60, "tage": 1–60, "zeilen": […]}
-- « neue_baustelle »  : {"woche": t, "personen": 1–20, "tage": 1–5, "stunden_je_tag": 1–12, "funktion": t (≤ 40, facultatif),
--   "zeilen": […]}
-- `zeilen` : les nombres simulés par l'app (≤ 12), rendus tels quels. Rien n'est écrit. → l'entrée vérifiée + « stand ».
create or replace function public.zwilling_q6_weitere_rechnen(p_art text, p_eingaben jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_tag text := p_eingaben ->> 'woche';
  v_w   jsonb;
  v_f   text := p_eingaben ->> 'funktion';
  v_name text;
  v_z   jsonb := coalesce(p_eingaben -> 'zeilen', '[]'::jsonb);
  v_n   int;
begin
  if not public.zwilling_q6_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if jsonb_typeof(p_eingaben) is distinct from 'object' or jsonb_typeof(v_z) <> 'array' or jsonb_array_length(v_z) > 12
     or exists (select 1 from jsonb_array_elements(v_z) z
                 where coalesce(jsonb_typeof(z), '') <> 'object' or coalesce(z ->> 'key', '') !~ '^[a-z:_0-9]{1,40}$'
                    or coalesce(jsonb_typeof(z -> 'heute'), 'null') not in ('number', 'null')
                    or coalesce(jsonb_typeof(z -> 'simuliert'), 'null') not in ('number', 'null')) then
    raise exception 'Ungültiges Szenario' using errcode = '22023';
  end if;
  if p_art = 'ablauf_ausfall' then
    if coalesce(v_f, '') !~ '^[a-z0-9_]{2,40}$'
       or coalesce(p_eingaben ->> 'ab_tag', '') !~ '^\d{1,2}$' or (p_eingaben ->> 'ab_tag')::int > 60
       or coalesce(p_eingaben ->> 'tage', '') !~ '^\d{1,2}$' or (p_eingaben ->> 'tage')::int not between 1 and 60 then
      raise exception 'Ungültiges Szenario' using errcode = '22023';
    end if;
    select f.name into v_name from public.tagesbericht_funktionen f where f.id = v_f and f.archiviert_am is null;
    if v_name is null then raise exception 'Unbekannte Funktion' using errcode = '22023'; end if;
    return jsonb_build_object('art', p_art, 'funktion', v_f, 'funktion_name', v_name,
      'ab_tag', (p_eingaben ->> 'ab_tag')::int, 'tage', (p_eingaben ->> 'tage')::int, 'zeilen', v_z,
      'stand', public.zwilling_q6_ablauf_stand(v_f));
  end if;
  -- fahrgemeinschaft, neue_baustelle : sur une semaine RÉELLE du plan
  if coalesce(v_tag, '') = '' or char_length(v_tag) > 40 or v_tag !~ '^[0-9A-Za-z._-]+$' then
    raise exception 'Ungültiges Szenario' using errcode = '22023';
  end if;
  begin v_w := public.zwilling_q6_plan_woche(v_tag)::jsonb; exception when others then v_w := null; end;
  if v_w is null or coalesce(jsonb_typeof(v_w -> 'blocks'), '') <> 'array' then
    raise exception 'Woche nicht im Plan' using errcode = '22023';
  end if;
  if p_art = 'fahrgemeinschaft' then
    if coalesce(p_eingaben ->> 'datum', '') !~ '^\d{4}-\d{2}-\d{2}$'
       or coalesce(btrim(p_eingaben ->> 'baustelle'), '') = '' or char_length(p_eingaben ->> 'baustelle') > 120
       or coalesce(p_eingaben ->> 'szenario', '') !~ '^[A-D]$'
       or coalesce(p_eingaben ->> 'stufe', '') not in ('streng', 'standard', 'locker', 'gross')
       or coalesce(p_eingaben ->> 'signatur', '') !~ '^[0-9a-f]{32}$'
       or coalesce(p_eingaben ->> 'gruppen', '') !~ '^\d{1,3}$' or (p_eingaben ->> 'gruppen')::int > 100 then
      raise exception 'Ungültiges Szenario' using errcode = '22023';
    end if;
    begin perform (p_eingaben ->> 'datum')::date; exception when others then raise exception 'Ungültiges Szenario' using errcode = '22023'; end;
    return jsonb_build_object('art', p_art, 'woche', v_tag, 'datum', p_eingaben ->> 'datum', 'baustelle', btrim(p_eingaben ->> 'baustelle'),
      'szenario', p_eingaben ->> 'szenario', 'stufe', p_eingaben ->> 'stufe', 'signatur', p_eingaben ->> 'signatur',
      'gruppen', (p_eingaben ->> 'gruppen')::int, 'zeilen', v_z, 'stand', md5(public.zwilling_q6_plan_woche(v_tag)));
  end if;
  if p_art = 'neue_baustelle' then
    if coalesce(p_eingaben ->> 'personen', '') !~ '^\d{1,2}$' or (p_eingaben ->> 'personen')::int not between 1 and 20
       or coalesce(p_eingaben ->> 'tage', '') !~ '^[1-5]$'
       or coalesce(p_eingaben ->> 'stunden_je_tag', '') !~ '^\d{1,2}$' or (p_eingaben ->> 'stunden_je_tag')::int not between 1 and 12
       or char_length(coalesce(v_f, '')) > 40 then
      raise exception 'Ungültiges Szenario' using errcode = '22023';
    end if;
    v_n := (p_eingaben ->> 'personen')::int * (p_eingaben ->> 'tage')::int;
    return jsonb_build_object('art', p_art, 'woche', v_tag, 'personen', (p_eingaben ->> 'personen')::int,
      'tage', (p_eingaben ->> 'tage')::int, 'stunden_je_tag', (p_eingaben ->> 'stunden_je_tag')::int,
      'funktion', nullif(btrim(coalesce(v_f, '')), ''), 'schichten', v_n,
      'zeilen', v_z, 'stand', md5(public.zwilling_q6_plan_woche(v_tag)));
  end if;
  raise exception 'Unbekannte Szenario-Art' using errcode = '22023';
end;
$$;

-- rechnen : le texte de 640800 + la branche des trois sortes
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
  elsif p_art in ('fahrgemeinschaft', 'ablauf_ausfall', 'neue_baustelle') then   -- Q6 l.166, reste (13.12.2026)
    return public.zwilling_q6_weitere_rechnen(p_art, p_eingaben);
  end if;
  raise exception 'Unbekannte Szenario-Art' using errcode = '22023';
end;
$$;

-- übernehmen : le texte de 640700 ; le droit du plan pour les sortes du plan seulement ; trois sortes de plus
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
  select * into s from public.zwilling_szenario where id = p_id for update;
  if not found then raise exception 'Unbekanntes Szenario' using errcode = '22023'; end if;
  if s.art not in ('ausfall_personal', 'plan_baustelle', 'fahrgemeinschaft', 'ablauf_ausfall', 'neue_baustelle') then
    raise exception 'Diese Art wird mit „Annehmen“ übernommen' using errcode = '22023';
  end if;
  -- le droit du plan seulement pour ce qui écrit dans le plan (Q6 l.166, reste : les autres sortes passent par leur module)
  if s.art in ('ausfall_personal', 'plan_baustelle') and not public.plan_schreiben_plan_ok(false) then
    raise exception 'Kein Schreibrecht für den Plan' using errcode = '42501';
  end if;
  if s.modus = 'training' then raise exception 'Eine Übung ändert nichts' using errcode = '0A000'; end if;
  if s.angenommen_am is not null or s.verworfen_am is not null then raise exception 'Szenario bereits abgeschlossen' using errcode = '22023'; end if;
  if s.art = 'ablauf_ausfall' then   -- la base de la simulation : qui tient et qui remplace la Funktion
    v_jetzt := public.zwilling_q6_ablauf_stand(s.ergebnis ->> 'funktion');
    if v_jetzt is distinct from s.ergebnis ->> 'stand' then
      return jsonb_build_object('id', p_id, 'angenommen', false, 'grund', 'vertretung_geaendert');
    end if;
  else
    v_jetzt := md5(public.zwilling_q6_plan_woche(s.ergebnis ->> 'woche'));
    if v_jetzt is distinct from s.ergebnis ->> 'stand' then
      return jsonb_build_object('id', p_id, 'angenommen', false, 'grund', 'plan_geaendert');
    end if;
  end if;
  if not coalesce(p_bestaetigt, false) then
    if s.art in ('fahrgemeinschaft', 'ablauf_ausfall', 'neue_baustelle') then
      return jsonb_build_object('id', p_id, 'rueckfrage', true, 'art', s.art, 'titel', s.titel)
        || (s.ergebnis - 'stand');
    end if;
    return jsonb_build_object('id', p_id, 'rueckfrage', true, 'art', s.art, 'titel', s.titel,
      'woche', s.ergebnis ->> 'woche', 'zellen', (s.ergebnis ->> 'zellen')::int, 'zeilen', s.ergebnis -> 'zeilen');
  end if;
  if s.art in ('fahrgemeinschaft', 'ablauf_ausfall', 'neue_baustelle') then
    update public.zwilling_szenario set angenommen_am = now(), angenommen_von = ich where id = p_id;
    insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, von, von_profil)
    values ('szenario', s.id::text, null, jsonb_build_object('titel', s.titel) || (s.ergebnis - 'stand' - 'zeilen'), ich, v_wer);
    return jsonb_build_object('id', p_id, 'angenommen', true) || (s.ergebnis - 'stand' - 'zeilen');
  end if;
  update public.zwilling_szenario set angenommen_am = now(), angenommen_von = ich where id = p_id;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, von, von_profil)
  values ('szenario', s.id::text, null,
          jsonb_build_object('titel', s.titel, 'art', s.art, 'woche', s.ergebnis ->> 'woche', 'zellen', (s.ergebnis ->> 'zellen')::int), ich, v_wer);
  return jsonb_build_object('id', p_id, 'angenommen', true, 'art', s.art, 'woche', s.ergebnis ->> 'woche',
    'aktionen', s.eingaben -> 'aktionen');
end;
$$;

-- angewendet : le texte de 640700 ; aussi les groupes de la Fahrgemeinschaft
create or replace function public.zwilling_szenario_angewendet(p_id uuid, p_ok int, p_fehler int)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_wer text;
  s public.zwilling_szenario%rowtype;
  v_max int;
begin
  ich := public.zwilling_regler_garde();
  if not public.zwilling_q6_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  v_wer := public.zwilling_regler_leitung(ich);
  select * into s from public.zwilling_szenario where id = p_id for update;
  if not found or s.angenommen_am is null or s.art not in ('ausfall_personal', 'plan_baustelle', 'fahrgemeinschaft') then
    raise exception 'Kein übernommenes Szenario' using errcode = '22023';
  end if;
  if s.angenommen_von is distinct from ich and v_wer is null then raise exception 'Nur wer übernommen hat, oder die Leitung' using errcode = '42501'; end if;
  v_max := coalesce((s.ergebnis ->> 'zellen')::int, (s.ergebnis ->> 'gruppen')::int, 0);   -- Fahrgemeinschaft : les groupes
  if p_ok is null or p_fehler is null or p_ok < 0 or p_fehler < 0 or p_ok + p_fehler > v_max then
    raise exception 'Ungültige Angabe' using errcode = '22023';
  end if;
  if exists (select 1 from public.zwilling_regler_verlauf v where v.art = 'szenario' and v.ziel = s.id::text || ':angewendet') then
    raise exception 'Bereits gemeldet' using errcode = '22023';
  end if;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, von, von_profil)
  values ('szenario', s.id::text || ':angewendet', null,
          jsonb_build_object('angewendet', p_ok, 'abgelehnt', p_fehler, 'zellen', (s.ergebnis ->> 'zellen')::int)
          || case when s.art = 'fahrgemeinschaft' then jsonb_build_object('gruppen', v_max) else '{}'::jsonb end, ich, v_wer);
  return jsonb_build_object('id', p_id, 'angewendet', p_ok, 'abgelehnt', p_fehler);
end;
$$;

-- annehmen : le texte de 730300 (corps de t7 627100) ; les sortes neuves passent aussi par übernehmen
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
  if s.art in ('ausfall_personal', 'plan_baustelle', 'fahrgemeinschaft', 'ablauf_ausfall', 'neue_baustelle') then   -- Q6 l.166 : übernehmen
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

do $q6r$
begin
  revoke all on function public.zwilling_q6_ablauf_stand(text) from public, anon, authenticated;
  grant execute on function public.zwilling_q6_ablauf_stand(text) to service_role;
  revoke all on function public.zwilling_q6_weitere_rechnen(text, jsonb) from public, anon, authenticated;
  grant execute on function public.zwilling_q6_weitere_rechnen(text, jsonb) to service_role;
  revoke all on function public.zwilling_szenario_rechnen(text, jsonb) from public, anon, authenticated;
  grant execute on function public.zwilling_szenario_rechnen(text, jsonb) to service_role;
  revoke all on function public.zwilling_szenario_uebernehmen(uuid, boolean) from public, anon;
  grant execute on function public.zwilling_szenario_uebernehmen(uuid, boolean) to authenticated, service_role;
  revoke all on function public.zwilling_szenario_angewendet(uuid, int, int) from public, anon;
  grant execute on function public.zwilling_szenario_angewendet(uuid, int, int) to authenticated, service_role;
  revoke all on function public.zwilling_szenario_annehmen(uuid) from public, anon;
  grant execute on function public.zwilling_szenario_annehmen(uuid) to authenticated, service_role;
end;
$q6r$;
