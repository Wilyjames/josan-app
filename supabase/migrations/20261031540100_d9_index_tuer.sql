-- =============================================================================
-- UMZUG D9 (31.10.2026, Los U9/D9 « Rest ») — SCHREIB-TÜR JE ZEILE FÜR DIE
-- BEIDEN KENNUNGS-INDIZES state:fileindex und state:chatindex.
-- =============================================================================
-- MANIFEST
--   Domänen   fileindex (state:fileindex), chatindex (state:chatindex)
--   Tür       public.d9_index_setzen(p_key text, p_ops jsonb)            NEU
--   Schalter  app_config.read_from["schreib_zeile.<d>"] = "ein"
--             (KERN schreib_zeile_an) ; fehlt oder
--             anderer Wert = AUS : die Tür schreibt nichts, Antwort
--             grund 'aus', der Browser nimmt den heutigen Weg.
--   KERN      public.schreib_zeile_an(text), kv_zeilen (K1-UMZUG-U1,
--             20261031161100–161500) : Schalter und Zeile je Kennung (daten true = im
--             Index, JSON-null = entfernt, version).
--   Zeilen    trg_98_d9_index_zeilen : bucht kv_zeilen für JEDEN Schreiber des
--             Index (Tür, trg_97_chatindex_folgen, Blob-Rückfall), selbe Transaktion.
--   Parität   public.d9_index_paritaet(p_key, p_anwenden)                NEU
--   Rechte    unverändert. Die Tür ist SECURITY INVOKER : sie schreibt die
--             KV-Zeile mit der RLS des Aufrufers (derselbe Schreibkreis wie
--             heute, app_state_schreibbar über die Policies von app_state).
--             Die Zeile in dateien_kv_eintraege / kanal_kv_eintraege schreibt
--             der Spiegel trg_95 (SECURITY DEFINER) im selben Statement.
--             Keine Policy, kein role_permissions.
--   Daten     keine. Kein Schalter wird gesetzt.
--
-- WARUM. Beide Indizes sind LISTEN VON KENNUNGEN (Zeichenketten, früher auch
-- {id,name}) : kv4 kennt dafür nur « ein Wert » (eine Zeile), die generische
-- Zeilen-Tür (KERN) kann sie nicht je Eintrag schreiben. Jeder Dateiupload
-- (lib/files.js dateiIndexieren) und jeder neue Chat-Faden
-- (modules/chat/repository.js chatIndexEintragen) liest heute den GANZEN
-- Index, hängt eine Kennung an und schreibt ihn mit CAS auf die Version des
-- Schlüssels zurück : zwei Geräte = Kollision, obwohl jede Kennung eine
-- eigene Entität ist.
--
-- WAS. d9_index_setzen(p_key, p_ops) :
--   · p_ops = [{op:'dazu'|'weg', id, erwartet?, pos?}] (1 bis 200) ; `pos` =
--     Stelle in der Zielliste (0-basiert), damit Browser und Server dieselbe
--     Reihenfolge tragen (Umbenennung an Ort und Stelle) ;
--   · die KV-Zeile wird gesperrt (for update, RLS des Aufrufers ; nicht
--     sichtbar → {ok:false, grund:'refus'}, der Browser nennt den Refus über
--     den heutigen Weg) ; ein Index, der keine Liste ist → grund 'unlesbar'
--     (nichts wird « repariert », wie lib/files.js) ;
--   · JE KENNUNG : 'dazu' fügt ein, wenn sie fehlt — schon da (z. B. vom
--     Server-Schreiber trg_97_chatindex_folgen) ist KEIN Konflikt ; 'weg' entfernt sie (beide
--     Formen, Zeichenkette und {id}). Verschiedene Kennungen kollidieren NIE,
--     egal wie weit die Version des Schlüssels sich bewegt hat ;
--   · `erwartet` (true = war da, false = war nicht da), wenn angegeben : weicht
--     der Stand ab, hat ein anderes Gerät DIESELBE Kennung geändert →
--     {ok:false, grund:'konflikt', teil, id} (wie kv_zeilen_setzen) und NICHTS geschrieben ;
--   · die übrigen Einträge bleiben zeichengenau (json, nicht jsonb) ;
--   · nichts zu tun → {ok:true, version, unveraendert:true}, keine Schreibung.
--
-- ROLLBACK :
--   update public.app_config set value = value - 'schreib_zeile.fileindex' - 'schreib_zeile.chatindex' where key = 'read_from';
--   drop function if exists public.d9_index_paritaet(text, boolean);
--   drop trigger if exists trg_98_d9_index_zeilen on public.app_state;
--   drop function if exists public.d9_index_zeilen_folgen();
--   drop function if exists public.d9_index_setzen(text, jsonb);
--   drop function if exists public.d9_index_kennung(text);
--   delete from public.kv_zeilen where domaene in ('fileindex', 'chatindex');
-- =============================================================================

