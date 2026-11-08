-- =============================================================================
-- K1-UMZUG-U1 · KERN (31.10.2026, Koordinator #43 6541892984, KV-PLAN « Étape 6 ») —
-- DIE GEMEINSAME SCHREIB-TÜR JE ZEILE, für jede Domäne wiederverwendbar.
-- =============================================================================
-- Inhaber 31.10. ~09:30Z (Koordinator #43 6541726201) : « chaque domaine doit
-- avoir sa ligne ». Gemessen (Deploy #43 6541757205) : die Kollisionen kommen
-- daher, dass der Client den GANZEN KV-Wert mit dem CAS des Schlüssels schreibt.
--
-- VORLAGE (darauf gebaut, nicht daneben) : kv_eintraege_setzen / kv_eintrag_spec /
-- kv_eintrag_text (20261031070100), docs/MUSTER-CAS-JE-EINTRAG.md.
--
-- WAS DER KERN POSE :
--  ① schreib_zeile_an(p_domaene) — der Schalter je Domäne :
--     app_config.read_from["schreib_zeile.<domaene>"] = "ein". Absent oder
--     anders = AUS (heutiger Weg, nichts ändert sich).
--  ② kv_zeilen_domaenen — die Anmeldung einer Domäne : Schlüssel-Muster (regex)
--     und Spezifikation in der Form von kv_eintrag_spec (teil / pfad / form).
--     Jedes U-Los meldet seine Domäne mit EINER Zeile in SEINER Migration an.
--  ③ kv_zeilen — die Zeile je Entität (schluessel, teil, eintrag_id) mit
--     VERSION. Kein Lesen für authenticated (gelesen wird wie heute über die
--     Spiegel / den KV) ; geschrieben nur durch ④.
--  ④ kv_zeilen_setzen(p_key, p_aenderungen) — SECURITY INVOKER (Rechte wie
--     heute : die KV-Kopie wird mit den Rechten des Aufrufers geschrieben, RLS
--     und alle Wachen auf app_state gelten unverändert). Je Änderung
--     {teil, id, alt, neu, version?} :
--       · CAS JE ZEILE : `version` (falls gesendet) = Version der Zeile, sonst
--         `alt` = der Eintrag, wie der Browser ihn gelesen hat (null = neu).
--         Weicht der Stand ab → {ok:false, grund:'konflikt', teil, id} und
--         NICHTS wird geschrieben (alles oder nichts). Nichts geht still verloren.
--       · KEIN CAS des ganzen Schlüssels mehr : zwei Geräte an zwei Einträgen
--         kollidieren nicht.
--       · die KV-Kopie zieht der Server in DERSELBEN Transaktion nach
--         (kv_eintrag_text), die Spiegel (trg_95) folgen wie heute.
--     Schalter AUS → {ok:false, grund:'aus'} : der Client bleibt beim heutigen Weg.
--  ⑤ kv_zeilen_rueckfuellen(p_domaene, p_anwenden) — Rückfüllen KV → kv_zeilen.
--     p_anwenden = false zählt nur (Vorschau). Nur Eigentümer (Deploy).
--  ⑥ kv_zeilen_paritaet(p_domaene) — Zählabgleich Zeilen ↔ KV (nur lesen).
--
-- Rechte : keine bestehende Policy, kein bestehendes GRANT wird geändert.
-- Daten : nichts wird gelöscht ; bei AUS schreibt der Kern nichts.
--
-- ROLLBACK :
--   drop function if exists public.kv_zeilen_paritaet(text);
--   drop function if exists public.kv_zeilen_rueckfuellen(text, boolean);
--   drop function if exists public.kv_zeilen_setzen(text, jsonb);
--   drop function if exists public.kv_zeilen_buchen(text, text, jsonb);
--   drop function if exists public.kv_zeilen_basis(text, text, text);
--   drop function if exists public.kv_zeilen_domaene(text);
--   drop table if exists public.kv_zeilen;
--   drop table if exists public.kv_zeilen_domaenen;
--   drop function if exists public.schreib_zeile_an(text);
-- =============================================================================

-- ① --------------------------------------------------------------------------
create or replace function public.schreib_zeile_an(p_domaene text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> ('schreib_zeile.' || p_domaene) = 'ein'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.schreib_zeile_an(text) is
  'K1-UMZUG-U1 KERN (31.10.2026) : Schalter je Domaene, app_config.read_from["schreib_zeile.<domaene>"] = "ein". Absent = AUS.';
revoke all on function public.schreib_zeile_an(text) from public, anon;
grant execute on function public.schreib_zeile_an(text) to authenticated, service_role;

-- ② --------------------------------------------------------------------------
create table if not exists public.kv_zeilen_domaenen (
  domaene    text primary key check (domaene ~ '^[a-z0-9_]{2,40}$'),
  muster     text not null,                 -- regex auf den KV-Schlüssel (ohne demo:)
  spec       jsonb not null check (jsonb_typeof(spec) = 'array'),   -- Form wie kv_eintrag_spec
  angemeldet_am timestamptz not null default now(),
  los        text
);
comment on table public.kv_zeilen_domaenen is
  'K1-UMZUG-U1 KERN : Anmeldung je Domaene fuer kv_zeilen_setzen (Schluessel-Muster, Spezifikation teil/pfad/form wie kv_eintrag_spec).';
alter table public.kv_zeilen_domaenen enable row level security;
revoke all on table public.kv_zeilen_domaenen from anon, authenticated;
grant select on table public.kv_zeilen_domaenen to service_role;

-- ③ --------------------------------------------------------------------------
create table if not exists public.kv_zeilen (
  schluessel   text not null,
  teil         text not null default '',
  eintrag_id   text not null,
  domaene      text not null,
  daten        jsonb,                          -- null = gelöscht (die Zeile bleibt, mit Version)
  version      bigint not null default 1,
  geaendert_am timestamptz not null default now(),
  geaendert_von uuid,
  primary key (schluessel, teil, eintrag_id)
);
create index if not exists kv_zeilen_domaene_idx on public.kv_zeilen (domaene);
comment on table public.kv_zeilen is
  'K1-UMZUG-U1 KERN : eine Zeile je Entitaet einer umgezogenen Domaene, mit Version (CAS je Zeile). Geschrieben nur durch kv_zeilen_setzen.';
alter table public.kv_zeilen enable row level security;
revoke all on table public.kv_zeilen from anon, authenticated;
grant select on table public.kv_zeilen to service_role;

create or replace function public.kv_zeilen_domaene(p_key text)
returns public.kv_zeilen_domaenen
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select d.* from public.kv_zeilen_domaenen d
   where regexp_replace(coalesce(p_key, ''), '^demo:', '') ~ d.muster
   order by d.domaene limit 1;
$$;
revoke all on function public.kv_zeilen_domaene(text) from public, anon;
grant execute on function public.kv_zeilen_domaene(text) to authenticated, service_role;

-- Die Version einer Zeile (null = keine Zeile). DEFINER, weil kv_zeilen nicht
-- lesbar ist ; nur wer den Schlüssel lesen darf, erfährt sie (Muster ⑥).
create or replace function public.kv_zeilen_basis(p_key text, p_teil text, p_id text)
returns bigint
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select z.version from public.kv_zeilen z
   where z.schluessel = p_key and z.teil = coalesce(p_teil, '') and z.eintrag_id = coalesce(p_id, '')
     and public.app_state_lesbar(p_key);
$$;
revoke all on function public.kv_zeilen_basis(text, text, text) from public, anon;
grant execute on function public.kv_zeilen_basis(text, text, text) to authenticated, service_role;

-- Bucht die Zeilen NACH der KV-Schreibung des Aufrufers (gleiche Transaktion).
-- Wird nur aus kv_zeilen_setzen gerufen ; prüft selbst, dass der Schlüssel in
-- dieser Transaktion geschrieben wurde (die Version, die der Aufrufer meldet).
create or replace function public.kv_zeilen_buchen(p_key text, p_domaene text, p_zeilen jsonb, p_kv_version bigint)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  z     jsonb;
  v_ver bigint;
  aus   jsonb := '[]'::jsonb;
begin
  if not exists (select 1 from public.app_state a where a.key = p_key and a.version = p_kv_version
                   and a.updated_at = now()) then
    raise exception 'kv_zeilen_buchen : Schlüssel % nicht in dieser Transaktion geschrieben', p_key using errcode = '42501';
  end if;
  for z in select * from jsonb_array_elements(p_zeilen) loop
    insert into public.kv_zeilen as k (schluessel, teil, eintrag_id, domaene, daten, version, geaendert_am, geaendert_von)
    values (p_key, coalesce(z ->> 'teil', ''), coalesce(z ->> 'id', ''), p_domaene, z -> 'daten', 1, now(), auth.uid())
    on conflict (schluessel, teil, eintrag_id) do update
      set daten = excluded.daten, version = k.version + 1, geaendert_am = now(), geaendert_von = auth.uid(),
          domaene = excluded.domaene
    returning k.version into v_ver;
    aus := aus || jsonb_build_array(jsonb_build_object('teil', coalesce(z ->> 'teil', ''), 'id', coalesce(z ->> 'id', ''), 'version', v_ver));
  end loop;
  return aus;
end;
$$;
revoke all on function public.kv_zeilen_buchen(text, text, jsonb, bigint) from public, anon;
grant execute on function public.kv_zeilen_buchen(text, text, jsonb, bigint) to authenticated, service_role;

-- ④ --------------------------------------------------------------------------
create or replace function public.kv_zeilen_setzen(p_key text, p_aenderungen jsonb)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_dom   public.kv_zeilen_domaenen;
  v_spec  jsonb;
  v_alt   text;
  v_db    bigint;
  v_neu   text;
  v_ver   bigint;
  a       jsonb;
  s       jsonb;
  v_teil  text;
  v_id    text;
  v_sub   text;
  v_ist   text;
  v_nt    text;
  v_nj    jsonb;
  v_zver  bigint;
  v_zeilen jsonb := '[]'::jsonb;
begin
  v_dom := public.kv_zeilen_domaene(p_key);
  if v_dom.domaene is null then
    raise exception 'kv_zeilen_setzen : Schlüssel nicht angemeldet (%)', p_key using errcode = '22023';
  end if;
  if p_key like 'demo:%' or not public.schreib_zeile_an(v_dom.domaene) then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', v_dom.domaene);
  end if;
  v_spec := v_dom.spec;
  if p_aenderungen is null or jsonb_typeof(p_aenderungen) <> 'array' or jsonb_array_length(p_aenderungen) = 0
     or jsonb_array_length(p_aenderungen) > 200 then
    raise exception 'kv_zeilen_setzen : 1 bis 200 Änderungen erwartet' using errcode = '22023';
  end if;
  -- Sperre auf die KV-Kopie (mit den Rechten des Aufrufers) : die Geräte reihen sich am Server.
  select a2.value, a2.version into v_alt, v_db from public.app_state a2 where a2.key = p_key for update;
  if not found then
    insert into public.app_state (key, value, version, updated_at)
    values (p_key, case when (v_spec -> 0 ->> 'form') = 'liste' and jsonb_array_length(coalesce(v_spec -> 0 -> 'pfad', '[]'::jsonb)) = 0 then '[]' else '{}' end, 0, now())
    on conflict (key) do nothing;
    select a2.value, a2.version into v_alt, v_db from public.app_state a2 where a2.key = p_key for update;
  end if;
  v_neu := coalesce(v_alt, case when (v_spec -> 0 ->> 'form') = 'liste' and jsonb_array_length(coalesce(v_spec -> 0 -> 'pfad', '[]'::jsonb)) = 0 then '[]' else '{}' end);

  for a in select * from jsonb_array_elements(p_aenderungen) loop
    v_teil := coalesce(a ->> 'teil', '');
    v_id := coalesce(a ->> 'id', '');
    s := null;
    select x into s from jsonb_array_elements(v_spec) x where coalesce(x ->> 'teil', '') = v_teil;
    if s is null then
      raise exception 'kv_zeilen_setzen : Teil % unbekannt', v_teil using errcode = '22023';
    end if;
    if (s ->> 'form') <> 'wert' and v_id = '' then
      raise exception 'kv_zeilen_setzen : Eintrag ohne id' using errcode = '22023';
    end if;
    if a ? 'neu' and jsonb_typeof(a -> 'neu') not in ('string', 'null') then
      raise exception 'kv_zeilen_setzen : neu ist JSON-Text oder null' using errcode = '22023';
    end if;
    v_nt := case when jsonb_typeof(a -> 'neu') = 'string' then a ->> 'neu' end;
    v_nj := v_nt::jsonb;   -- genau EIN JSON-Wert (22P02 sonst)
    if (s ->> 'form') = 'liste' and v_nj is not null
       and (jsonb_typeof(v_nj) <> 'object' or coalesce(v_nj ->> 'id', '') <> v_id) then
      raise exception 'kv_zeilen_setzen : id des neuen Eintrags passt nicht' using errcode = '22023';
    end if;
    if jsonb_array_length(coalesce(s -> 'pfad', '[]'::jsonb)) = 0 then
      v_sub := v_neu;
    else
      select w::text into v_sub from json_each(v_neu::json) t(k, w) where k = s -> 'pfad' ->> 0 limit 1;
    end if;
    v_ist := null;
    if (s ->> 'form') = 'wert' then
      v_ist := v_sub;
    elsif (s ->> 'form') = 'liste' then
      select e::text into v_ist from json_array_elements(coalesce(v_sub, '[]')::json) with ordinality t(e, o)
       where json_typeof(e) = 'object' and e ->> 'id' = v_id order by o limit 1;
    else
      select w::text into v_ist from json_each(coalesce(v_sub, '{}')::json) t(k, w) where k = v_id limit 1;
    end if;
    -- CAS JE ZEILE : die Version der Zeile, wenn der Browser sie kennt ; sonst der gelesene Inhalt.
    if a ? 'version' and jsonb_typeof(a -> 'version') = 'number' then
      select z.version into v_zver from public.kv_zeilen z
       where z.schluessel = p_key and z.teil = v_teil and z.eintrag_id = v_id;
      if v_zver is distinct from (a ->> 'version')::bigint then
        return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', v_teil, 'id', v_id, 'version', v_zver);
      end if;
    elsif (v_ist is null or v_ist::jsonb = 'null'::jsonb) is distinct from (a -> 'alt' is null or jsonb_typeof(a -> 'alt') = 'null')
       or (v_ist is not null and a -> 'alt' is not null and v_ist::jsonb is distinct from (a -> 'alt')) then
      return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', v_teil, 'id', v_id);
    end if;
    if (s ->> 'form') = 'wert' then
      v_neu := public.kv_eintrag_text(v_neu, 'objekt', s -> 'pfad' ->> 0, v_nt);
    else
      v_sub := public.kv_eintrag_text(v_sub, s ->> 'form', v_id, v_nt);
      if jsonb_array_length(coalesce(s -> 'pfad', '[]'::jsonb)) = 0 then v_neu := v_sub;
      else v_neu := public.kv_eintrag_text(v_neu, 'objekt', s -> 'pfad' ->> 0, v_sub);
      end if;
    end if;
    v_zeilen := v_zeilen || jsonb_build_array(jsonb_build_object('teil', v_teil, 'id', v_id, 'daten', v_nj));
  end loop;

  -- Die KV-Kopie, mit den Rechten des Aufrufers (RLS + Wachen wie heute).
  update public.app_state a3
     set value = v_neu, version = v_db + 1, updated_at = now()
   where a3.key = p_key and a3.version = v_db
  returning a3.version into v_ver;
  if v_ver is null then
    raise exception 'kv_zeilen_setzen : KV-Kopie von % nicht geschrieben', p_key using errcode = '42501';
  end if;
  return jsonb_build_object('ok', true, 'version', v_ver, 'domaene', v_dom.domaene,
    'zeilen', public.kv_zeilen_buchen(p_key, v_dom.domaene, v_zeilen, v_ver));
end;
$$;
revoke all on function public.kv_zeilen_setzen(text, jsonb) from public, anon;
grant execute on function public.kv_zeilen_setzen(text, jsonb) to authenticated, service_role;
comment on function public.kv_zeilen_setzen(text, jsonb) is
  'K1-UMZUG-U1 KERN : Eintraege einer angemeldeten Domaene je Zeile setzen (CAS je Zeile : version oder alt), KV-Kopie in derselben Transaktion mit den Rechten des Aufrufers ; Schalter schreib_zeile.<domaene>.';

-- ⑤ --------------------------------------------------------------------------
create or replace function public.kv_zeilen_rueckfuellen(p_domaene text, p_anwenden boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom  public.kv_zeilen_domaenen;
  z      record;
  s      jsonb;
  v_sub  jsonb;
  e      record;
  v_gel  int := 0;
  v_neu  int := 0;
  v_da   int := 0;
  v_unl  int := 0;
begin
  select * into v_dom from public.kv_zeilen_domaenen d where d.domaene = p_domaene;
  if v_dom.domaene is null then
    raise exception 'kv_zeilen_rueckfuellen : Domäne % nicht angemeldet', p_domaene using errcode = '22023';
  end if;
  for z in select a.key, a.value from public.app_state a where a.key ~ v_dom.muster and a.key not like 'demo:%' loop
    for s in select * from jsonb_array_elements(v_dom.spec) loop
      begin
        v_sub := case when jsonb_array_length(coalesce(s -> 'pfad', '[]'::jsonb)) = 0 then z.value::jsonb
                      else z.value::jsonb -> (s -> 'pfad' ->> 0) end;
      exception when others then v_unl := v_unl + 1; continue;
      end;
      for e in
        select coalesce(x ->> 'id', '') as id, x as daten from jsonb_array_elements(case when (s ->> 'form') = 'liste' and jsonb_typeof(v_sub) = 'array' then v_sub else '[]'::jsonb end) x
        union all
        select k, w from jsonb_each(case when (s ->> 'form') = 'objekt' and jsonb_typeof(v_sub) = 'object' then v_sub else '{}'::jsonb end) t(k, w)
        union all
        select '', v_sub where (s ->> 'form') = 'wert' and v_sub is not null
      loop
        v_gel := v_gel + 1;
        if exists (select 1 from public.kv_zeilen k where k.schluessel = z.key and k.teil = coalesce(s ->> 'teil', '') and k.eintrag_id = e.id) then
          v_da := v_da + 1; continue;
        end if;
        v_neu := v_neu + 1;
        if p_anwenden then
          insert into public.kv_zeilen (schluessel, teil, eintrag_id, domaene, daten)
          values (z.key, coalesce(s ->> 'teil', ''), e.id, v_dom.domaene, e.daten)
          on conflict do nothing;
        end if;
      end loop;
    end loop;
  end loop;
  return jsonb_build_object('domaene', p_domaene, 'angewendet', p_anwenden, 'gelesen', v_gel, 'neu', v_neu,
    'bereits', v_da, 'unlesbar', v_unl);
end;
$$;
revoke all on function public.kv_zeilen_rueckfuellen(text, boolean) from public, anon, authenticated, service_role;

-- ⑥ --------------------------------------------------------------------------
create or replace function public.kv_zeilen_paritaet(p_domaene text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom  public.kv_zeilen_domaenen;
  z      record;
  s      jsonb;
  v_sub  jsonb;
  e      record;
  v_kv   int := 0;
  v_gl   int := 0;
  v_abw  int := 0;
  v_fehlt int := 0;
  v_zeilen int;
  v_bsp  text[] := '{}';
  v_d    jsonb;
begin
  select * into v_dom from public.kv_zeilen_domaenen d where d.domaene = p_domaene;
  if v_dom.domaene is null then
    raise exception 'kv_zeilen_paritaet : Domäne % nicht angemeldet', p_domaene using errcode = '22023';
  end if;
  for z in select a.key, a.value from public.app_state a where a.key ~ v_dom.muster and a.key not like 'demo:%' loop
    for s in select * from jsonb_array_elements(v_dom.spec) loop
      begin
        v_sub := case when jsonb_array_length(coalesce(s -> 'pfad', '[]'::jsonb)) = 0 then z.value::jsonb
                      else z.value::jsonb -> (s -> 'pfad' ->> 0) end;
      exception when others then continue;
      end;
      for e in
        select coalesce(x ->> 'id', '') as id, x as daten from jsonb_array_elements(case when (s ->> 'form') = 'liste' and jsonb_typeof(v_sub) = 'array' then v_sub else '[]'::jsonb end) x
        union all
        select k, w from jsonb_each(case when (s ->> 'form') = 'objekt' and jsonb_typeof(v_sub) = 'object' then v_sub else '{}'::jsonb end) t(k, w)
        union all
        select '', v_sub where (s ->> 'form') = 'wert' and v_sub is not null
      loop
        v_kv := v_kv + 1;
        select k.daten into v_d from public.kv_zeilen k where k.schluessel = z.key and k.teil = coalesce(s ->> 'teil', '') and k.eintrag_id = e.id;
        if not found then v_fehlt := v_fehlt + 1;
        elsif v_d is not distinct from e.daten then v_gl := v_gl + 1;
        else v_abw := v_abw + 1; if array_length(v_bsp, 1) is null or array_length(v_bsp, 1) < 5 then v_bsp := v_bsp || (z.key || '/' || e.id); end if;
        end if;
      end loop;
    end loop;
  end loop;
  select count(*)::int into v_zeilen from public.kv_zeilen k where k.domaene = p_domaene and k.daten is not null;
  return jsonb_build_object('domaene', p_domaene, 'kv_eintraege', v_kv, 'gleich', v_gl, 'abweichend', v_abw,
    'fehlen_in_zeilen', v_fehlt, 'zeilen', v_zeilen, 'beispiele', to_jsonb(v_bsp),
    'schalter', public.schreib_zeile_an(p_domaene));
end;
$$;
revoke all on function public.kv_zeilen_paritaet(text) from public, anon, authenticated;
grant execute on function public.kv_zeilen_paritaet(text) to service_role;
