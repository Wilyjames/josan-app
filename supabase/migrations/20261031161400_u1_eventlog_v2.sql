-- =============================================================================
-- K1-UMZUG-U1 · eventlog v2 (31.10.2026, Deploy-Review U1 10:21Z, Befunde ① – ⑤, ⑩ – ⑫) —
-- baut auf 20261031161200 auf (die Datei bleibt unverändert). Alles nur bei EIN.
-- =============================================================================
--  ③ EIN verlangt jetzt DREI Werte in read_from : verlauf = 'dual',
--     'schreib_zeile.eventlog' = 'ein' UND 'verlauf:kv' = 'aus' — dann schreibt
--     KEIN Client mehr state:eventlog* (auch kein Dual-Client), der Server ist
--     der einzige Schreiber der KV-Kopie.
--  ① Der Nachzug ist ein STATEMENT-Trigger mit Transition-Table : ein Aufruf
--     von verlauf_anhaengen (≤ 50 Zeilen) = EINE Sperre, EINE Schreibung von
--     state:eventlog. Der Zähler state:eventlog_stand wird INKREMENTELL
--     geführt (trg_39 rechnet in dieser Transaktion nicht neu :
--     josan.eventlog_stand_inkrementell = txid) ; unbekannter Zähler → einmal
--     neu zählen. Der Server ARCHIVIERT selbst wie der Client (n°484/480) :
--     über 500 in der Fenster gehen die ältesten Einträge in
--     state:eventlog_archiv_tag_<Tag>__<Std> (UTC), state:eventlog_archiv_stand
--     zählt mit (unbekannt bleibt unbekannt, wie im Client).
--  ② Rotation nach der SERVER-Zeit (now(), UTC — die Tranchen-Schlüssel des
--     Clients sind UTC, liveTag/archivScheibeKey) ; ein Eintrag eines anderen
--     Tages geht DIREKT in die Tranche seines Tages. `ts` ist begrenzt :
--     [now() − 35 Tage ; now() + 10 min] (sonst die Serverzeit `am`) ; ein
--     markiertes Rückspiel (`wiederhergestellt`) darf älter sein, nie in der Zukunft.
--  ③ Jede Anfügung (Tranche des Tages, Tagestranche, Archiv) prüft die id :
--     nie ein Doppel.
--  ④ Kein `exception when others` mehr um den Nachzug. Scheitert er, scheitert
--     das Insert, der Client behält die Zeile (Depot verlauf:offen) und sendet
--     nach — nichts geht still verloren. Nur eine UNLESBARE KV-Kopie
--     (22P02, kein JSON) wird übersprungen und gemeldet ; eventlog_kv_reparieren
--     (Tabelle → KV, Vorschau mit false) holt nach.
--  ⑤ verlauf_anhaengen merkt sich bei EIN ein Rückspiel (`wiederhergestellt`)
--     und den Original-ts ; der Client überspringt ungültige Einträge (Bank).
--  ⑩ Index : siehe Runbook (vorher CONCURRENTLY anlegen, dann ist er hier ein no-op).
--  ⑪ vorher/nachher, die kein Text sind, bleiben in der KV-Kopie JSON.
--  ⑫ konflikt_mit (und ⑪/⑤) landen nur bei EIN im payload.
-- Rechte : keine Policy, kein bestehendes GRANT geändert. Daten : nichts gelöscht.
--
-- ROLLBACK : 20261031161200 ② ③ wieder einspielen (verlauf_anhaengen, eventlog_kv_eintrag,
--   eventlog_schreib_zeile_an, Zeilen-Trigger) ; 20261030390100 (eventlog_stand_nachfuehren) ;
--   drop trigger if exists trg_u1_eventlog_kv_satz on public.event_log;
--   drop function if exists public.eventlog_kv_nachziehen_satz();
--   drop function if exists public.eventlog_kv_anfuegen(jsonb);
--   drop function if exists public.eventlog_kv_reparieren(timestamptz, boolean);
-- =============================================================================

-- ③ --------------------------------------------------------------------------
create or replace function public.eventlog_schreib_zeile_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'verlauf' = 'dual'
                      and c.value ->> 'schreib_zeile.eventlog' = 'ein'
                      and c.value ->> 'verlauf:kv' = 'aus'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.eventlog_schreib_zeile_an() is
  'K1-UMZUG-U1 v2 : EIN nur mit read_from.verlauf = dual, schreib_zeile.eventlog = ein UND verlauf:kv = aus (kein Client schreibt den KV).';