-- Eine Kennung eines Index-Elements (Zeichenkette oder {id}) ; sonst null.
create or replace function public.d9_index_kennung(p_e text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case json_typeof(p_e::json) when 'string' then p_e::json #>> '{}' when 'object' then p_e::json ->> 'id' end
$$;
revoke all on function public.d9_index_kennung(text) from public, anon;
grant execute on function public.d9_index_kennung(text) to authenticated, service_role;

create or replace function public.d9_index_setzen(p_key text, p_ops jsonb)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_dom  text := case p_key when 'state:fileindex' then 'fileindex' when 'state:chatindex' then 'chatindex' end;
  v_text text;
  v_db   bigint;
  v_ver  bigint;
  v_n    int := 0;
  v_arr  text[];
  v_len  int;
  v_pos  int;
  o      jsonb;
  v_id   text;
  v_da   boolean;
begin
  if v_dom is null then
    raise exception 'd9_index_setzen : Schlüssel nicht zugelassen (%)', p_key using errcode = '22023';
  end if;
  if p_ops is null or jsonb_typeof(p_ops) <> 'array' or jsonb_array_length(p_ops) = 0 or jsonb_array_length(p_ops) > 200 then
    raise exception 'd9_index_setzen : 1 bis 200 Änderungen erwartet' using errcode = '22023';
  end if;
  if exists (select 1 from jsonb_array_elements(p_ops) x
              where jsonb_typeof(x) <> 'object' or coalesce(x ->> 'op', '') not in ('dazu', 'weg')
                 or jsonb_typeof(x -> 'id') is distinct from 'string' or coalesce(x ->> 'id', '') = ''
                 or (x ? 'erwartet' and jsonb_typeof(x -> 'erwartet') <> 'boolean')
                 or (x ? 'pos' and (jsonb_typeof(x -> 'pos') <> 'number' or (x ->> 'pos')::numeric < 0))) then
    raise exception 'd9_index_setzen : Änderung {op: dazu|weg, id, erwartet?, pos?} erwartet' using errcode = '22023';
  end if;
  if not public.schreib_zeile_an(v_dom) then
    return jsonb_build_object('ok', false, 'grund', 'aus');
  end if;

  select a.value, a.version into v_text, v_db from public.app_state a where a.key = p_key for update;
  if not found then return jsonb_build_object('ok', false, 'grund', 'refus'); end if;
  begin
    if json_typeof(coalesce(v_text, '[]')::json) <> 'array' then return jsonb_build_object('ok', false, 'grund', 'unlesbar'); end if;
    v_arr := array(select e::text from json_array_elements(coalesce(v_text, '[]')::json) with ordinality t(e, n) order by n);
  exception when others then
    return jsonb_build_object('ok', false, 'grund', 'unlesbar');
  end;

  -- ① jede Kennung gegen den Stand (CAS je Kennung) ; erst prüfen, dann ändern : alles oder nichts
  for o in select * from jsonb_array_elements(p_ops) loop
    v_id := o ->> 'id';
    v_da := exists (select 1 from unnest(v_arr) x where public.d9_index_kennung(x) = v_id);
    if o ? 'erwartet' and (o ->> 'erwartet')::boolean is distinct from v_da then
      return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '', 'id', v_id);
    end if;
  end loop;
  -- ② entfernen
  for o in select * from jsonb_array_elements(p_ops) x where x ->> 'op' = 'weg' loop
    v_len := cardinality(v_arr);
    v_arr := array(select x from unnest(v_arr) with ordinality t(x, n) where public.d9_index_kennung(x) is distinct from (o ->> 'id') order by n);
    if cardinality(v_arr) <> v_len then v_n := v_n + 1; end if;
  end loop;
  -- ③ hinzufügen, an der Stelle `pos` (0-basiert, aufsteigend) ; ohne pos am Ende.
  --    Schon da (z. B. vom Server-Schreiber trg_97_chatindex_folgen) : nichts zu tun, KEIN Konflikt.
  for o in select x from jsonb_array_elements(p_ops) x where x ->> 'op' = 'dazu'
             order by (x ->> 'pos')::numeric nulls last loop
    v_id := o ->> 'id';
    if exists (select 1 from unnest(v_arr) x where public.d9_index_kennung(x) = v_id) then continue; end if;
    v_pos := least(coalesce((o ->> 'pos')::numeric::int, cardinality(v_arr)), coalesce(cardinality(v_arr), 0));
    v_arr := coalesce(v_arr[1:v_pos], '{}') || to_json(v_id)::text || coalesce(v_arr[v_pos + 1:], '{}');
    v_n := v_n + 1;
  end loop;

  if v_n = 0 then
    return jsonb_build_object('ok', true, 'version', v_db, 'unveraendert', true);
  end if;
  update public.app_state a
     set value = '[' || array_to_string(v_arr, ',') || ']', version = coalesce(v_db, 0) + 1, updated_at = now()
   where a.key = p_key and a.version is not distinct from v_db
  returning a.version into v_ver;
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'refus'); end if;
  -- die Zeilen je Kennung bucht trg_98_d9_index_zeilen (unten), für JEDEN Schreiber dieses Schlüssels
  return jsonb_build_object('ok', true, 'version', v_ver, 'domaene', v_dom, 'zeilen', v_n);
