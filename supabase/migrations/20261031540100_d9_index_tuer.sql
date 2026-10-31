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
--   KERN      public.schreib_zeile_an(text), kv_zeilen, kv_zeilen_buchen
--             (K1-UMZUG-U1, 20261031160000) : Schalter und Zeile je Kennung
--             (kv_zeilen : daten true = im Index, JSON-null = entfernt, version).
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
--   · p_ops = [{op:'dazu'|'weg', id, erwartet?}] (1 bis 200) ;
--   · die KV-Zeile wird gesperrt (for update, RLS des Aufrufers ; nicht
--     sichtbar → {ok:false, grund:'refus'}, der Browser nennt den Refus über
--     den heutigen Weg) ; ein Index, der keine Liste ist → grund 'unlesbar'
--     (nichts wird « repariert », wie lib/files.js) ;
--   · JE KENNUNG : 'dazu' hängt an, wenn sie fehlt ; 'weg' entfernt sie (beide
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
--   drop function if exists public.d9_index_setzen(text, jsonb);
--   delete from public.kv_zeilen where domaene in ('fileindex', 'chatindex');
-- =============================================================================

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
  o      jsonb;
  v_id   text;
  v_da   boolean;
  v_zl   jsonb := '[]'::jsonb;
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
                 or (x ? 'erwartet' and jsonb_typeof(x -> 'erwartet') <> 'boolean')) then
    raise exception 'd9_index_setzen : Änderung {op: dazu|weg, id, erwartet?} erwartet' using errcode = '22023';
  end if;
  if not public.schreib_zeile_an(v_dom) then
    return jsonb_build_object('ok', false, 'grund', 'aus');
  end if;

  select a.value, a.version into v_text, v_db from public.app_state a where a.key = p_key for update;
  if not found then return jsonb_build_object('ok', false, 'grund', 'refus'); end if;
  v_text := coalesce(v_text, '[]');
  begin
    if json_typeof(v_text::json) <> 'array' then return jsonb_build_object('ok', false, 'grund', 'unlesbar'); end if;
  exception when others then
    return jsonb_build_object('ok', false, 'grund', 'unlesbar');
  end;

  for o in select * from jsonb_array_elements(p_ops) loop
    v_id := o ->> 'id';
    select exists (select 1 from json_array_elements(v_text::json) e
                    where (json_typeof(e) = 'string' and e #>> '{}' = v_id)
                       or (json_typeof(e) = 'object' and e ->> 'id' = v_id)) into v_da;
    -- CAS je Zeile : dieselbe Kennung von einem anderen Gerät geändert
    if o ? 'erwartet' and (o ->> 'erwartet')::boolean is distinct from v_da then
      return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '', 'id', v_id);
    end if;
    if (o ->> 'op') = 'dazu' and not v_da then
      v_text := case when json_array_length(v_text::json) = 0 then '[' || to_json(v_id)::text || ']'
                     else left(rtrim(v_text), length(rtrim(v_text)) - 1) || ',' || to_json(v_id)::text || ']' end;
      v_n := v_n + 1;
      v_zl := v_zl || jsonb_build_array(jsonb_build_object('teil', '', 'id', v_id, 'daten', true));
    elsif (o ->> 'op') = 'weg' and v_da then
      select '[' || coalesce(string_agg(e::text, ',' order by n), '') || ']' into v_text
        from json_array_elements(v_text::json) with ordinality t(e, n)
       where not ((json_typeof(e) = 'string' and e #>> '{}' = v_id)
               or (json_typeof(e) = 'object' and e ->> 'id' = v_id));
      v_n := v_n + 1;
      v_zl := v_zl || jsonb_build_array(jsonb_build_object('teil', '', 'id', v_id, 'daten', null));
    end if;
  end loop;

  if v_n = 0 then
    return jsonb_build_object('ok', true, 'version', v_db, 'unveraendert', true);
  end if;
  update public.app_state a
     set value = v_text, version = coalesce(v_db, 0) + 1, updated_at = now()
   where a.key = p_key and a.version is not distinct from v_db
  returning a.version into v_ver;
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'refus'); end if;
  -- die Zeile je Kennung (KERN kv_zeilen, mit Version), in derselben Transaktion
  return jsonb_build_object('ok', true, 'version', v_ver, 'domaene', v_dom,
    'zeilen', public.kv_zeilen_buchen(p_key, v_dom, v_zl, v_ver));
end;
$$;
revoke all on function public.d9_index_setzen(text, jsonb) from public, anon;
grant execute on function public.d9_index_setzen(text, jsonb) to authenticated, service_role;
comment on function public.d9_index_setzen(text, jsonb) is
  'UMZUG D9 : Kennungs-Index state:fileindex / state:chatindex je Kennung ; Schalter read_from[schreib_zeile.<d>]=an, Standard AUS ; CAS je Kennung (erwartet) ; RLS des Aufrufers.';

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