-- ⑤ ⑪ ⑫ ----------------------------------------------------------------------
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
  v_satz    jsonb := '[]'::jsonb;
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
      if not found then   -- v2 : dieselbe id früher in DIESEM Aufruf (noch nicht eingefügt)
        select z ->> 'aktion' as aktion, z ->> 'ref_text' as ref_text, z ->> 'vorher' as vorher, z ->> 'nachher' as nachher,
               z ->> 'grund' as grund, z -> 'payload' as payload into v_alt
          from jsonb_array_elements(v_satz) z where z ->> 'idempotenz_key' = 'verlauf:' || v_id limit 1;
      end if;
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

    -- v2 ① : die Zeilen werden gesammelt und am Ende mit EINER Anweisung eingefügt (ein Nachzug je Aufruf).
    v_satz := v_satz || jsonb_build_array(jsonb_build_object(
       'am', v_ts, 'typ', coalesce(v_dom, 'app') || '.' || v_aktion, 'domaene', coalesce(v_dom, 'app'), 'aktion', v_aktion,
       'akteur', v_uid, 'akteur_name', v_name, 'rolle', v_rolle, 'ref_text', e ->> 'ref',
       'vorher', e ->> 'vorher', 'nachher', e ->> 'nachher', 'grund', e ->> 'grund',
       'payload', jsonb_strip_nulls(jsonb_build_object(
         'id', v_id,
         'details', e -> 'details',
         'dateien', e -> 'dateien',
         'akteur_client', e ->> 'akteur',
         'ts_client', e ->> 'ts',
         'domaene_roh', case when v_dom is null then e ->> 'domaene' end,
         'konflikt_mit', case when v_zeile then e ->> 'konflikt_mit' end,                                   -- v2 ⑫ : nur bei EIN
         'vorher_json', case when v_zeile and jsonb_typeof(e -> 'vorher') in ('object', 'array', 'number', 'boolean') then e -> 'vorher' end,   -- v2 ⑪
         'nachher_json', case when v_zeile and jsonb_typeof(e -> 'nachher') in ('object', 'array', 'number', 'boolean') then e -> 'nachher' end,
         'wiederhergestellt', case when v_zeile and (e ->> 'wiederhergestellt') = 'true' then true end)),   -- v2 ⑤ : Rückspiel aus dem KV/Backup, Original-ts in ts_client
       'demo', coalesce((e ->> 'demo')::boolean, false), 'idempotenz_key', 'verlauf:' || v_id));
    v_neu := v_neu + 1;
  end loop;

  insert into public.event_log
    (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text,
     vorher, nachher, grund, payload, demo, idempotenz_key, quelle_key)
  select (z ->> 'am')::timestamptz, z ->> 'typ', z ->> 'domaene', z ->> 'aktion',
         (z ->> 'akteur')::uuid, z ->> 'akteur_name', z ->> 'rolle', z ->> 'ref_text',
         z ->> 'vorher', z ->> 'nachher', z ->> 'grund', z -> 'payload', (z ->> 'demo')::boolean, z ->> 'idempotenz_key', 'verlauf'
    from jsonb_array_elements(v_satz) with ordinality t(z, o)
   order by o;

  if v_zeile then
    return jsonb_build_object('neu', v_neu, 'bereits', v_bereits, 'konflikt', v_konflikt);
  end if;
  return jsonb_build_object('neu', v_neu, 'bereits', v_bereits);
end;
$$;
revoke all on function public.verlauf_anhaengen(jsonb) from public, anon;
grant execute on function public.verlauf_anhaengen(jsonb) to authenticated, service_role;

-- ② ⑪ : die KV-Form, mit begrenztem ts --------------------------------------
create or replace function public.eventlog_kv_eintrag(l public.event_log)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  v_roh text := l.payload ->> 'ts_client';
  v_ts  timestamptz;
  v_t   text;