end;
$$;
revoke all on function public.d9_index_setzen(text, jsonb) from public, anon;
grant execute on function public.d9_index_setzen(text, jsonb) to authenticated, service_role;
comment on function public.d9_index_setzen(text, jsonb) is
  'UMZUG D9 : Kennungs-Index state:fileindex / state:chatindex je Kennung ; Schalter read_from[schreib_zeile.<d>]=ein, Standard AUS ; CAS je Kennung (erwartet), dazu idempotent mit pos ; RLS des Aufrufers.';

-- Die Zeile je Kennung (kv_zeilen) folgt JEDEM Schreiber des Index — der Tür,
-- dem Server-Schreiber trg_97_chatindex_folgen (r33 : neuer Faden → Index),
-- einem Blob-Rückfall —, in derselben Transaktion. Nur bei Schalter EIN ;
-- beim Einschalten füllt d9_index_paritaet(key, true) nach (Runbook).
create or replace function public.d9_index_zeilen_folgen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom text := case new.key when 'state:fileindex' then 'fileindex' when 'state:chatindex' then 'chatindex' end;
  v_alt text[];
  v_neu text[];
begin
  if v_dom is null or not public.schreib_zeile_an(v_dom) then return null; end if;
  begin
    v_neu := array(select public.d9_index_kennung(e::text) from json_array_elements(coalesce(new.value, '[]')::json) e);
    v_alt := case when tg_op = 'UPDATE' then
               array(select public.d9_index_kennung(e::text) from json_array_elements(coalesce(old.value, '[]')::json) e)
             else '{}'::text[] end;
  exception when others then
    return null;   -- ein unlesbarer Index : keine Zeilen, die Parität zeigt es
  end;
  insert into public.kv_zeilen as k (schluessel, teil, eintrag_id, domaene, daten, version, geaendert_am, geaendert_von)
  select new.key, '', x, v_dom, 'true'::jsonb, 1, now(), auth.uid()
    from (select distinct x from unnest(v_neu) x where x is not null and x <> '' and not (x = any (v_alt))) d
  on conflict (schluessel, teil, eintrag_id) do update
    set daten = 'true'::jsonb, version = k.version + 1, geaendert_am = now(), geaendert_von = auth.uid()
    where k.daten is distinct from 'true'::jsonb;
  update public.kv_zeilen z set daten = 'null'::jsonb, version = z.version + 1, geaendert_am = now(), geaendert_von = auth.uid()
   where z.schluessel = new.key and z.teil = '' and z.daten = 'true'::jsonb
     and z.eintrag_id in (select x from unnest(v_alt) x where x is not null and not (x = any (v_neu)));
  return null;
