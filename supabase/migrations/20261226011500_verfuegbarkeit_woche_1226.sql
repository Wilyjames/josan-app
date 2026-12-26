-- =============================================================================
-- 20261226011500 · « WER IST DA? » : WAS DIE EINSATZLEITUNG JE PERSON UND WOCHE SAGT (Z4, 26.12.2026, Auftrag des Chefs).
--   Form : docs/plan-1217/compte5/reprise-1226/VERFUEGBARKEIT-FORM-1226.md. Eigene Tabellen, nie public.ma_verfuegbarkeit (das Wort des Mitarbeiters bleibt seines).
--   ① verfuegbarkeit_woche : eine Zeile je Person und Montag ; stand da / nicht / weg ; tage 1 bis 7 nur mit « nicht ». Keine Zeile = die Mitarbeiterliste gilt, wie bisher.
--   ② verfuegbarkeit_woche_geprueft : wer die Woche geprüft hat, und wann.
--   ③ Drei Türen, sonst kein Weg hinein. Lesen : das Büro mit dem Recht am Plan alles ; ein Mitarbeiter nur seine Zeilen ; der Server (service_role) alles.
--      Schreiben : Einsatzleitung, Geschäftsführung, Administrator, Verwaltung, auch als weiteres Profil. Alles oder nichts, eine Schreibung nach der anderen.
--   ④ « weg » (arbeitet nicht mehr hier) : eine Aufgabe « Austritt eintragen » für die Verwaltung (state:koordination, die Liste der App) und ihre Glocke. Eine je Person.
--      Nicht mehr « weg » : die unberührte Aufgabe geht wieder ; eine schon begonnene wird « storniert », ihre Arbeit bleibt lesbar. Konto, Stammdaten, Lohn und Plan ändern sich nie.
--   ⑤ Jede Schreibung steht im Verlauf (Domäne plan). Echtzeit : Thema « tabellen », nur der Name der Tabelle (20261224024000).
--   Schlüssel der App : plan:verfuegbarkeit_woche_1226 (aus : niemand ruft diese Türen). Noch einmal ausführbar.
--   Inverse : supabase/rollback/20261226011500_verfuegbarkeit_woche_1226_inverse.sql.   Bank : src/data/__tests__/verfuegbarkeit-woche-1226-pglite.test.js
-- =============================================================================
create table if not exists public.verfuegbarkeit_woche (
  ma_id    text not null check (btrim(ma_id) <> '' and char_length(ma_id) <= 200),
  woche    date not null check (extract(isodow from woche) = 1),
  stand    text not null check (stand in ('da', 'nicht', 'weg')),
  tage     smallint[] check (tage is null or (stand = 'nicht' and cardinality(tage) between 1 and 7 and tage <@ '{1,2,3,4,5,6,7}'::smallint[])),
  grund    text check (grund is null or char_length(grund) between 1 and 80),
  von_id   uuid references public.profiles (id) on delete set null,
  von_name text,
  am       timestamptz not null default clock_timestamp(),
  primary key (ma_id, woche)
);
create index if not exists verfuegbarkeit_woche_woche_idx on public.verfuegbarkeit_woche (woche);
create index if not exists verfuegbarkeit_woche_von_idx on public.verfuegbarkeit_woche (von_id);
create table if not exists public.verfuegbarkeit_woche_geprueft (
  woche    date primary key check (extract(isodow from woche) = 1),
  von_id   uuid references public.profiles (id) on delete set null,
  von_name text,
  am       timestamptz not null default clock_timestamp()
);
create index if not exists verfuegbarkeit_woche_geprueft_von_idx on public.verfuegbarkeit_woche_geprueft (von_id);
comment on table public.verfuegbarkeit_woche is '26.12.2026 « Wer ist da? » : das Wort der Einsatzleitung je Person und Woche. Nur über verfuegbarkeit_woche_lesen / _setzen.';
comment on table public.verfuegbarkeit_woche_geprueft is '26.12.2026 « Wer ist da? » : die Woche ist geprüft, von wem und wann. Nur über verfuegbarkeit_woche_pruefen.';
alter table public.verfuegbarkeit_woche enable row level security;
alter table public.verfuegbarkeit_woche_geprueft enable row level security;
revoke all on table public.verfuegbarkeit_woche, public.verfuegbarkeit_woche_geprueft from public, anon, authenticated;
grant select, insert, update, delete on table public.verfuegbarkeit_woche, public.verfuegbarkeit_woche_geprueft to service_role;

