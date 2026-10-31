-- =============================================================================
-- K1-UMZUG-U1 (31.10.2026, Koordinator #43 6541726201, KV-PLAN « Étape 6 ») —
-- DIE eventlog-FAMILIE SCHREIBT IHRE ZEILE. Der Server zieht die KV-Kopie nach.
-- =============================================================================
-- GEMESSEN (Deploy, Prod, nur lesend, #43 6541757205) : eventlog-Familie
-- 6 491 Zusammenführungen / 99 Abbrüche in 7 Tagen. Ursache : jedes Gerät
-- schreibt den GANZEN Wert von state:eventlog (und Tranchen, Zähler) mit CAS.
--
-- AUFBAU AUF DEM VORHANDENEN (nicht daneben) :
--   · Tür      = verlauf_anhaengen (20261026200700) → event_log, idempotent über
--                event_idempotenz('verlauf:<id>'). Rechte UNVERÄNDERT
--                (authenticated, service_role ; anon nicht).
--   · Zähler   = trg_39_eventlog_stand_* (20261030390100) bleibt die Quelle von
--                state:eventlog_stand ; er läuft, sobald der Nachzug unten die
--                Tranche schreibt.
--   · Rückfüllen = verlauf_uebernahme_aus_kv(p_anwenden) (20261026200700) :
--                Vorschau mit false (zählt nur), nur Deploy, nur Eigentümer.
--
-- NEU HIER :
--  ① eventlog_schreib_zeile_an() — der Schalter des KERNS (schreib_zeile_an,
--     20261031161100) für eventlog : read_from["schreib_zeile.eventlog"] = "ein",
--     wirksam NUR mit read_from.verlauf = "dual", wie der Client.
--  ② verlauf_anhaengen — bei EIN wird eine schon bekannte id mit ANDEREM
--     Inhalt nicht mehr still verworfen : sie wird als KONFLIKT erkannt, als
--     eigene Zeile abgelegt (payload.konflikt_mit = id, eigene abgeleitete id,
--     eigener Idempotenz-Schlüssel) und in der Antwort gezählt ({konflikt}).
--     Ein echter Rejeu (gleicher Inhalt) bleibt « bereits ». Bei AUS : Körper
--     und Antwort wie bisher ({neu, bereits}).
--  ③ eventlog_kv_nachziehen — AFTER INSERT auf event_log (quelle_key =
--     'verlauf'), nur bei EIN : die Zeile wird in der KV-Form an
--     state:eventlog angehängt (die Tranche des Tages ; Einträge anderer Tage
--     wandern in state:eventlog_tag_<Tag>, wie die Rotation des Clients). Doppel
--     über die id werden übersprungen. Übernommene Zeilen (verlauf_uebernahme_aus_kv)
--     werden NICHT kopiert : sie kommen aus dem KV. Ein Fehler des Nachzugs
--     lässt das Insert NIE scheitern (die Zeile ist die Quelle) ; der
--     Zählabgleich ④ macht ihn sichtbar.
--  ④ eventlog_kv_paritaet(p_seit) — Zählabgleich Zeilen ↔ KV-Kopie (nur lesen),
--     für Deploy (service_role / Eigentümer).
--  ⑤ Index event_log (idempotenz_key) where quelle_key = 'verlauf' — der
--     Konfliktvergleich ② liest die vorhandene Zeile über ihren Schlüssel.
--
-- Rechte : keine bestehende Policy, kein bestehendes GRANT wird geändert.
-- Daten : nichts wird gelöscht oder umgeschrieben ; bei AUS schreibt der Server
-- nichts in app_state.
--
-- ROLLBACK :
--   drop trigger if exists trg_u1_eventlog_kv_nachziehen on public.event_log;
--   drop function if exists public.eventlog_kv_nachziehen();
--   drop function if exists public.eventlog_kv_paritaet(timestamptz);
--   drop function if exists public.eventlog_kv_eintrag(public.event_log);
--   (verlauf_anhaengen : den Körper aus 20261026200700 wieder einspielen)
--   drop function if exists public.eventlog_schreib_zeile_an();
--   drop index if exists public.event_log_verlauf_idem_idx;
-- =============================================================================

-- ① (schreib_zeile_an steht im KERN, 20261031161100) ---------------------------
create or replace function public.eventlog_schreib_zeile_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'verlauf' = 'dual' and c.value ->> 'schreib_zeile.eventlog' = 'ein'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.eventlog_schreib_zeile_an() is
  'K1-UMZUG-U1 (31.10.2026) : EIN nur mit read_from.verlauf = dual UND read_from["schreib_zeile.eventlog"] = ein (wie lib/verlaufTabelle.js).';
revoke all on function public.eventlog_schreib_zeile_an() from public, anon;
grant execute on function public.eventlog_schreib_zeile_an() to authenticated, service_role;

-- ⑤ --------------------------------------------------------------------------
create index if not exists event_log_verlauf_idem_idx
  on public.event_log (idempotenz_key) where quelle_key = 'verlauf';

-- ② --------------------------------------------------------------------------
create or replace function public.verlauf_anhaengen(p_eintraege jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid     uuid := auth.uid();
  v_aktiv   boolean;
  v_name    text;
  v_rollen  text[];
  e         jsonb;
  v_id      text;
  v_ts      timestamptz;
  v_dom     text;
  v_rolle   text;
  v_aktion  text;
  v_neu     int := 0;
  v_bereits int := 0;
  v_zeile   boolean := public.eventlog_schreib_zeile_an();   -- U1 : Konflikt-Erkennung nur bei EIN
  v_konflikt int := 0;
  v_alt     record;
  v_hash    text;
  v_kid     text;
begin
  if v_uid is null then
    raise exception 'verlauf_anhaengen : sans compte' using errcode = '42501';
  end if;
  if p_eintraege is null or jsonb_typeof(p_eintraege) <> 'array' then
    raise exception 'verlauf_anhaengen : p_eintraege doit être un tableau' using errcode = '22023';
  end if;
  if jsonb_array_length(p_eintraege) > 50 then
    raise exception 'verlauf_anhaengen : au plus 50 entrées par appel' using errcode = '54000';
  end if;
  if octet_length(p_eintraege::text) > 524288 then
    raise exception 'verlauf_anhaengen : appel trop lourd (> 512 Ko)' using errcode = '54000';
  end if;

  select coalesce(p.aktiv, true), coalesce(nullif(btrim(m.name), ''), nullif(btrim(p.name), ''), p.email)
    into v_aktiv, v_name
    from public.profiles p
    left join public.mitarbeiter m on m.id = p.mitarbeiter_uuid
   where p.id = v_uid;
  if not found or not v_aktiv then
    raise exception 'verlauf_anhaengen : compte inconnu ou désactivé' using errcode = '42501';
  end if;
  v_rollen := public.aktuelle_rollen();

  for e in select * from jsonb_array_elements(p_eintraege) loop
    v_id := e ->> 'id';
    if v_id is null or v_id !~ '^[A-Za-z0-9_-]{4,64}$' then
      raise exception 'verlauf_anhaengen : id d''entrée manquante ou invalide' using errcode = '22023';
    end if;
    v_aktion := e ->> 'aktion';
    if v_aktion is null or v_aktion !~ '^[A-Za-z0-9_.:-]{1,120}$' then
      raise exception 'verlauf_anhaengen : aktion invalide (%)', left(coalesce(v_aktion, ''), 40) using errcode = '22023';
    end if;
    if length(coalesce(e ->> 'ref', '')) > 500
       or length(coalesce(e ->> 'vorher', '')) > 4000 or length(coalesce(e ->> 'nachher', '')) > 4000
       or length(coalesce(e ->> 'grund', '')) > 4000
       or octet_length(coalesce(e -> 'details', 'null'::jsonb)::text) > 65536 then
      raise exception 'verlauf_anhaengen : entrée % trop longue', v_id using errcode = '54000';
    end if;

    insert into public.event_idempotenz (idempotenz_key) values ('verlauf:' || v_id)
    on conflict do nothing;
    if not found then
      if not v_zeile then v_bereits := v_bereits + 1; continue; end if;
      -- U1 ② : dieselbe id — ein Rejeu (gleicher Inhalt) oder ein KONFLIKT (anderer Inhalt) ?
      select l.aktion, l.ref_text, l.vorher, l.nachher, l.grund, l.payload into v_alt
        from public.event_log l
       where l.quelle_key = 'verlauf' and l.idempotenz_key = 'verlauf:' || v_id
       limit 1;
      if not found
         or (v_alt.aktion is not distinct from v_aktion
             and v_alt.ref_text is not distinct from (e ->> 'ref')
             and v_alt.vorher is not distinct from (e ->> 'vorher')
             and v_alt.nachher is not distinct from (e ->> 'nachher')
             and v_alt.grund is not distinct from (e ->> 'grund')
             and coalesce(v_alt.payload -> 'details', 'null'::jsonb) = coalesce(e -> 'details', 'null'::jsonb)
             and coalesce(v_alt.payload -> 'dateien', 'null'::jsonb) = coalesce(e -> 'dateien', 'null'::jsonb)) then
        v_bereits := v_bereits + 1; continue;
      end if;
      v_hash := left(md5(jsonb_build_array(v_aktion, e ->> 'ref', e ->> 'vorher', e ->> 'nachher', e ->> 'grund',
                         e -> 'details', e -> 'dateien')::text), 12);
      v_kid := left(v_id, 50) || '-k' || v_hash;
      insert into public.event_idempotenz (idempotenz_key) values ('verlauf:' || v_kid)
      on conflict do nothing;
      if not found then v_bereits := v_bereits + 1; continue; end if;   -- derselbe Konflikt, noch einmal gesendet
      v_konflikt := v_konflikt + 1;
      e := e || jsonb_build_object('konflikt_mit', v_id);
      v_id := v_kid;
    end if;

    begin
      v_ts := (e ->> 'ts')::timestamptz;
    exception when others then v_ts := null;
    end;
    if v_ts is null or v_ts < now() - interval '35 days' or v_ts > now() + interval '10 minutes' then
      v_ts := now();
    end if;
    select d.domaene into v_dom from public.verlauf_domaenen d where d.domaene = e ->> 'domaene';
    v_rolle := case when (e ->> 'rolle') = any (v_rollen) then e ->> 'rolle' else v_rollen[1] end;

    insert into public.event_log
      (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text,
       vorher, nachher, grund, payload, demo, idempotenz_key, quelle_key)
    values
      (v_ts, coalesce(v_dom, 'app') || '.' || v_aktion, coalesce(v_dom, 'app'), v_aktion,
       v_uid, v_name, v_rolle, e ->> 'ref',
       e ->> 'vorher', e ->> 'nachher', e ->> 'grund',
       jsonb_strip_nulls(jsonb_build_object(
         'id', v_id,
         'details', e -> 'details',
         'dateien', e -> 'dateien',
         'akteur_client', e ->> 'akteur',
         'ts_client', e ->> 'ts',
         'domaene_roh', case when v_dom is null then e ->> 'domaene' end,
         'konflikt_mit', e ->> 'konflikt_mit')),
       coalesce((e ->> 'demo')::boolean, false), 'verlauf:' || v_id, 'verlauf');
    v_neu := v_neu + 1;
  end loop;

  if v_zeile then
    return jsonb_build_object('neu', v_neu, 'bereits', v_bereits, 'konflikt', v_konflikt);
  end if;
  return jsonb_build_object('neu', v_neu, 'bereits', v_bereits);
end;
$$;
revoke all on function public.verlauf_anhaengen(jsonb) from public, anon;
grant execute on function public.verlauf_anhaengen(jsonb) to authenticated, service_role;

-- ③ --------------------------------------------------------------------------
-- Die KV-Form einer Zeile (lib/verlauf.js eintragBauen) : dieselben Felder,
-- die die Leser des Blobs kennen.
create or replace function public.eventlog_kv_eintrag(l public.event_log)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
      'id', l.payload ->> 'id',
      'ts', coalesce(l.payload ->> 'ts_client', to_char(l.am at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')),
      'domaene', coalesce(l.payload ->> 'domaene_roh', l.domaene),
      'aktion', l.aktion,
      'akteur', coalesce(l.payload ->> 'akteur_client', l.akteur_name),
      'rolle', l.rolle)
    || case when l.vorher is not null or l.nachher is not null
            then jsonb_build_object('vorher', l.vorher, 'nachher', l.nachher) else '{}'::jsonb end
    || case when l.grund is not null and l.grund <> '' then jsonb_build_object('grund', l.grund) else '{}'::jsonb end
    || case when jsonb_typeof(l.payload -> 'dateien') = 'array' and jsonb_array_length(l.payload -> 'dateien') > 0
            then jsonb_build_object('dateien', l.payload -> 'dateien') else '{}'::jsonb end
    || case when l.payload ? 'konflikt_mit' then jsonb_build_object('konflikt_mit', l.payload ->> 'konflikt_mit') else '{}'::jsonb end
    || jsonb_build_object('ref', l.ref_text, 'details', coalesce(l.payload -> 'details', 'null'::jsonb), 'demo', coalesce(l.demo, false));
$$;
revoke all on function public.eventlog_kv_eintrag(public.event_log) from public, anon, authenticated;

-- Der Tag einer Eintragung, wie liveTag() im Client.
create or replace function public.eventlog_kv_tag(p_ts text)
returns text
language sql
immutable
as $$
  select case when coalesce(p_ts, '') ~ '^\d{4}-\d{2}-\d{2}' then left(p_ts, 10) else 'ohne-datum' end;
$$;
revoke all on function public.eventlog_kv_tag(text) from public, anon, authenticated;

create or replace function public.eventlog_kv_nachziehen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_e     jsonb;
  v_id    text;
  v_tag   text;
  v_log   jsonb;
  v_bleibt jsonb := '[]'::jsonb;
  v_x     jsonb;
  v_xtag  text;
  v_weg   jsonb := '{}'::jsonb;
  v_k     text;
begin
  if new.quelle_key is distinct from 'verlauf' or not public.eventlog_schreib_zeile_an() then return null; end if;
  if new.payload ? 'uebernommen_aus' then return null; end if;   -- aus dem KV übernommen : steht schon dort
  begin
    v_e := public.eventlog_kv_eintrag(new);
    v_id := v_e ->> 'id';
    if v_id is null then return null; end if;
    v_tag := public.eventlog_kv_tag(v_e ->> 'ts');

    -- Die Tranche des Tages, gesperrt : die Nachzüge reihen sich am Server, kein Gerät rennt mit.
    insert into public.app_state (key, value, version, updated_at)
    values ('state:eventlog', '[]', 1, now()) on conflict (key) do nothing;
    select case when jsonb_typeof(a.value::jsonb) = 'array' then a.value::jsonb else '[]'::jsonb end
      into v_log from public.app_state a where a.key = 'state:eventlog' for update;

    -- Doppel über die id : in der Tranche des Tages, in der Tranche seines Tages, im Archiv seines Tages.
    if v_log @> jsonb_build_array(jsonb_build_object('id', v_id))
       or exists (select 1 from public.app_state a
                   where (a.key = 'state:eventlog_tag_' || v_tag or a.key like 'state:eventlog\_archiv\_tag\_' || v_tag || '%')
                     and a.value is not null and a.value::jsonb @> jsonb_build_array(jsonb_build_object('id', v_id))) then
      return null;
    end if;

    -- Rotation wie der Client (n°484) : was nicht von diesem Tag ist, geht in die Tranche SEINES Tages.
    for v_x in select * from jsonb_array_elements(v_log) loop
      v_xtag := public.eventlog_kv_tag(v_x ->> 'ts');
      if v_xtag = v_tag then v_bleibt := v_bleibt || jsonb_build_array(v_x);
      else v_weg := jsonb_set(v_weg, array[v_xtag], coalesce(v_weg -> v_xtag, '[]'::jsonb) || jsonb_build_array(v_x));
      end if;
    end loop;
    for v_k in select * from jsonb_object_keys(v_weg) loop
      insert into public.app_state as s (key, value, version, updated_at)
      values ('state:eventlog_tag_' || v_k, (v_weg -> v_k)::text, 1, now())
      on conflict (key) do update
        set value = ((case when jsonb_typeof(s.value::jsonb) = 'array' then s.value::jsonb else '[]'::jsonb end) || (v_weg -> v_k))::text,
            version = coalesce(s.version, 0) + 1, updated_at = now();
    end loop;
    update public.app_state
       set value = (v_bleibt || jsonb_build_array(v_e))::text, version = coalesce(version, 0) + 1, updated_at = now()
     where key = 'state:eventlog';
  exception when others then
    raise warning 'eventlog_kv_nachziehen : KV-Kopie für % nicht geschrieben (%)', coalesce(v_id, '?'), sqlerrm;
  end;
  return null;
end;
$$;
comment on function public.eventlog_kv_nachziehen() is
  'K1-UMZUG-U1 (31.10.2026) : bei schreib_zeile.eventlog = ein zieht der Server die KV-Kopie (state:eventlog, Tagestranchen) aus event_log nach. Laesst das Insert nie scheitern.';
revoke all on function public.eventlog_kv_nachziehen() from public, anon, authenticated;

drop trigger if exists trg_u1_eventlog_kv_nachziehen on public.event_log;
create trigger trg_u1_eventlog_kv_nachziehen
  after insert on public.event_log
  for each row
  when (new.quelle_key = 'verlauf')
  execute function public.eventlog_kv_nachziehen();

-- ④ --------------------------------------------------------------------------
create or replace function public.eventlog_kv_paritaet(p_seit timestamptz default now() - interval '24 hours')
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_kv     text[];
  v_zeilen int;
  v_fehlt  int;
  v_beisp  text[];
begin
  select coalesce(array_agg(distinct x ->> 'id'), '{}') into v_kv
    from public.app_state a
    cross join lateral jsonb_array_elements(case when jsonb_typeof(a.value::jsonb) = 'array' then a.value::jsonb else '[]'::jsonb end) x
   where a.key = 'state:eventlog' or a.key like 'state:eventlog\_tag\_%'
      or a.key = 'state:eventlog_archiv' or a.key like 'state:eventlog\_archiv\_tag\_%';
  select count(*)::int,
         count(*) filter (where not ((l.payload ->> 'id') = any (v_kv)))::int,
         (array_agg(l.payload ->> 'id') filter (where not ((l.payload ->> 'id') = any (v_kv))))[1:5]
    into v_zeilen, v_fehlt, v_beisp
    from public.event_log l
   where l.quelle_key = 'verlauf' and l.am >= p_seit and not (l.payload ? 'uebernommen_aus');
  return jsonb_build_object('seit', p_seit, 'zeilen', v_zeilen, 'fehlen_im_kv', v_fehlt,
    'beispiele', coalesce(to_jsonb(v_beisp), '[]'::jsonb), 'kv_ids', coalesce(array_length(v_kv, 1), 0),
    'schalter', public.eventlog_schreib_zeile_an());
end;
$$;
comment on function public.eventlog_kv_paritaet(timestamptz) is
  'K1-UMZUG-U1 (31.10.2026) : Zaehlabgleich event_log (Verlauf, seit p_seit) gegen die ids der KV-Kopie. Nur lesen ; fuer Deploy.';
revoke all on function public.eventlog_kv_paritaet(timestamptz) from public, anon, authenticated;
grant execute on function public.eventlog_kv_paritaet(timestamptz) to service_role;