end;
$$;
revoke all on function public.d9_index_zeilen_folgen() from public, anon, authenticated;
drop trigger if exists trg_98_d9_index_zeilen on public.app_state;
create trigger trg_98_d9_index_zeilen
  after insert or update of value on public.app_state
  for each row when (new.key in ('state:fileindex', 'state:chatindex'))
  execute function public.d9_index_zeilen_folgen();

-- Parität / Rückfüllen : Kennungen im KV ↔ Zeilen in kv_zeilen (daten = true).
-- p_anwenden = false zählt nur (Vorschau). Nur Eigentümer (Deploy).
create or replace function public.d9_index_paritaet(p_key text, p_anwenden boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom  text := case p_key when 'state:fileindex' then 'fileindex' when 'state:chatindex' then 'chatindex' end;
  v_text text;
  v_kv   text[];
  v_zl   text[];
begin
  if v_dom is null then
    raise exception 'd9_index_paritaet : Schlüssel nicht zugelassen (%)', p_key using errcode = '22023';
  end if;
  select value into v_text from public.app_state where key = p_key;
  begin
    select coalesce(array_agg(distinct x order by x), '{}') into v_kv
      from (select case json_typeof(e) when 'string' then e #>> '{}' when 'object' then e ->> 'id' end x
              from json_array_elements(coalesce(v_text, '[]')::json) e) t where coalesce(x, '') <> '';
  exception when others then
    return jsonb_build_object('domaene', v_dom, 'unlesbar', true);
  end;
  if p_anwenden then
    insert into public.kv_zeilen (schluessel, teil, eintrag_id, domaene, daten)
    select p_key, '', x, v_dom, 'true'::jsonb from unnest(v_kv) x
    on conflict (schluessel, teil, eintrag_id) do update set daten = 'true'::jsonb, domaene = excluded.domaene,
      version = public.kv_zeilen.version + 1, geaendert_am = now()
      where public.kv_zeilen.daten is distinct from 'true'::jsonb;
    update public.kv_zeilen z set daten = null, version = z.version + 1, geaendert_am = now()
     where z.schluessel = p_key and z.daten = 'true'::jsonb and not (z.eintrag_id = any (v_kv));
  end if;
  select coalesce(array_agg(eintrag_id order by eintrag_id), '{}') into v_zl
    from public.kv_zeilen where schluessel = p_key and daten = 'true'::jsonb;
  return jsonb_build_object('domaene', v_dom, 'angewendet', p_anwenden, 'kv', cardinality(v_kv), 'zeilen', cardinality(v_zl),
    'fehlt', (select count(*) from unnest(v_kv) x where not (x = any (v_zl))),
    'ueberzaehlig', (select count(*) from unnest(v_zl) x where not (x = any (v_kv))));
end;
$$;
revoke all on function public.d9_index_paritaet(text, boolean) from public, anon, authenticated, service_role;