create or replace function public.verfuegbarkeit_woche_darf_schreiben()
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and public.zwilling_konto_profile(auth.uid()) && array['einsatzleiter', 'chefin', 'master', 'verwaltung']
$$;
revoke all on function public.verfuegbarkeit_woche_darf_schreiben() from public, anon, authenticated;

create or replace function public.verfuegbarkeit_woche_zeile(z public.verfuegbarkeit_woche)
returns jsonb language sql immutable set search_path = '' as $$
  select jsonb_build_object('ma_id', z.ma_id, 'woche', z.woche, 'stand', z.stand, 'tage', z.tage, 'grund', z.grund, 'von_id', z.von_id, 'von_name', z.von_name, 'am', z.am)
$$;
revoke all on function public.verfuegbarkeit_woche_zeile(public.verfuegbarkeit_woche) from public, anon, authenticated;

create or replace function public.verfuegbarkeit_woche_lesen(p_von date, p_bis date)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_dienst boolean := auth.uid() is null and coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') = 'service_role';
  v_alle   boolean := v_dienst;
  v_ids    text[] := '{}';
begin
  if not v_dienst then
    if not exists (select 1 from public.profiles p where p.id = auth.uid() and coalesce(p.aktiv, true)) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
    v_alle := cardinality(public.zwilling_konto_profile(auth.uid())) > 0 and (public.authorize('plan.select') or public.authorize('plan.write'));
    if not v_alle then
      v_ids := public.app_state_eigene_ids();
      if coalesce(cardinality(v_ids), 0) = 0 then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
    end if;
  end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 800 then raise exception 'Zeitraum ungültig' using errcode = '22023'; end if;
  return jsonb_build_object(
    'zeilen', (select coalesce(jsonb_agg(public.verfuegbarkeit_woche_zeile(x.z) order by (x.z).woche, (x.z).ma_id), '[]'::jsonb) from (
        select z from public.verfuegbarkeit_woche z where z.woche between p_von and p_bis and (v_alle or z.ma_id = any (v_ids))
        union all   -- « weg » dauert : die letzte Zeile davor, wenn sie « weg » sagt
        select v.z from (select distinct on (z.ma_id) z, z.stand from public.verfuegbarkeit_woche z where z.woche < p_von and (v_alle or z.ma_id = any (v_ids)) order by z.ma_id, z.woche desc) v where v.stand = 'weg') x),
    'geprueft', (select coalesce(jsonb_agg(jsonb_build_object('woche', g.woche, 'von_name', g.von_name, 'am', g.am) order by g.woche), '[]'::jsonb)
                   from public.verfuegbarkeit_woche_geprueft g where v_alle and g.woche between p_von and p_bis),
    'darf_schreiben', public.verfuegbarkeit_woche_darf_schreiben());
end;
$$;
revoke all on function public.verfuegbarkeit_woche_lesen(date, date) from public, anon;
grant execute on function public.verfuegbarkeit_woche_lesen(date, date) to authenticated, service_role;

-- Ein Eintrag im Verlauf, wie ihn die App selbst schreibt. (intern)
create or replace function public.verfuegbarkeit_woche_verlauf(p_aktion text, p_name text, p_ref text, p_vorher text, p_nachher text, p_grund text, p_details jsonb)
returns void language plpgsql volatile security definer set search_path = '' as $$
declare v_id text := 'verf-' || replace(gen_random_uuid()::text, '-', '');
begin
  insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, ref_text, vorher, nachher, grund, payload, demo, idempotenz_key, quelle_key)
  values (clock_timestamp(), 'plan.' || p_aktion, 'plan', p_aktion, auth.uid(), p_name, p_ref, p_vorher, p_nachher, p_grund,
          jsonb_build_object('id', v_id, 'details', p_details, 'akteur_client', p_name), false, 'verlauf:' || v_id, 'verlauf');
