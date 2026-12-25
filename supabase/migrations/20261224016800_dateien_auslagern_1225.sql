-- =============================================================================
-- DATEIEN AUSLAGERN (25.12.2026, K7) — eine Datei, die geprüft im Bucket liegt,
-- muss nicht noch einmal in app_state stehen. SCHALTER AUS, die Pose ändert nichts.
-- =============================================================================
-- CONSTAT (production, 25.12., COORD) : 296 clés file:* = 155,9 Mo des 183,7 Mo
--  d'app_state. `read_from.dateien` = dual : chaque pièce vit DEUX fois, au KV et
--  dans le bucket kv-dateien, octet pour octet (docs/W4-STORAGE.md).
--
-- WAS :
--  ① Der VERWEIS : der Wert einer ausgelagerten Datei ist
--       {"kvDatei":1, "objekt":<sha256 des Originals>, "bytes":…, "groesse":…,
--        "datenSha":…, …alle Felder des Originals ausser "data"}
--     (Name, Typ, sha256 der App bleiben also in der Basis lesbar).
--  ② kv_dateien_stand : bei einem Verweis bleibt die Prüfsumme die des ORIGINALS
--     (also die des Objekts) ; neue Spalte ausgelagert_am. Jeder volle Wert, der
--     später geschrieben wird, setzt sie wieder auf null.
--  ③ audit_g6_datei_kopf und tankbeleg_doppel_sha verstehen den Verweis : die
--     Grösse in den Listen und die Doppel-Prüfung der Tankbelege bleiben gleich.
--  ④ kv_datei_auslagern(key, sha) — EINE Datei, nur service_role, nur bei
--     read_from["dateien:auslagern_1225"] = 'an'. Der Aufrufer nennt die sha256,
--     die er beim ZURÜCKLESEN des Objekts gemessen hat ; die Funktion misst den
--     Wert in der Basis unter Zeilensperre neu. Ungleich → nichts geschieht.
--     Eine Datei, die ein Beleg-Schutz festhält, bleibt, wo sie ist ('gehalten').
--  ⑤ kv_datei_zurueckholen(key, wert) — der Rückweg, gleiche Prüfung, ohne Schalter.
--  ⑥ Bucket : solange eine Datei ausgelagert ist, überschreibt kein angemeldetes
--     Gerät ihr Objekt (RESTRICTIVE, nur für diese Objekte). Sonst könnte ein
--     altes Gerät beim Nachholen den Verweis über die einzige Kopie legen. Ein
--     normaler Upload schreibt zuerst app_state und ist damit wieder frei.
--
-- VORAUSSETZUNG für 'an' : die App-Fassung mit dateiVerweis (lib/dateienSpeicher.js)
--  läuft auf allen Geräten. Eine ältere zeigt statt der Datei einen Fehler.
-- PLATZ : `update` gibt nichts an die Platte zurück ; das tut erst
--  `vacuum full public.app_state` (sperrt die Tabelle, siehe docs/schalter).
-- REJOUABLE. AUCUN effacement, aucune valeur touchée à la pose.
-- ROLLBACK : zuerst alle Dateien zurückholen (scripts/w4-storage/auslagern.mjs
--  --zurueck), dann
--    drop policy if exists kv_dateien_ausgelagert_einfuegen on storage.objects;
--    drop policy if exists kv_dateien_ausgelagert_aendern on storage.objects;
--    drop function if exists public.kv_datei_auslagern(text, text);
--    drop function if exists public.kv_datei_zurueckholen(text, text);
--    drop function if exists public.kv_datei_ausgelagert(text);
--    (Verweis-Zweige in kv_dateien_stand_folgen, audit_g6_datei_kopf und
--     tankbeleg_doppel_sha sind ohne Verweis wirkungslos.)
-- Banc : src/__tests__/w4/dateien-auslagern-1225-pglite.test.js
-- =============================================================================

alter table public.kv_dateien_stand add column if not exists ausgelagert_am timestamptz;