begin
  begin
    v_ts := v_roh::timestamptz;
  exception when invalid_datetime_format or datetime_field_overflow or invalid_parameter_value then
    v_ts := null;
  end;
  if v_ts is not null and v_ts <= now() + interval '10 minutes'
     and (v_ts >= now() - interval '35 days' or coalesce((l.payload ->> 'wiederhergestellt')::boolean, false)) then
    v_t := v_roh;
  else
    v_t := to_char(l.am at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  end if;
  return jsonb_build_object(
      'id', l.payload ->> 'id',
      'ts', v_t,
      'domaene', coalesce(l.payload ->> 'domaene_roh', l.domaene),
      'aktion', l.aktion,
      'akteur', coalesce(l.payload ->> 'akteur_client', l.akteur_name),
      'rolle', l.rolle)
    || case when l.vorher is not null or l.nachher is not null
            then jsonb_build_object('vorher', coalesce(l.payload -> 'vorher_json', to_jsonb(l.vorher)),
                                    'nachher', coalesce(l.payload -> 'nachher_json', to_jsonb(l.nachher))) else '{}'::jsonb end
    || case when l.grund is not null and l.grund <> '' then jsonb_build_object('grund', l.grund) else '{}'::jsonb end
    || case when jsonb_typeof(l.payload -> 'dateien') = 'array' and jsonb_array_length(l.payload -> 'dateien') > 0
            then jsonb_build_object('dateien', l.payload -> 'dateien') else '{}'::jsonb end
    || case when l.payload ? 'konflikt_mit' then jsonb_build_object('konflikt_mit', l.payload ->> 'konflikt_mit') else '{}'::jsonb end
    || jsonb_build_object('ref', l.ref_text, 'details', coalesce(l.payload -> 'details', 'null'::jsonb), 'demo', coalesce(l.demo, false));
end;
$$;
revoke all on function public.eventlog_kv_eintrag(public.event_log) from public, anon, authenticated;

-- ① trg_39 rechnet nicht neu, solange der Nachzug in DIESER Transaktion den Zähler selbst führt
create or replace function public.eventlog_stand_nachfuehren()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_betroffen boolean;
begin
  if coalesce(current_setting('josan.eventlog_stand_inkrementell', true), '') = txid_current()::text then
    return null;   -- K1-UMZUG-U1 v2 ① : der Server-Nachzug führt den Zähler inkrementell
  end if;
  if tg_op = 'DELETE' then
    select exists (select 1 from alt where alt.key = 'state:eventlog' or starts_with(alt.key, 'state:eventlog_tag_'))
      into v_betroffen;
  else
    select exists (select 1 from neu where neu.key = 'state:eventlog' or starts_with(neu.key, 'state:eventlog_tag_'))
      into v_betroffen;
  end if;
  if not v_betroffen then return null; end if;
  begin
    perform public.eventlog_stand_setzen();
  exception when others then
    begin
      update public.app_state set value = (value::jsonb - 'server')::text
       where key = 'state:eventlog_stand' and value is not null;
    exception when others then null;
    end;
  end;
  return null;
end;
$$;
revoke all on function public.eventlog_stand_nachfuehren() from public, anon, authenticated;

-- Hilfe : eine Liste lesen (unlesbar → null), die ids einer Liste.
create or replace function public.eventlog_kv_liste(p_key text, p_sperren boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v text;
  j jsonb;
begin
  if p_sperren then
    select a.value into v from public.app_state a where a.key = p_key for update;
  else
    select a.value into v from public.app_state a where a.key = p_key;
  end if;
  if v is null then return '[]'::jsonb; end if;
  begin
    j := v::jsonb;
  exception when invalid_text_representation then
    return null;   -- ④ unlesbar : der Aufrufer überspringt und meldet
  end;
  return case when jsonb_typeof(j) = 'array' then j else null end;
end;
$$;
revoke all on function public.eventlog_kv_liste(text, boolean) from public, anon, authenticated;

-- An eine Tranche anhängen, ohne Doppel über die id (③). Rendert die Zahl der wirklich angehängten.
create or replace function public.eventlog_kv_tranche_anhaengen(p_key text, p_eintraege jsonb)
returns int
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt jsonb;
  v_dazu jsonb;
begin
  if p_eintraege is null or jsonb_array_length(p_eintraege) = 0 then return 0; end if;
  insert into public.app_state (key, value, version, updated_at) values (p_key, '[]', 1, now()) on conflict (key) do nothing;
  v_alt := public.eventlog_kv_liste(p_key, true);
  if v_alt is null then
    raise warning 'eventlog_kv_tranche_anhaengen : % unlesbar, % Eintrag/Einträge nicht kopiert (eventlog_kv_reparieren)', p_key, jsonb_array_length(p_eintraege);
    return 0;
  end if;
  select coalesce(jsonb_agg(x order by o), '[]'::jsonb) into v_dazu
    from (select distinct on (x ->> 'id') x, o from jsonb_array_elements(p_eintraege) with ordinality t(x, o)
           where not (v_alt @> jsonb_build_array(jsonb_build_object('id', x ->> 'id'))) order by x ->> 'id', o) s;
  if jsonb_array_length(v_dazu) = 0 then return 0; end if;
  update public.app_state set value = (v_alt || v_dazu)::text, version = coalesce(version, 0) + 1, updated_at = now()
   where key = p_key;
  return jsonb_array_length(v_dazu);
end;
$$;
revoke all on function public.eventlog_kv_tranche_anhaengen(text, jsonb) from public, anon, authenticated;

-- ① ② ③ : der Nachzug EINER Menge von Einträgen (KV-Form), für Trigger und Reparatur.
create or replace function public.eventlog_kv_anfuegen(p_eintraege jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_heute  text := to_char(now() at time zone 'utc', 'YYYY-MM-DD');
  v_log    jsonb;
  v_bleibt jsonb := '[]'::jsonb;
  v_weg    jsonb := '{}'::jsonb;
  v_x      jsonb;
  v_tag    text;
  v_k      text;
  v_neu    int := 0;
  v_dazu   int;
  v_stand  jsonb;
  v_anzahl bigint;
  v_ueber  bigint;
  v_rest   jsonb;
  v_nimm   jsonb;
  v_arch   jsonb := '{}'::jsonb;
  v_archiviert int := 0;
  v_astand jsonb;
  v_geaendert boolean := false;
  v_ids    jsonb := '{}'::jsonb;
begin
  if p_eintraege is null or jsonb_array_length(p_eintraege) = 0 then return jsonb_build_object('neu', 0); end if;
  perform set_config('josan.eventlog_stand_inkrementell', txid_current()::text, true);
  insert into public.app_state (key, value, version, updated_at) values ('state:eventlog', '[]', 1, now()) on conflict (key) do nothing;
  v_log := public.eventlog_kv_liste('state:eventlog', true);   -- EINE Sperre je Aufruf : die Nachzüge reihen sich am Server
  if v_log is null then
    perform set_config('josan.eventlog_stand_inkrementell', '', true);
    raise warning 'eventlog_kv_anfuegen : state:eventlog unlesbar, % Eintrag/Einträge nicht kopiert (eventlog_kv_reparieren)', jsonb_array_length(p_eintraege);
    return jsonb_build_object('neu', 0, 'unlesbar', true);
  end if;
  -- ② Rotation nach der SERVER-Zeit : was nicht von heute ist, geht in die Tranche SEINES Tages.
  for v_x in select * from jsonb_array_elements(v_log) loop
    v_tag := public.eventlog_kv_tag(v_x ->> 'ts');
    if v_tag = v_heute then v_bleibt := v_bleibt || jsonb_build_array(v_x);
    else v_weg := jsonb_set(v_weg, array[v_tag], coalesce(v_weg -> v_tag, '[]'::jsonb) || jsonb_build_array(v_x)); v_geaendert := true;
    end if;
    v_ids := jsonb_set(v_ids, array[coalesce(v_x ->> 'id', '')], 'true');
  end loop;
  -- Die neuen Einträge : heute → Tranche des Tages, sonst direkt in die Tranche ihres Tages (③ ohne Doppel).
  for v_x in select * from jsonb_array_elements(p_eintraege) loop
    if v_x ->> 'id' is null or v_ids ? (v_x ->> 'id') then continue; end if;
    v_ids := jsonb_set(v_ids, array[v_x ->> 'id'], 'true');
    v_tag := public.eventlog_kv_tag(v_x ->> 'ts');
    if v_tag = v_heute then v_bleibt := v_bleibt || jsonb_build_array(v_x); v_neu := v_neu + 1; v_geaendert := true;
    else v_weg := jsonb_set(v_weg, array[v_tag], coalesce(v_weg -> v_tag, '[]'::jsonb) || jsonb_build_array(v_x || '{"_neu": true}'::jsonb));
    end if;
  end loop;
  for v_k in select * from jsonb_object_keys(v_weg) loop
    select coalesce(jsonb_agg(x - '_neu'), '[]'::jsonb) into v_rest from jsonb_array_elements(v_weg -> v_k) x;
    v_dazu := public.eventlog_kv_tranche_anhaengen('state:eventlog_tag_' || v_k, v_rest);
    -- nur die NEUEN zählen für den Zähler (rotierte waren schon in der Fenster)
    select v_neu + least(v_dazu, count(*) filter (where (x ->> '_neu') = 'true'))::int into v_neu from jsonb_array_elements(v_weg -> v_k) x;
  end loop;
  if v_geaendert then
    update public.app_state set value = v_bleibt::text, version = coalesce(version, 0) + 1, updated_at = now()
     where key = 'state:eventlog';
  end if;

  -- ① der Zähler, inkrementell ; unbekannt → einmal zählen
  select case when a.value is not null then a.value::jsonb end into v_stand from public.app_state a where a.key = 'state:eventlog_stand';
  if v_stand is not null and (v_stand ->> 'server') = 'true' and jsonb_typeof(v_stand -> 'anzahl') = 'number' then
    v_anzahl := (v_stand ->> 'anzahl')::bigint + v_neu;
  else
    perform set_config('josan.eventlog_stand_inkrementell', '', true);
    perform public.eventlog_stand_setzen();
    perform set_config('josan.eventlog_stand_inkrementell', txid_current()::text, true);
    select (a.value::jsonb ->> 'anzahl')::bigint into v_anzahl from public.app_state a where a.key = 'state:eventlog_stand';
  end if;

  -- ① ARCHIV : über 500 gehen die ältesten Einträge der Fenster ins Archiv (wie der Client).
  v_ueber := coalesce(v_anzahl, 0) - 500;
  while v_ueber > 0 loop
    select a.key into v_k from public.app_state a
     where starts_with(a.key, 'state:eventlog_tag_') and a.value is not null and a.value <> '[]'
     order by (a.key like '%ohne-datum') desc, a.key asc limit 1;
    if v_k is null then v_k := 'state:eventlog'; end if;
    v_rest := public.eventlog_kv_liste(v_k, true);
    if v_rest is null or jsonb_array_length(v_rest) = 0 then exit; end if;
    select coalesce(jsonb_agg(x order by o), '[]'::jsonb) into v_nimm from jsonb_array_elements(v_rest) with ordinality t(x, o) where o <= v_ueber;
    select coalesce(jsonb_agg(x order by o), '[]'::jsonb) into v_rest from jsonb_array_elements(v_rest) with ordinality t(x, o) where o > v_ueber;
    for v_x in select * from jsonb_array_elements(v_nimm) loop
      v_tag := 'state:eventlog_archiv_tag_' || public.eventlog_kv_tag(v_x ->> 'ts')
            || case when coalesce(v_x ->> 'ts', '') ~ '^\d{4}-\d{2}-\d{2}T\d{2}' then '__' || substr(v_x ->> 'ts', 12, 2) else '' end;
      v_arch := jsonb_set(v_arch, array[v_tag], coalesce(v_arch -> v_tag, '[]'::jsonb) || jsonb_build_array(v_x));
    end loop;
    for v_tag in select * from jsonb_object_keys(v_arch) loop
      v_archiviert := v_archiviert + public.eventlog_kv_tranche_anhaengen(v_tag, v_arch -> v_tag);
    end loop;
    v_arch := '{}'::jsonb;
    update public.app_state set value = v_rest::text, version = coalesce(version, 0) + 1, updated_at = now() where key = v_k;
    v_ueber := v_ueber - jsonb_array_length(v_nimm);
    v_anzahl := v_anzahl - jsonb_array_length(v_nimm);
    v_k := null;
  end loop;
  if v_archiviert > 0 then
    select case when a.value is not null then a.value::jsonb end into v_astand from public.app_state a where a.key = 'state:eventlog_archiv_stand';
    if v_astand is not null and jsonb_typeof(v_astand -> 'anzahl') = 'number' then
      update public.app_state set value = jsonb_build_object('anzahl', (v_astand ->> 'anzahl')::bigint + v_archiviert,
               'stand', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))::text,
             version = coalesce(version, 0) + 1, updated_at = now()
       where key = 'state:eventlog_archiv_stand';
    end if;   -- unbekannt bleibt unbekannt (wie archivStandLesen im Client)
  end if;

  insert into public.app_state as s (key, value, version, updated_at)
  values ('state:eventlog_stand', jsonb_build_object('anzahl', greatest(coalesce(v_anzahl, 0), 0),
            'stand', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'), 'server', true)::text, 1, now())
  on conflict (key) do update set value = excluded.value, version = coalesce(s.version, 0) + 1, updated_at = now();
  perform set_config('josan.eventlog_stand_inkrementell', '', true);
  return jsonb_build_object('neu', v_neu, 'archiviert', v_archiviert, 'fenster', v_anzahl);
end;
$$;
revoke all on function public.eventlog_kv_anfuegen(jsonb) from public, anon, authenticated;

-- ① der Trigger : je ANWEISUNG, mit Transition-Table
drop trigger if exists trg_u1_eventlog_kv_nachziehen on public.event_log;
create or replace function public.eventlog_kv_nachziehen_satz()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_e jsonb;
begin
  if not public.eventlog_schreib_zeile_an() then return null; end if;
  select coalesce(jsonb_agg(public.eventlog_kv_eintrag(n) order by n.am, n.id), '[]'::jsonb) into v_e
    from neu n
   where n.quelle_key = 'verlauf' and n.payload ? 'id' and not (n.payload ? 'uebernommen_aus');
  if jsonb_array_length(v_e) > 0 then perform public.eventlog_kv_anfuegen(v_e); end if;
  return null;
end;
$$;
comment on function public.eventlog_kv_nachziehen_satz() is
  'K1-UMZUG-U1 v2 : Nachzug der KV-Kopie je Anweisung (Transition-Table), eine Sperre, Zaehler inkrementell, Archiv vom Server ; ohne exception when others (ein Fehler laesst das Insert scheitern, der Client sendet nach).';
revoke all on function public.eventlog_kv_nachziehen_satz() from public, anon, authenticated;

drop trigger if exists trg_u1_eventlog_kv_satz on public.event_log;
create trigger trg_u1_eventlog_kv_satz
  after insert on public.event_log
  referencing new table as neu
  for each statement
  execute function public.eventlog_kv_nachziehen_satz();

-- ④ die Reparatur Tabelle → KV (Vorschau mit false), nur Deploy
create or replace function public.eventlog_kv_reparieren(p_seit timestamptz default now() - interval '24 hours', p_anwenden boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_kv text[];
  v_e  jsonb;
  v_r  jsonb := null;
begin
  select coalesce(array_agg(distinct x ->> 'id'), '{}') into v_kv
    from public.app_state a
    cross join lateral jsonb_array_elements(case when public.eventlog_kv_liste(a.key) is null then '[]'::jsonb else public.eventlog_kv_liste(a.key) end) x
   where a.key = 'state:eventlog' or a.key like 'state:eventlog\_tag\_%'
      or a.key = 'state:eventlog_archiv' or a.key like 'state:eventlog\_archiv\_tag\_%';
  select coalesce(jsonb_agg(public.eventlog_kv_eintrag(l) order by l.am, l.id), '[]'::jsonb) into v_e
    from public.event_log l
   where l.quelle_key = 'verlauf' and l.am >= p_seit and l.payload ? 'id'
     and not (l.payload ? 'uebernommen_aus') and not ((l.payload ->> 'id') = any (v_kv));
  if p_anwenden and jsonb_array_length(v_e) > 0 then v_r := public.eventlog_kv_anfuegen(v_e); end if;
  return jsonb_build_object('seit', p_seit, 'angewendet', p_anwenden, 'fehlen_im_kv', jsonb_array_length(v_e), 'ergebnis', v_r);
end;
$$;
revoke all on function public.eventlog_kv_reparieren(timestamptz, boolean) from public, anon, authenticated, service_role;