end;
$$;
revoke all on function public.verfuegbarkeit_woche_verlauf(text, text, text, text, text, text, jsonb) from public, anon, authenticated;

-- Die Aufgabe « Austritt eintragen » : p_neu bekommen eine, p_zurueck geben ihre offene wieder her. (intern)
create or replace function public.verfuegbarkeit_woche_aufgabe(p_neu text[], p_zurueck text[], p_namen jsonb, p_name text)
returns void language plpgsql volatile security definer set search_path = '' as $$
declare
  v_txt text; v_wert jsonb; v_todos jsonb; v_alt jsonb; t jsonb; v_id text; v_weg text[] := '{}'; v_da text[] := '{}'; m text; k uuid;
  v_ich uuid := auth.uid(); v_profil text := (select coalesce(nullif(p.drole, ''), 'einsatzleiter') from public.profiles p where p.id = auth.uid()); v_aus boolean := false; v_aend jsonb := '[]'::jsonb; v_erg jsonb; v_glocken jsonb := '[]'::jsonb;
  v_jetzt text := to_char(clock_timestamp() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_claims text := coalesce(current_setting('request.jwt.claims', true), ''); v_sub text := coalesce(current_setting('request.jwt.claim.sub', true), '');
  v_intern text := coalesce(current_setting('josan.intern', true), '');
  c_zu constant text[] := array['erledigt', 'geprueft', 'storniert', 'verworfen'];
begin
  if to_regprocedure('public.kv_blob_aus_an(text)') is not null then execute 'select public.kv_blob_aus_an($1)' into v_aus using 'koordination'; end if;
  insert into public.app_state (key, value, version, updated_at) select 'state:koordination', '{"todos": []}', 1, now()
   where cardinality(p_neu) > 0 and not exists (select 1 from public.app_state a where a.key = 'state:koordination') on conflict (key) do nothing;
  select a.value into v_txt from public.app_state a where a.key = 'state:koordination' for update;
  if not found then return; end if;
  if v_aus then execute 'select public.kv_zeilen_wert_intern($1)' into v_txt using 'state:koordination'; if v_txt is null then raise exception 'Die Aufgaben sind nicht lesbar' using errcode = '22023'; end if; end if;   -- « Blob aus » : die Zeilen sind der Stand
  begin v_wert := coalesce(nullif(btrim(v_txt), ''), '{}')::jsonb; exception when others then v_wert := null; end;
  if v_wert = 'null'::jsonb then v_wert := '{}'::jsonb; end if;
  -- eine unbekannte Form wird nie durch eine leere Liste ersetzt
  if v_wert is null or jsonb_typeof(v_wert) <> 'object' or (v_wert ? 'todos' and jsonb_typeof(v_wert -> 'todos') <> 'array') then
    raise exception 'Die Aufgaben sind nicht lesbar, es wird nichts geschrieben' using errcode = '22023';
  end if;
  v_alt := coalesce(v_wert -> 'todos', '[]'::jsonb); v_todos := '[]'::jsonb;
  for t in select e from jsonb_array_elements(v_alt) with ordinality x(e, n) order by x.n loop
    if t ->> 'refTabelle' = 'verfuegbarkeit_woche' and not (coalesce(t ->> 'status', 'offen') = any (c_zu)) then
      if t ->> 'refId' = any (p_zurueck) then
        v_weg := v_weg || (t ->> 'id');
        if coalesce(t ->> 'status', 'offen') = 'offen' and t ->> 'updatedAt' is not distinct from t ->> 'createdAt' then v_aend := v_aend || jsonb_build_array(jsonb_build_object('teil', 'todos', 'id', t ->> 'id', 'alt', t, 'neu', null)); continue; end if;   -- niemand hat sie berührt
        v_erg := t;
        t := t || jsonb_build_object('status', 'storniert', 'updatedAt', v_jetzt, 'statusVerlauf',
               (case when jsonb_typeof(t -> 'statusVerlauf') = 'array' then t -> 'statusVerlauf' else '[]'::jsonb end)
               || jsonb_build_array(jsonb_build_object('von', coalesce(t ->> 'status', 'offen'), 'nach', 'storniert', 'wer', p_name, 'ts', v_jetzt)));
        v_aend := v_aend || jsonb_build_array(jsonb_build_object('teil', 'todos', 'id', t ->> 'id', 'alt', v_erg, 'neu', t::text));
      else v_da := v_da || (t ->> 'refId');
      end if;
    end if;
    v_todos := v_todos || jsonb_build_array(t);
  end loop;
  foreach m in array p_neu loop
    if m = any (v_da) then continue; end if;   -- eine offene je Person
    v_id := 'austritt-' || replace(gen_random_uuid()::text, '-', '');
    v_todos := v_todos || jsonb_build_array(jsonb_build_object('id', v_id, 'titel', 'Austritt eintragen: ' || coalesce(p_namen ->> m, m),
      'beschreibung', '„' || coalesce(p_namen ->> m, m) || '“ arbeitet laut ' || coalesce(p_name, 'Einsatzleitung') || ' nicht mehr hier. Bitte den Austritt mit Datum in der Mitarbeiterakte eintragen.',
      'besitzerRolle', 'verwaltung', 'besitzerId', null, 'besitzerName', null, 'prioritaet', 'wichtig', 'deadline', null, 'status', 'offen', 'quelle', 'zugewiesen',
      'zugewiesenVon', v_profil, 'gesetztVon', null, 'refTabelle', 'verfuegbarkeit_woche', 'refId', m, 'mitwirkende', '[]'::jsonb, 'unteraufgaben', '[]'::jsonb, 'dateien', '[]'::jsonb,
      'nachweisPflicht', false, 'erledigtAm', null, 'createdAt', v_jetzt, 'updatedAt', v_jetzt));
    v_aend := v_aend || jsonb_build_array(jsonb_build_object('teil', 'todos', 'id', v_id, 'alt', null, 'neu', (v_todos -> -1)::text));
    v_glocken := v_glocken || jsonb_build_array(jsonb_build_object('id', v_id, 'titel', 'Austritt eintragen: ' || coalesce(p_namen ->> m, m)));
  end loop;
  if v_todos is distinct from v_alt then
    -- das Recht ist hier schon geprüft ; die Wache des Speichers beurteilt sonst die ganze Liste (Muster 20261226010100)
    perform set_config('request.jwt.claims', '', true); perform set_config('request.jwt.claim.sub', '', true);
    if v_aus then
      execute 'select public.kv_zeilen_setzen($1, $2)' into v_erg using 'state:koordination', v_aend;
      if (v_erg ->> 'ok') is distinct from 'true' then raise exception 'Die Aufgabe wurde nicht gespeichert (%)', v_erg ->> 'grund' using errcode = '22023'; end if;
    else
      update public.app_state a set value = (v_wert || jsonb_build_object('todos', v_todos))::text, version = coalesce(a.version, 0) + 1, updated_at = now() where a.key = 'state:koordination';
    end if;
    perform set_config('request.jwt.claims', v_claims, true); perform set_config('request.jwt.claim.sub', v_sub, true);
  end if;
  perform set_config('josan.intern', 'on', true);
  if cardinality(v_weg) > 0 then
    update public.notifications n set zurueckgezogen_am = now() where n.zurueckgezogen_am is null and n.quelle_id = any (select 'aufgabe-zugewiesen:' || x || ':verwaltung' from unnest(v_weg) x);
  end if;
  for t in select e from jsonb_array_elements(v_glocken) e loop
    for k in select x from unnest(public.zwilling_hauptprofil_konten('verwaltung')) x where public.team_dispo_konto(x) and x is distinct from v_ich loop
      perform public.notification_upsert(k, 'aufgabe_zugewiesen', 'wichtig'::public.notification_prioritaet, 'Neue Aufgabe zugewiesen',
        (t ->> 'titel') || ' · von ' || coalesce(p_name, 'Einsatzleitung'), '{"view": "todos"}'::jsonb, 'aufgabe-zugewiesen:' || (t ->> 'id') || ':verwaltung', null, false);
    end loop;
  end loop;
  perform set_config('josan.intern', v_intern, true);
end;
$$;
revoke all on function public.verfuegbarkeit_woche_aufgabe(text[], text[], jsonb, text) from public, anon, authenticated;

-- p_zeilen : [{ma_id, woche, stand, tage, grund}] ; stand null nimmt die Zeile weg. « vorher » so zurückgegeben, wie es ist, macht rückgängig.
-- Wahlweise « erwartet » je Zeile : ihr « am » von vorhin, null = da war keine. Hat inzwischen jemand anders geschrieben : nichts wird geschrieben, « konflikt » trägt die Zeilen von jetzt.
create or replace function public.verfuegbarkeit_woche_setzen(p_zeilen jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid(); v_name text; v_sd jsonb; v_namen jsonb; v_ausgetreten text[]; e jsonb; r record;
  v_neu jsonb := '[]'::jsonb; v_vorher jsonb := '[]'::jsonb; v_konflikt jsonb := '[]'::jsonb; v_wer text[]; v_war text[]; v_ist text[]; v_n integer := 0;
  v_war_neu text[] := '{}'; v_fehlt boolean := false; v_intern text := coalesce(current_setting('josan.intern', true), '');
  z public.verfuegbarkeit_woche; v_alt public.verfuegbarkeit_woche; v_ma text; v_woche date; v_stand text; v_tage smallint[]; v_grund text; v_gesehen text[] := '{}';
  c_wort constant jsonb := '{"da": "Verfügbar", "nicht": "Nicht verfügbar", "weg": "Arbeitet nicht mehr hier"}';
  c_tag constant text[] := array['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
begin
  if not public.verfuegbarkeit_woche_darf_schreiben() then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_zeilen is null or jsonb_typeof(p_zeilen) <> 'array' or jsonb_array_length(p_zeilen) not between 1 and 5000 then raise exception 'Angabe ungültig' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtext('verfuegbarkeit_woche'));
  select coalesce(nullif(btrim(p.name), ''), 'Büro') into v_name from public.profiles p where p.id = v_uid;
  begin select a.value::jsonb into v_sd from public.app_state a where a.key = 'app:stammdaten'; exception when others then v_sd := null; end;
  select coalesce(jsonb_object_agg(m ->> 'id', coalesce(nullif(btrim(m ->> 'name'), ''), m ->> 'id')) filter (where nullif(m ->> 'id', '') is not null), '{}'::jsonb),
         coalesce(array_agg(m ->> 'id') filter (where nullif(btrim(coalesce(m ->> 'austritt', '')), '') is not null), '{}')
    into v_namen, v_ausgetreten from jsonb_array_elements(case when jsonb_typeof(v_sd -> 'mitarbeiter') = 'array' then v_sd -> 'mitarbeiter' else '[]'::jsonb end) m;

  -- ① prüfen, bevor etwas geschrieben wird
  for e in select x from jsonb_array_elements(p_zeilen) x loop
    begin
      v_ma := e ->> 'ma_id'; v_woche := (e ->> 'woche')::date; v_stand := e ->> 'stand';
      if jsonb_typeof(e -> 'tage') = 'array' then perform x::smallint from jsonb_array_elements_text(e -> 'tage') x; end if;
      perform nullif(e ->> 'erwartet', '')::timestamptz;
    exception when others then raise exception 'Angabe ungültig' using errcode = '22023';
    end;
    if v_ma is null or v_woche is null or extract(isodow from v_woche) <> 1 or (v_stand is not null and not c_wort ? v_stand)
       or coalesce(jsonb_typeof(e -> 'tage'), 'null') not in ('null', 'array') or (jsonb_typeof(e -> 'tage') = 'array' and v_stand is distinct from 'nicht')
       or char_length(btrim(coalesce(e ->> 'grund', ''))) > 80 then raise exception 'Angabe ungültig' using errcode = '22023'; end if;
    if jsonb_typeof(e -> 'tage') = 'array' and (jsonb_array_length(e -> 'tage') = 0 or exists (select 1 from jsonb_array_elements_text(e -> 'tage') x where x::smallint not between 1 and 7)) then
      raise exception 'Angabe ungültig' using errcode = '22023'; end if;
    if (v_ma || '|' || v_woche) = any (v_gesehen) then raise exception 'Eine Person steht zweimal in derselben Woche' using errcode = '22023'; end if;
    v_gesehen := v_gesehen || (v_ma || '|' || v_woche);
    select * into v_alt from public.verfuegbarkeit_woche w where w.ma_id = v_ma and w.woche = v_woche;
    if v_stand is not null and v_alt.ma_id is null and not v_namen ? v_ma then raise exception 'Diese Person steht nicht in den Stammdaten' using errcode = '22023'; end if;
    if e ? 'erwartet' and nullif(e ->> 'erwartet', '')::timestamptz is distinct from v_alt.am then
      v_konflikt := v_konflikt || jsonb_build_array(case when v_alt.ma_id is null then jsonb_build_object('ma_id', v_ma, 'woche', v_woche, 'stand', null) else public.verfuegbarkeit_woche_zeile(v_alt) end);
    end if;
  end loop;
  if jsonb_array_length(v_konflikt) > 0 then return jsonb_build_object('zeilen', '[]'::jsonb, 'vorher', '[]'::jsonb, 'konflikt', v_konflikt); end if;

  -- ② schreiben ; wer vorher und nachher « weg » ist, sagt die letzte Zeile der Person
  select array_agg(distinct x ->> 'ma_id') into v_wer from jsonb_array_elements(p_zeilen) x;
  select coalesce(array_agg(l.ma_id), '{}') into v_war from (select distinct on (w.ma_id) w.ma_id, w.stand from public.verfuegbarkeit_woche w where w.ma_id = any (v_wer) order by w.ma_id, w.woche desc) l where l.stand = 'weg';
  for e in select x from jsonb_array_elements(p_zeilen) x loop
    v_ma := e ->> 'ma_id'; v_woche := (e ->> 'woche')::date; v_stand := e ->> 'stand'; v_grund := nullif(btrim(coalesce(e ->> 'grund', '')), ''); v_tage := null;
    if jsonb_typeof(e -> 'tage') = 'array' then select array_agg(distinct x::smallint order by x::smallint) into v_tage from jsonb_array_elements_text(e -> 'tage') x; end if;
    if cardinality(v_tage) = 7 then v_tage := null; end if;   -- alle Tage = die ganze Woche
    select * into v_alt from public.verfuegbarkeit_woche w where w.ma_id = v_ma and w.woche = v_woche;
    v_vorher := v_vorher || jsonb_build_array(case when v_alt.ma_id is null then jsonb_build_object('ma_id', v_ma, 'woche', v_woche, 'stand', null) else public.verfuegbarkeit_woche_zeile(v_alt) end);
    if v_stand is null then
      delete from public.verfuegbarkeit_woche w where w.ma_id = v_ma and w.woche = v_woche;
      v_neu := v_neu || jsonb_build_array(jsonb_build_object('ma_id', v_ma, 'woche', v_woche, 'stand', null));
    else
      insert into public.verfuegbarkeit_woche as w (ma_id, woche, stand, tage, grund, von_id, von_name, am) values (v_ma, v_woche, v_stand, v_tage, v_grund, v_uid, v_name, clock_timestamp())
      on conflict (ma_id, woche) do update set stand = excluded.stand, tage = excluded.tage, grund = excluded.grund, von_id = excluded.von_id, von_name = excluded.von_name, am = excluded.am
      returning * into z;
      v_neu := v_neu || jsonb_build_array(public.verfuegbarkeit_woche_zeile(z));
    end if;
  end loop;
  select coalesce(array_agg(l.ma_id), '{}') into v_ist from (select distinct on (w.ma_id) w.ma_id, w.stand from public.verfuegbarkeit_woche w where w.ma_id = any (v_wer) order by w.ma_id, w.woche desc) l where l.stand = 'weg';

  -- ③ die Aufgabe der Verwaltung ; wer schon einen Austritt hat, braucht keine
  if exists (select 1 from unnest(v_ist) x where not x = any (v_war)) or exists (select 1 from unnest(v_war) x where not x = any (v_ist)) then
    v_war_neu := array(select x from unnest(v_ist) x where not x = any (v_war) and not x = any (v_ausgetreten) order by x);
    begin
      perform public.verfuegbarkeit_woche_aufgabe(v_war_neu, array(select x from unnest(v_war) x where not x = any (v_ist)), v_namen, v_name);
    exception when others then   -- das Wort der Einsatzleitung gilt trotzdem ; die Antwort sagt « aufgabe_fehlt », die Verwaltung bekommt wenigstens die Glocke
      raise warning '20261226011500 : Aufgabe nicht geschrieben (% %)', sqlstate, sqlerrm; v_fehlt := true;
      foreach v_ma in array v_war_neu loop
        perform public.notification_upsert(k, 'austritt_hinweis', 'wichtig'::public.notification_prioritaet, 'Austritt eintragen: ' || coalesce(v_namen ->> v_ma, v_ma), 'Arbeitet laut ' || v_name || ' nicht mehr hier. Bitte den Austritt mit Datum eintragen.', '{"view": "stamm"}'::jsonb, 'austritt-hinweis:' || v_ma, null, false)
          from unnest(public.zwilling_hauptprofil_konten('verwaltung')) k where public.team_dispo_konto(k) and k is distinct from v_uid;
      end loop;
    end;
    perform set_config('josan.intern', 'on', true);
    update public.notifications n set zurueckgezogen_am = now() where n.zurueckgezogen_am is null and n.quelle_id = any (select 'austritt-hinweis:' || x from unnest(v_war) x where not x = any (v_ist));
    perform set_config('josan.intern', v_intern, true);
  end if;

  -- ④ Verlauf : bis zehn Zeilen einzeln, eine ganze Liste als ein Eintrag mit allen Zeilen
  if jsonb_array_length(v_neu) <= 10 then
    for r in select a.x neu, b.x alt from jsonb_array_elements(v_neu) with ordinality a(x, n) join jsonb_array_elements(v_vorher) with ordinality b(x, n) using (n) order by n loop
      if (r.neu ->> 'stand', r.neu -> 'tage', r.neu ->> 'grund') is not distinct from (r.alt ->> 'stand', r.alt -> 'tage', r.alt ->> 'grund') then continue; end if;
      perform public.verfuegbarkeit_woche_verlauf('verfuegbarkeit_woche_gesetzt', v_name, r.neu ->> 'ma_id',
        coalesce(c_wort ->> (r.alt ->> 'stand'), 'nicht geprüft'), coalesce(c_wort ->> (r.neu ->> 'stand'), 'nicht geprüft') || coalesce(' (' || (select string_agg(c_tag[t::int], ', ' order by t::int) from jsonb_array_elements_text(case when jsonb_typeof(r.neu -> 'tage') = 'array' then r.neu -> 'tage' end) t) || ')', ''),
        r.neu ->> 'grund', jsonb_build_object('mitarbeiter', coalesce(v_namen ->> (r.neu ->> 'ma_id'), r.neu ->> 'ma_id'), 'maId', r.neu ->> 'ma_id', 'woche', r.neu ->> 'woche'));
    end loop;
  else
    select count(*) into v_n from jsonb_array_elements(v_neu);
    perform public.verfuegbarkeit_woche_verlauf('verfuegbarkeit_woche_gesetzt', v_name, v_neu -> 0 ->> 'woche', null, v_n || ' Zeilen', null, jsonb_build_object('anzahl', v_n,
      'zeilen', (select jsonb_agg(jsonb_build_object('maId', x ->> 'ma_id', 'woche', x ->> 'woche', 'stand', x ->> 'stand', 'tage', x -> 'tage')) from jsonb_array_elements(v_neu) x)));
  end if;
  return jsonb_build_object('zeilen', v_neu, 'vorher', v_vorher) || case when v_fehlt then '{"aufgabe_fehlt": true}'::jsonb else '{}'::jsonb end;
end;
$$;
revoke all on function public.verfuegbarkeit_woche_setzen(jsonb) from public, anon;
grant execute on function public.verfuegbarkeit_woche_setzen(jsonb) to authenticated;

create or replace function public.verfuegbarkeit_woche_pruefen(p_woche date, p_an boolean default true)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare v_name text; g public.verfuegbarkeit_woche_geprueft; v_da boolean;
begin
  if not public.verfuegbarkeit_woche_darf_schreiben() then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_woche is null or p_an is null or extract(isodow from p_woche) <> 1 then raise exception 'Angabe ungültig' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtext('verfuegbarkeit_woche'));
  select coalesce(nullif(btrim(p.name), ''), 'Büro') into v_name from public.profiles p where p.id = auth.uid();
  v_da := exists (select 1 from public.verfuegbarkeit_woche_geprueft x where x.woche = p_woche);
  if p_an then
    insert into public.verfuegbarkeit_woche_geprueft as x (woche, von_id, von_name, am) values (p_woche, auth.uid(), v_name, clock_timestamp())
    on conflict (woche) do update set von_id = excluded.von_id, von_name = excluded.von_name, am = excluded.am returning * into g;
  else
    delete from public.verfuegbarkeit_woche_geprueft x where x.woche = p_woche;
    if not v_da then return null; end if;
  end if;
  perform public.verfuegbarkeit_woche_verlauf('verfuegbarkeit_woche_geprueft', v_name, p_woche::text, case when v_da then 'geprüft' else 'nicht geprüft' end, case when p_an then 'geprüft' else 'nicht geprüft' end, null, jsonb_build_object('woche', p_woche));
  return case when p_an then jsonb_build_object('woche', g.woche, 'von_id', g.von_id, 'von_name', g.von_name, 'am', g.am) end;
end;
$$;
revoke all on function public.verfuegbarkeit_woche_pruefen(date, boolean) from public, anon;
grant execute on function public.verfuegbarkeit_woche_pruefen(date, boolean) to authenticated;

-- Echtzeit : wie 20261224024000, Thema « tabellen » (nur das Büro), nur der Name. Fehlt die Klingel : nichts geschieht.
do $$
declare t text;
begin
  if to_regprocedure('public.tabellen_klingel_melden()') is null then return; end if;
  foreach t in array array['verfuegbarkeit_woche', 'verfuegbarkeit_woche_geprueft'] loop
    execute format('drop trigger if exists trg_98_klingel_ein on public.%I', t);
    execute format('drop trigger if exists trg_98_klingel_neu on public.%I', t);
    execute format('drop trigger if exists trg_98_klingel_weg on public.%I', t);
    execute format('create trigger trg_98_klingel_ein after insert on public.%I referencing new table as neu for each statement execute function public.tabellen_klingel_melden(%L, %L)', t, 'tabellen', t);
    execute format('create trigger trg_98_klingel_neu after update on public.%I referencing old table as alt new table as neu for each statement execute function public.tabellen_klingel_melden(%L, %L)', t, 'tabellen', t);
    execute format('create trigger trg_98_klingel_weg after delete on public.%I referencing old table as alt for each statement execute function public.tabellen_klingel_melden(%L, %L)', t, 'tabellen', t);
  end loop;
end $$;