create or replace function public.kv_datei_ist_verweis(p_wert text)
returns boolean language sql immutable parallel safe set search_path to 'pg_catalog'
as $$ select coalesce(left(p_wert, 13) = '{"kvDatei":1,', false) $$;
revoke all on function public.kv_datei_ist_verweis(text) from public, anon;
grant execute on function public.kv_datei_ist_verweis(text) to authenticated, service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public.kv_dateien_stand_folgen()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v jsonb;
begin
  if tg_op = 'DELETE' then
    delete from public.kv_dateien_stand where key = old.key;
    return old;
  end if;
  if public.kv_datei_ist_verweis(new.value) then
    v := new.value::jsonb;
    insert into public.kv_dateien_stand as s (key, version, sha256, bytes, updated_at, ausgelagert_am)
    values (new.key, new.version, v ->> 'objekt', (v ->> 'bytes')::integer, new.updated_at, now())
    on conflict (key) do update
      set version = excluded.version, sha256 = excluded.sha256, bytes = excluded.bytes,
          updated_at = excluded.updated_at, ausgelagert_am = coalesce(s.ausgelagert_am, excluded.ausgelagert_am);
    return new;
  end if;
  insert into public.kv_dateien_stand (key, version, sha256, bytes, updated_at, ausgelagert_am)
  values (new.key, new.version,
          case when new.value is null then null else encode(sha256(convert_to(new.value, 'UTF8')), 'hex') end,
          octet_length(new.value), new.updated_at, null)
  on conflict (key) do update
    set version = excluded.version, sha256 = excluded.sha256,
        bytes = excluded.bytes, updated_at = excluded.updated_at, ausgelagert_am = null;
  return new;
end;
$$;
revoke all on function public.kv_dateien_stand_folgen() from public, anon, authenticated;

-- ③ ---------------------------------------------------------------------------
-- Der Körper IN KRAFT wird gelesen und an EINER Stelle ergänzt ; Anker fehlt → Abbruch.
do $$
declare
  v_def text;
  v_anker text;
begin
  if to_regprocedure('public.audit_g6_datei_kopf(text)') is not null then
    v_def := pg_get_functiondef('public.audit_g6_datei_kopf(text)'::regprocedure);
    if position('kvDatei' in v_def) = 0 then
      v_anker := 'laenge := length(wert ->> ''data'');';
      if (length(v_def) - length(replace(v_def, v_anker, ''))) / length(v_anker) <> 1 then
        raise exception 'DATEIEN-AUSLAGERN : Anker in audit_g6_datei_kopf nicht genau einmal da';
      end if;
      execute replace(v_def, v_anker, v_anker
        || E'\n  if jsonb_typeof(wert) = ''object'' and wert ? ''kvDatei'' then laenge := (wert ->> ''groesse'')::int; end if;   -- 25.12.2026 Verweis');
    end if;
  end if;
  if to_regprocedure('public.tankbeleg_doppel_sha(text)') is not null then
    v_def := pg_get_functiondef('public.tankbeleg_doppel_sha(text)'::regprocedure);
    if position('kvDatei' in v_def) = 0 then
      v_anker := 'select value::jsonb ->> ''data'' into d from public.app_state where key = ''file:'' || p_datei;';
      if (length(v_def) - length(replace(v_def, v_anker, ''))) / length(v_anker) <> 1 then
        raise exception 'DATEIEN-AUSLAGERN : Anker in tankbeleg_doppel_sha nicht genau einmal da';
      end if;
      execute replace(v_def, v_anker,
        E'select value::jsonb ->> ''datenSha'' into d from public.app_state where key = ''file:'' || p_datei and public.kv_datei_ist_verweis(value);   -- kvDatei, 25.12.2026\n'
        || E'  if d is not null then return d; end if;\n  ' || v_anker);
    end if;
  end if;
end $$;

-- ④ ---------------------------------------------------------------------------
create or replace function public.kv_datei_auslagern(p_key text, p_sha text)
returns text
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_wert  text;
  v_j     jsonb;
  v_da    boolean;
  v_neu   text;
  v_daten text;
