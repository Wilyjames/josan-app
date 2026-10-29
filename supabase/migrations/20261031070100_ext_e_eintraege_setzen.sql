-- =============================================================================
-- EXT Domänen E (29.10.2026, K3-DOMAENEN, #20 6492572997 Punkt 2) — SCHREIBEN
-- JE EINTRAG, CAS JE EINTRAG, für state:dossiers, plan:praesenz:<Woche>,
-- state:lohnsaetze. Muster: docs/MUSTER-CAS-JE-EINTRAG.md (K3-D2, dokumente).
-- =============================================================================
-- WARUM. Jede Geste ersetzt heute den GANZEN Wert mit CAS auf die Version des
-- Schlüssels : zwei Konten, die zwei VERSCHIEDENE Einträge ändern, kollidieren
-- (Prod, 7 Tage : lohnsaetze 37, praesenz 14, dossiers 6 Nachsende-Abbrüche).
-- Die Lese-Umstellung (dossiers/praesenz schon tables) ändert daran nichts.
--
-- WAS. kv_eintraege_setzen(p_key, p_aenderungen, p_version) :
--   · p_aenderungen = [{teil, id, alt, neu}] ; `alt` = der Eintrag, wie der
--     Browser ihn bei p_version gelesen hat (JSON, null = war nicht da), `neu`
--     = der neue als JSON-TEXT (Zeichenkette, so wie der Browser ihn schreibt ;
--     null = entfernen) : der KV-Text bleibt der des Browsers, nicht jsonb-Format. teil/id nach kv_eintrag_spec (gleich
--     kv_lese_quellen / kvLeseQuellen.js) ;
--   · die Zeile wird gesperrt (for update) ; JEDER Eintrag muss noch `alt`
--     sein (jsonb-gleich), sonst { ok:false, grund:'kollision' } und nichts
--     geschrieben ; version + 1 ; der Text der übrigen Einträge zeichengenau ;
--   · hat sich die Version seit p_version bewegt, schreibt die Tür NUR, wenn
--     (Muster, Bedingungen) : ① der Schalter read_from["<d>:cas"] = "eintrag"
--     steht ; ② kein `demo:`-Schlüssel ; ③ kein NEUER Listeneintrag (dossiers :
--     Nummer und Idempotenz hängen am Ganzen) ; ④ jeder Eintrag seit p_version
--     unverändert (= `alt`) ; ⑤ die Strukturfelder (dossiers nr, faktId, woche,
--     vorgaenger) gleich, roh als jsonb verglichen (der Client normalisiert
--     Dossiers nicht) ; ④b die GRUPPE (dossiers : gleiche faktId, Kette über
--     nr/vorgaenger, aktives Dossier = höchste nr) : kein ANDERER Eintrag der
--     Gruppe existiert jetzt oder wird im selben Aufruf geändert/entfernt
--     (Entscheid Koordinator 6493839065, Variante b ; Befund K3-D2 6493827547) —
--     sonst kollision wie heute, Entfernen (neu = null) eingeschlossen ;
--     ⑥ RLS und Auslöser des Aufrufers (INVOKER). Antwort dann
--     cas:'fiche' (wie dokument_setzen) : der Client liest den Schlüssel neu.
--   ABWEICHUNG VOM MUSTER (Bedingung ④) : „unverändert“ wird am INHALT geprüft
--   (`alt`, der Browser hat ihn bei p_version gelesen), nicht an kv_version
--   des Spiegels. Damit hängt die Tür nicht am Spiegel (Bedingung ① des
--   Musters entfällt) und gilt auch für die Wert-Teile von lohnsaetze, die
--   keine Spiegelzeile haben. Ein Eintrag, der hin und zurück geändert wurde,
--   gilt als unverändert : die Geste wurde auf genau diesem Inhalt gemacht.
--   Neue Objekt-Mitglieder (praesenz : Sitzung, lohnsaetze : Person) dürfen
--   durch : ihr Schlüssel ist eindeutig, ein gleichzeitiges Anlegen derselben
--   id ist über `alt` = null eine Kollision.
--
-- STANDARD. Ohne den Schalter ruft der Client die Tür nicht (heutiger Weg),
-- und die Tür selbst schreibt dann nur bei unbewegter Version (= CAS des
-- Schlüssels). Kein Recht kommt hinzu, role_permissions wird nicht berührt.
--
-- ROLLBACK :
--   drop function if exists public.kv_eintraege_setzen(text, jsonb, bigint);
--   drop function if exists public.kv_eintrag_cas_modus(text);
--   drop function if exists public.kv_eintrag_text(text, text, text, text);
--   drop function if exists public.kv_eintrag_spec(text);
-- =============================================================================

-- ① die Spezifikation je Schlüssel (gleich kv_lese_quellen / kvLeseQuellen.js)
create or replace function public.kv_eintrag_spec(p_key text)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when regexp_replace(p_key, '^demo:', '') = 'state:dossiers'
      then '[{"teil": "", "pfad": [], "form": "liste", "struktur": ["nr", "faktId", "woche", "vorgaenger"], "gruppe": "faktId"}]'::jsonb
    when regexp_replace(p_key, '^demo:', '') like 'plan:praesenz:_%'
      then '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb
    when regexp_replace(p_key, '^demo:', '') = 'state:lohnsaetze'
      then '[{"teil": "loehne", "pfad": ["loehne"], "form": "objekt"}, {"teil": "funktionsZusaetze", "pfad": ["funktionsZusaetze"], "form": "wert"}, {"teil": "zuschlaege", "pfad": ["zuschlaege"], "form": "wert"}, {"teil": "vma", "pfad": ["vma"], "form": "wert"}]'::jsonb
  end
$$;
revoke all on function public.kv_eintrag_spec(text) from public, anon;
grant execute on function public.kv_eintrag_spec(text) to authenticated, service_role;

-- ①b der Schalter je Domäne : read_from["<d>:cas"] = "eintrag" (fehlt/unbekannt = CAS des Schlüssels)
create or replace function public.kv_eintrag_cas_modus(p_key text)
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case when (select value ->> ((case
                          when regexp_replace(p_key, '^demo:', '') = 'state:dossiers' then 'dossiers'
                          when regexp_replace(p_key, '^demo:', '') like 'plan:praesenz:_%' then 'praesenz'
                          when regexp_replace(p_key, '^demo:', '') = 'state:lohnsaetze' then 'lohnsaetze' end) || ':cas')
                      from public.app_config where key = 'read_from') = 'eintrag'
              then 'eintrag' else 'schluessel' end
$$;
revoke all on function public.kv_eintrag_cas_modus(text) from public, anon;
grant execute on function public.kv_eintrag_cas_modus(text) to authenticated, service_role;

-- ② einen Eintrag in einem JSON-TEXT setzen/entfernen, die anderen zeichengenau.
--    p_form 'liste' : Element mit id (das erste) ; 'objekt' : Mitglied p_id.
--    p_neu null = entfernen. Rückgabe : der neue Text.
create or replace function public.kv_eintrag_text(p_text text, p_form text, p_id text, p_neu text)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v_pos bigint;
  v     text;
begin
  if p_form = 'liste' then
    select min(o) into v_pos from json_array_elements(coalesce(p_text, '[]')::json) with ordinality t(e, o)
     where json_typeof(e) = 'object' and e ->> 'id' = p_id;
    select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v
      from (select case when o = v_pos then p_neu else e::text end as t, o
              from json_array_elements(coalesce(p_text, '[]')::json) with ordinality t(e, o)
             where not (o = v_pos and p_neu is null)
            union all
            select p_neu, 9223372036854775807 where v_pos is null and p_neu is not null) x;
    return v;
  elsif p_form = 'objekt' then
    select min(o) into v_pos from json_each(coalesce(p_text, '{}')::json) with ordinality t(k, w, o) where k = p_id;
    select '{' || coalesce(string_agg(x.t, ',' order by x.o), '') || '}' into v
      from (select to_json(k)::text || ':' || case when o = v_pos then p_neu else w::text end as t, o
              from json_each(coalesce(p_text, '{}')::json) with ordinality t(k, w, o)
             where not (o = v_pos and p_neu is null)
            union all
            select to_json(p_id)::text || ':' || p_neu, 9223372036854775807 where v_pos is null and p_neu is not null) x;
    return v;
  end if;
  raise exception 'kv_eintrag_text : Form % unbekannt', p_form using errcode = '22023';
end;
$$;
revoke all on function public.kv_eintrag_text(text, text, text, text) from public, anon;
grant execute on function public.kv_eintrag_text(text, text, text, text) to authenticated, service_role;

-- ③ die Tür
create or replace function public.kv_eintraege_setzen(p_key text, p_aenderungen jsonb, p_version bigint)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_spec  jsonb := public.kv_eintrag_spec(p_key);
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
  v_fremd boolean;
  v_nt    text;
  v_nj    jsonb;
  v_gr    text[];
begin
  if v_spec is null then
    raise exception 'kv_eintraege_setzen : Schlüssel nicht zugelassen (%)', p_key using errcode = '22023';
  end if;
  if p_version is null then
    raise exception 'kv_eintraege_setzen : gelesene Version fehlt' using errcode = '22023';
  end if;
  if p_aenderungen is null or jsonb_typeof(p_aenderungen) <> 'array' or jsonb_array_length(p_aenderungen) = 0
     or jsonb_array_length(p_aenderungen) > 200 then
    raise exception 'kv_eintraege_setzen : 1 bis 200 Änderungen erwartet' using errcode = '22023';
  end if;
  -- die Zeile, wie die RLS sie zeigt, gesperrt bis zum Ende der Transaktion
  select a2.value, a2.version into v_alt, v_db from public.app_state a2 where a2.key = p_key for update;
  if not found then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  v_fremd := v_db is distinct from p_version;
  -- Bedingungen ① ② : bewegte Version nur mit Schalter und nie für demo:
  if v_fremd and (p_key like 'demo:%' or public.kv_eintrag_cas_modus(p_key) <> 'eintrag') then
    return jsonb_build_object('ok', false, 'grund', 'kollision');
  end if;
  v_neu := coalesce(v_alt, case when (v_spec -> 0 ->> 'form') = 'liste' and jsonb_array_length(v_spec -> 0 -> 'pfad') = 0 then '[]' else '{}' end);

  for a in select * from jsonb_array_elements(p_aenderungen) loop
    v_teil := coalesce(a ->> 'teil', '');
    v_id := coalesce(a ->> 'id', '');
    select x into s from jsonb_array_elements(v_spec) x where x ->> 'teil' = v_teil;
    if s is null then
      raise exception 'kv_eintraege_setzen : Teil % unbekannt', v_teil using errcode = '22023';
    end if;
    if (s ->> 'form') <> 'wert' and v_id = '' then
      raise exception 'kv_eintraege_setzen : Eintrag ohne id' using errcode = '22023';
    end if;
    if a ? 'neu' and jsonb_typeof(a -> 'neu') not in ('string', 'null') then
      raise exception 'kv_eintraege_setzen : neu ist JSON-Text oder null' using errcode = '22023';
    end if;
    v_nt := case when jsonb_typeof(a -> 'neu') = 'string' then a ->> 'neu' end;
    v_nj := v_nt::jsonb;   -- prüft zugleich, dass der Text GENAU EIN JSON-Wert ist (22P02 sonst) : kein Einschleusen in den Text
    if (s ->> 'form') = 'liste' and v_nj is not null
       and (jsonb_typeof(v_nj) <> 'object' or coalesce(v_nj ->> 'id', '') <> v_id) then
      raise exception 'kv_eintraege_setzen : id des neuen Eintrags passt nicht' using errcode = '22023';
    end if;
    -- der Teil (Wurzel oder ein Mitglied der Wurzel)
    if jsonb_array_length(s -> 'pfad') = 0 then
      v_sub := v_neu;
    else
      select w::text into v_sub from json_each(v_neu::json) t(k, w) where k = s -> 'pfad' ->> 0 limit 1;
    end if;
    -- der Eintrag, wie er JETZT ist
    if (s ->> 'form') = 'wert' then
      v_ist := v_sub;
    elsif (s ->> 'form') = 'liste' then
      select e::text into v_ist from json_array_elements(coalesce(v_sub, '[]')::json) with ordinality t(e, o)
       where json_typeof(e) = 'object' and e ->> 'id' = v_id order by o limit 1;
    else
      select w::text into v_ist from json_each(coalesce(v_sub, '{}')::json) t(k, w) where k = v_id limit 1;
    end if;
    -- CAS je Eintrag
    if (v_ist is null or v_ist::jsonb = 'null'::jsonb) is distinct from (a -> 'alt' is null or jsonb_typeof(a -> 'alt') = 'null')
       or (v_ist is not null and a -> 'alt' is not null and v_ist::jsonb is distinct from (a -> 'alt')) then
      return jsonb_build_object('ok', false, 'grund', 'kollision', 'teil', v_teil, 'id', v_id);
    end if;
    -- Bedingungen ③ ⑤ bei bewegter Version : kein neuer Listeneintrag, Strukturfelder gleich
    if v_fremd and (s ->> 'form') = 'liste' and v_ist is null then
      return jsonb_build_object('ok', false, 'grund', 'kollision', 'teil', v_teil, 'id', v_id);
    end if;
    if v_fremd and v_ist is not null and jsonb_typeof(v_nj) = 'object' and exists (
         select 1 from jsonb_array_elements_text(coalesce(s -> 'struktur', '[]'::jsonb)) f
          where (v_ist::jsonb -> f) is distinct from (v_nj -> f)) then
      return jsonb_build_object('ok', false, 'grund', 'kollision', 'teil', v_teil, 'id', v_id);
    end if;
    -- Bedingung ④b bei bewegter Version : die Gruppe des Eintrags (alt und neu) hat kein anderes Mitglied
    if v_fremd and s ? 'gruppe' then
      v_gr := array_remove(array[a -> 'alt' ->> (s ->> 'gruppe'), v_nj ->> (s ->> 'gruppe')], null);
      if exists (select 1 from json_array_elements(coalesce(v_sub, '[]')::json) e
                  where json_typeof(e) = 'object' and (e ->> 'id') is distinct from v_id
                    and (e ->> (s ->> 'gruppe')) = any (v_gr))
         or exists (select 1 from jsonb_array_elements(p_aenderungen) x
                     where coalesce(x ->> 'id', '') <> v_id
                       and ((x -> 'alt' ->> (s ->> 'gruppe')) = any (v_gr)
                         or (case when jsonb_typeof(x -> 'neu') = 'string' then (x ->> 'neu')::jsonb end ->> (s ->> 'gruppe')) = any (v_gr))) then
        return jsonb_build_object('ok', false, 'grund', 'kollision', 'teil', v_teil, 'id', v_id);
      end if;
    end if;
    -- setzen
    if (s ->> 'form') = 'wert' then
      v_neu := public.kv_eintrag_text(v_neu, 'objekt', s -> 'pfad' ->> 0, v_nt);
    else
      v_sub := public.kv_eintrag_text(v_sub, s ->> 'form', v_id, v_nt);
      if jsonb_array_length(s -> 'pfad') = 0 then v_neu := v_sub;
      else v_neu := public.kv_eintrag_text(v_neu, 'objekt', s -> 'pfad' ->> 0, v_sub);
      end if;
    end if;
  end loop;

  update public.app_state a3
     set value = v_neu, version = v_db + 1, updated_at = now()
   where a3.key = p_key and a3.version = v_db
  returning a3.version into v_ver;
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  -- cas:'fiche' = auf die aktuelle Version geschrieben, sie trägt fremde Einträge : der Client liest neu
  return case when v_fremd then jsonb_build_object('ok', true, 'version', v_ver, 'cas', 'fiche')
              else jsonb_build_object('ok', true, 'version', v_ver) end;
end;
$$;
revoke all on function public.kv_eintraege_setzen(text, jsonb, bigint) from public, anon;
grant execute on function public.kv_eintraege_setzen(text, jsonb, bigint) to authenticated, service_role;
comment on function public.kv_eintraege_setzen(text, jsonb, bigint) is
  'EXT Domaenen E : Eintraege von state:dossiers / plan:praesenz:* / state:lohnsaetze setzen ; bei bewegter Version nur mit read_from[<d>:cas]=eintrag, CAS je Eintrag (alt), Antwort cas fiche ; RLS des Aufrufers.';