begin
  if coalesce((select c.value ->> 'dateien:auslagern_1225' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    raise exception 'dateien:auslagern_1225 ist aus' using errcode = '55000';
  end if;
  if p_key is null or p_key !~ '^file:.' or coalesce(p_sha, '') !~ '^[0-9a-f]{64}$' then return 'ungueltig'; end if;
  select a.value into v_wert from public.app_state a where a.key = p_key for update;
  if v_wert is null then return 'ohne_wert'; end if;
  if public.kv_datei_ist_verweis(v_wert) then return 'schon_da'; end if;
  if encode(sha256(convert_to(v_wert, 'UTF8')), 'hex') <> p_sha then return 'ungleich'; end if;
  if to_regclass('storage.objects') is null then return 'objekt_fehlt'; end if;
  execute 'select exists (select 1 from storage.objects o where o.bucket_id = ''kv-dateien'' and o.name = $1)' into v_da using p_key;
  if not v_da then return 'objekt_fehlt'; end if;
  begin v_j := v_wert::jsonb; exception when others then return 'form'; end;
  if jsonb_typeof(v_j) <> 'object' or jsonb_typeof(v_j -> 'data') is distinct from 'string' or v_j ? 'kvDatei' then return 'form'; end if;
  v_daten := v_j ->> 'data';
  v_neu := '{"kvDatei":1,' || substr((
      (v_j - 'data') || jsonb_strip_nulls(jsonb_build_object('objekt', p_sha, 'bytes', octet_length(v_wert), 'groesse', length(v_daten),
        'datenSha', case when p_key like 'file:%' then public.tankbeleg_doppel_sha(substr(p_key, 6)) end)))::text, 2);
  if octet_length(v_neu) >= octet_length(v_wert) then return 'zu_klein'; end if;
  begin
    update public.app_state set value = v_neu, version = coalesce(version, 0) + 1, updated_at = now() where key = p_key;
  exception when check_violation or insufficient_privilege then
    return 'gehalten';   -- ein Beleg-Schutz hält die Zeile : sie bleibt, wie sie ist
  end;
  if not exists (select 1 from public.kv_dateien_stand s where s.key = p_key and s.sha256 = p_sha and s.ausgelagert_am is not null) then
    raise exception 'kv_dateien_stand folgt nicht : %', left(p_sha, 12);   -- nimmt die Schreibung zurück
  end if;
  return 'ausgelagert';
end;
$$;
revoke all on function public.kv_datei_auslagern(text, text) from public, anon, authenticated;
grant execute on function public.kv_datei_auslagern(text, text) to service_role;

-- ⑤ ---------------------------------------------------------------------------
create or replace function public.kv_datei_zurueckholen(p_key text, p_wert text)
returns text
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_ist text;
begin
  select a.value into v_ist from public.app_state a where a.key = p_key for update;
  if not public.kv_datei_ist_verweis(v_ist) then return 'kein_verweis'; end if;
  if p_wert is null or encode(sha256(convert_to(p_wert, 'UTF8')), 'hex') <> (v_ist::jsonb ->> 'objekt') then return 'ungleich'; end if;
  update public.app_state set value = p_wert, version = coalesce(version, 0) + 1, updated_at = now() where key = p_key;
  return 'zurueck';
end;
$$;
revoke all on function public.kv_datei_zurueckholen(text, text) from public, anon, authenticated;
grant execute on function public.kv_datei_zurueckholen(text, text) to service_role;

-- ⑥ ---------------------------------------------------------------------------
create or replace function public.kv_datei_ausgelagert(p_name text)
returns boolean language sql stable security definer set search_path to 'public', 'pg_temp'
as $$ select exists (select 1 from public.kv_dateien_stand s where s.key = p_name and s.ausgelagert_am is not null) $$;
revoke all on function public.kv_datei_ausgelagert(text) from public, anon;
grant execute on function public.kv_datei_ausgelagert(text) to authenticated, service_role;

do $$
begin
  if to_regclass('storage.objects') is null then
    raise notice 'dateien auslagern : pas de schéma storage ici, policies non posées';
    return;
  end if;
  execute 'drop policy if exists kv_dateien_ausgelagert_einfuegen on storage.objects';
  execute $p$create policy kv_dateien_ausgelagert_einfuegen on storage.objects as restrictive for insert to authenticated
             with check (bucket_id <> 'kv-dateien' or not public.kv_datei_ausgelagert(name))$p$;
  execute 'drop policy if exists kv_dateien_ausgelagert_aendern on storage.objects';
  execute $p$create policy kv_dateien_ausgelagert_aendern on storage.objects as restrictive for update to authenticated
             using (bucket_id <> 'kv-dateien' or not public.kv_datei_ausgelagert(name))
             with check (bucket_id <> 'kv-dateien' or not public.kv_datei_ausgelagert(name))$p$;
end $$;
