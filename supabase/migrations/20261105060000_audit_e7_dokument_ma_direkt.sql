-- =============================================================================
-- AUDIT 05.11.2026 · LOT E7 — dokument_ma_setzen : DIE MA-GESTE GEHT DURCH DIE
-- DIREKTE TÜR (LOT B), OHNE DEN TEXT VON state:dokumente NEU ZU SCHREIBEN.
-- Option A der Analyse docs/BUSINESS-AUDIT-20261104-E6/dokument-ma-setzen-analyse.md.
-- Hinter dem Schalter read_from["dokumente:ma_direkt"] = "an" (Standard AUS :
-- jeder Weg wie heute, Wort für Wort — die Marke wird nie gesetzt).
-- =============================================================================
-- BEFUND (E4, Bank audit-e4/e4-dokument-setzen-messung-pglite ; E6-Analyse §1) :
--  die eingeschränkte MA-Sitzung schreibt eine Fiche über dokument_ma_setzen →
--  dokument_setzen ; dokumente_direkt_bereit verlangt « kein MA-Konto » und
--  app_state_lesbar → immer falsch für sie → der Weg vor LOT B : der ganze Text
--  (≈ 3 Mo) wird gelesen, neu genäht, geschrieben (TOAST, ≈ 2 Mo WAL), trg_15
--  projiziert ihn ganz, trg_99 vergleicht zwei Texte von 3 Mo, wenn er veraltet ist.
--
-- WAS (nur mit dem Schalter, nur state:dokumente, nur über dokument_ma_setzen) :
--  ① dokumente_ma_direkt_an() : read_from["dokumente:ma_direkt"] = "an".
--  ② dokument_ma_setzen : NACH ihrer Prüfung (eingeschränkte MA-Sitzung, Fiche
--    vorhanden, ihre Wurzel unter dokumente_ma_wurzeln) und nur mit dem Schalter
--    setzt sie die Marke josan.dokument_ma_tuer = Transaktion|Schlüssel|id,
--    ruft dokument_setzen (unverändert), löscht die Marke.
--  ③ dokumente_direkt_bereit : « liest den Schlüssel ganz und ist kein MA-Konto »
--    ODER die Marke dieser Transaktion für diesen Schlüssel (die Tür hat das
--    Recht schon geurteilt — genau ihre Aufgabe). Die übrigen Bedingungen
--    (Schalter Nachzug, Stände auf der Version) bleiben.
--  ④ (dokumente_zeilen_alt bleibt : keine Ausnahme unter der Marke — eine Lesetür
--    für authenticated darf nicht an einer Sitzungs-Einstellung hängen.)
--  ⑤ dokumente_fiches_direkt : unter der Marke (EINE Fiche, die id der Marke)
--    liest sie die alten Fiches aus den Zeilen (Rechte des Aufrufers : der Definer
--    von dokument_ma_setzen ; direkt gerufen sieht die Sitzung die KV-Zeile nicht →
--    kollision) und die Probe trägt die GANZE KETTE der Fiche (alle Fiches derselben Wurzel,
--    Reihenfolge des Kopf-Stands, unverändert + die geschriebene) : die Wachen
--    (trg_15 MA-Wache, Notbremse, Listen-Wache … — die BEFORE-Auslöser von
--    app_state, angeglichen) urteilen mit dem Kontext der Kette. Ändert eine
--    Wache eine andere Fiche der Kette oder die Liste : PT409 (« die Wache hat
--    die Liste der Fiches verändert »), nichts geschrieben. Danach wie für die
--    Dispo : version + 1 OHNE Text (alle Wachen der Zeile, trg_15 inklusive),
--    dokumente_fiches_folgen für die eine Fiche. Ohne Marke : Körper Wort für Wort.
--
-- NICHT GEÄNDERT : die Wachen (Funktionen, Auslöser), die RLS, die Rechte und
--  Rollen (keine GRANT-Änderung : dieselben Türen, dieselben Empfänger), der
--  CAS (ext28 : die MA-Sitzung liest den Schlüssel nicht → Kollision wie heute),
--  dokument_setzen, dokumente_fiches_folgen, die Folger, demo:state:dokumente
--  (die Marke gilt nur für state:dokumente). Keine Daten.
-- ANTWORT DER TÜR : { ok, version } wie heute ; mit dem Schalter zusätzlich
--  weg = 'zeile' und gespeichert (wie die Dispo) — der Client liest nur ok/version/grund.
-- BANK : src/__tests__/audit-e7/e7-dokument-ma-direkt-pglite.test.js (Rechte,
--  Parität zum Byte AUS/AN, AUS = heute, Messung).
-- REJOUABLE : create or replace.
-- ROLLBACK : sofort, ohne DDL :
--   update public.app_config set value = value - 'dokumente:ma_direkt' where key = 'read_from';
--  danach (falls gewünscht) die Körper aus 20261103171100 (dokumente_direkt_bereit,
--  dokumente_fiches_direkt, dokument_ma_setzen) neu spielen und
--  drop function if exists public.dokumente_ma_direkt_an();
-- =============================================================================

set check_function_bodies = off;

-- ① ---------------------------------------------------------------------------
create or replace function public.dokumente_ma_direkt_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'dokumente:ma_direkt' from public.app_config c where c.key = 'read_from'), '') = 'an'
$$;
revoke all on function public.dokumente_ma_direkt_an() from public, anon, authenticated;

-- ③ ---------------------------------------------------------------------------
-- Körper aus 20261103171100 ; Zusatz « E7 » : die Marke der MA-Tür.
create or replace function public.dokumente_direkt_bereit(p_key text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select p_key = 'state:dokumente' and public.dokumente_nachzug_an()
     and ((coalesce(public.app_state_lesbar(p_key), false)
           -- das Mitarbeiter-Konto schreibt (vorerst) den Weg von heute : seine Wache (trg_15) urteilt auf der Zeile
           and not public.app_state_ma_sitzung())
          -- E7 : … ausser durch dokument_ma_setzen (Marke dieser Transaktion, nach ihrer Prüfung) ; trg_15 urteilt auf der Probe
          or split_part(coalesce(current_setting('josan.dokument_ma_tuer', true), ''), '|', 1) = txid_current()::text
             and split_part(coalesce(current_setting('josan.dokument_ma_tuer', true), ''), '|', 2) = p_key)
     and exists (
       select 1
         from public.app_state a
         join public.dokumente_kopf_stand s on s.key = a.key and s.gueltig and s.je_fiche and s.eindeutig is true
              and s.version = a.version and s.am is not distinct from a.updated_at and s.laenge = octet_length(a.value)
         join public.dokumente_zeilen_stand z on z.key = a.key and z.version = a.version
              and z.am is not distinct from a.updated_at and z.laenge = octet_length(a.value)
         join public.kv_zeilen_form f on f.schluessel = a.key and f.kv_version = a.version
              and jsonb_typeof(f.form) = 'object' and coalesce(f.form ->> 'h', '') like '2:%'
              and (select count(*) from jsonb_object_keys(f.form)) = 4
              and f.form ? 'o' and f.form ? 'n' and f.form ? 'l'
        where a.key = p_key and a.value is not null)
$$;
revoke all on function public.dokumente_direkt_bereit(text) from public, anon;
grant execute on function public.dokumente_direkt_bereit(text) to authenticated, service_role;

-- ⑤ ---------------------------------------------------------------------------
-- Körper aus 20261103171100 ; Zusätze « E7 » : unter der Marke die Kette in der Probe.
create or replace function public.dokumente_fiches_direkt(p_key text, p_ids text[], p_texte text[], p_basis bigint)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_cur  bigint;
  v_am   timestamptz;
  v_alt  text[];
  v_pid  bigint;
  v_ges  text;
  v_tx   text[];
  v_gids text[];
  v_ver  bigint;
  v_now  timestamptz;
  v_n    int := coalesce(cardinality(p_ids), 0);
  v_ma   boolean := false;   -- E7 : die MA-Tür (Marke)
  v_kids text[];             -- E7 : die Kette der Fiche (Reihenfolge des Kopf-Stands)
  v_kalt text[];             -- E7 : ihre alten Fiches (Zeilen)
  v_kneu text[];             -- E7 : dieselben, die geschriebene ersetzt
  v_kpos int;                -- E7 : die Stelle der geschriebenen Fiche in der Kette
begin
  if p_key is distinct from 'state:dokumente' or v_n = 0 or v_n is distinct from coalesce(cardinality(p_texte), 0) then
    raise exception 'dokumente_fiches_direkt : Aufruf ungültig' using errcode = '22023';
  end if;
  select a.version, a.updated_at into v_cur, v_am from public.app_state a where a.key = p_key for update;
  if not found or v_cur is distinct from p_basis then
    return jsonb_build_object('ok', false, 'grund', 'kollision');
  end if;
  -- E7 : die MA-Tür (Marke = Transaktion|Schlüssel|id) schreibt EINE vorhandene Fiche ; die Probe trägt ihre Kette.
  -- Die alten Fiches liest sie aus den Zeilen mit den Rechten ihres Aufrufers (dokument_ma_setzen, Definer) :
  -- eine Sitzung, die die Tür direkt ruft, sieht die KV-Zeile nicht (RLS) und ist oben schon « kollision ».
  v_ma := coalesce(current_setting('josan.dokument_ma_tuer', true), '') = txid_current()::text || '|' || p_key || '|' || coalesce(p_ids[1], '');
  if not v_ma then
    v_alt := public.dokumente_zeilen_alt(p_key, p_ids);
    if v_alt is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  else
    if v_n <> 1 then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
    select array_agg(k.id order by k.pos) into v_kids
      from public.dokumente_kopf_zeile k
     where k.key = p_key
       and k.wurzel = (select k2.wurzel from public.dokumente_kopf_zeile k2 where k2.key = p_key and k2.id = p_ids[1]);
    v_kpos := array_position(v_kids, p_ids[1]);
    if v_kpos is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
    v_kalt := array(select (select z.daten::text from public.kv_zeilen z
                              where z.schluessel = p_key and z.teil = '' and z.eintrag_id = i.id and z.daten is not null)
                      from unnest(v_kids) with ordinality i(id, n) order by i.n);
    if array_position(v_kalt, null) is not null then
      return jsonb_build_object('ok', false, 'grund', 'kollision');
    end if;
    v_alt := array[v_kalt[v_kpos]];
    v_kneu := v_kalt;
    v_kneu[v_kpos] := p_texte[1];
  end if;

  -- ① die Wachen, auf der Probe
  if v_n = 1 then
    perform set_config('josan.dokument_teil', p_ids[1], true);
    perform set_config('josan.dokument_teil_daten', p_texte[1], true);
    -- E7 : die Empreinte der Liste, die DIESE Probe schreibt (ohne Marke : die eine Fiche, wie bisher)
    perform set_config('josan.dokument_teil_md5', md5('[' || case when v_ma then array_to_string(v_kneu, ',') else p_texte[1] end || ']'), true);
    perform set_config('josan.dokument_teil_alt', coalesce(v_alt[1], ''), true);
    perform set_config('josan.dokument_teil_hat_alt', case when v_alt[1] is null then 'f' else 't' end, true);
  end if;
  insert into public.dokumente_wache_probe (key, value, version, updated_at)
  values (p_key, '[' || coalesce(array_to_string(case when v_ma then v_kalt else v_alt end, ','), '') || ']', v_cur, v_am)
  returning pid into v_pid;
  update public.dokumente_wache_probe p
     set value = '[' || array_to_string(case when v_ma then v_kneu else p_texte end, ',') || ']', version = v_cur + 1, updated_at = now()
   where p.pid = v_pid
  returning p.value into v_ges;
  delete from public.dokumente_wache_probe p where p.pid = v_pid;
  perform set_config('josan.dokument_teil', '', true);
  perform set_config('josan.dokument_teil_daten', '', true);
  perform set_config('josan.dokument_teil_md5', '', true);
  perform set_config('josan.dokument_teil_alt', '', true);
  perform set_config('josan.dokument_teil_hat_alt', '', true);
  perform set_config('josan.dokument_teil_beweis', '', true);
  perform set_config('josan.dokument_ma_teil', '', true);
  if v_ges is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  if v_ma then
    -- E7 : die Kette kommt so zurück, wie sie war (ids, Reihenfolge, die übrigen Fiches unverändert) ; die eine Fiche, wie die Wachen sie geben
    select array_agg(t.e::text order by t.o), array_agg(t.e ->> 'id' order by t.o) into v_tx, v_gids
      from json_array_elements(v_ges::json) with ordinality t(e, o);
    if v_gids is distinct from v_kids
       or exists (select 1 from unnest(v_tx, v_kalt) with ordinality u(g, a, o)
                   where u.o <> v_kpos and u.g::jsonb is distinct from u.a::jsonb) then
      raise exception 'dokumente_fiches_direkt : die Wache hat die Liste der Fiches verändert' using errcode = 'PT409';
    end if;
    v_tx := array[v_tx[v_kpos]];
    v_gids := array[v_gids[v_kpos]];
  else
    select array_agg(t.e::text order by t.o), array_agg(t.e ->> 'id' order by t.o) into v_tx, v_gids
      from json_array_elements(v_ges::json) with ordinality t(e, o);
  end if;
  if v_gids is distinct from p_ids then
    raise exception 'dokumente_fiches_direkt : die Wache hat die Liste der Fiches verändert' using errcode = 'PT409';
  end if;

  -- ② die Version der KV-Zeile (ihr Text bleibt)
  perform set_config('josan.dokumente_direkt', txid_current()::text || '|' || p_key || '|' || (v_cur + 1)::text, true);
  update public.app_state a
     set version = v_cur + 1, updated_at = now()
   where a.key = p_key and a.version = v_cur
  returning a.version, a.updated_at into v_ver, v_now;
  if v_ver is null then
    perform set_config('josan.dokumente_direkt', '', true);
    return jsonb_build_object('ok', false, 'grund', 'kollision');
  end if;

  -- ③ die Folger je Fiche
  perform public.dokumente_fiches_folgen(p_key, p_ids, v_tx, v_alt, v_ver, v_now);
  perform set_config('josan.dokumente_direkt', '', true);
  return jsonb_build_object('ok', true, 'version', v_ver, 'weg', 'zeile',
    'gespeichert', (select jsonb_agg(jsonb_build_object('id', g.id, 'text', g.t) order by g.n)
                      from unnest(p_ids, v_tx) with ordinality g(id, t, n)));
end;
$$;
revoke all on function public.dokumente_fiches_direkt(text, text[], text[], bigint) from public, anon;
grant execute on function public.dokumente_fiches_direkt(text, text[], text[], bigint) to authenticated, service_role;

-- ② ---------------------------------------------------------------------------
-- Körper aus 20261103171100 ; Zusatz « E7 » : die Marke, nach der Prüfung, mit dem Schalter.
create or replace function public.dokument_ma_setzen(p_key text, p_dok text, p_version bigint)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_id    text;
  v_liste jsonb;
  v_w     text;
  v_res   jsonb;   -- E7
begin
  if p_key is distinct from 'state:dokumente' then
    raise exception 'dokument_ma_setzen : clé non admise (%)', p_key using errcode = '22023';
  end if;
  if not public.dokumente_ma_eingeschraenkt() then
    raise exception 'dokument_ma_setzen : nur fuer die eingeschraenkte MA-Sitzung' using errcode = '42501';
  end if;
  begin v_id := (p_dok::jsonb) ->> 'id'; exception when others then v_id := null; end;
  if coalesce(v_id, '') = '' then
    raise exception 'dokument_ma_setzen : document sans id' using errcode = '22023';
  end if;
  -- LOT B : im Nachzug-Betrieb die Köpfe der Zeilen (der Text der KV-Zeile kann hinter ihnen liegen)
  if public.dokumente_nachzug_an() and exists (select 1 from public.dokumente_kopf_stand s where s.key = p_key and s.je_fiche and s.gueltig) then
    select coalesce(jsonb_agg(k.kopf order by k.pos), '[]'::jsonb) into v_liste from public.dokumente_kopf_zeile k where k.key = p_key;
  else
    select a.value::jsonb into v_liste from public.app_state a where a.key = p_key and a.value is not null;
  end if;
  select coalesce(nullif(d.x ->> 'wurzel', ''), d.x ->> 'id') into v_w
    from jsonb_array_elements(case when jsonb_typeof(v_liste) = 'array' then v_liste else '[]'::jsonb end) d(x)
   where jsonb_typeof(d.x) = 'object' and d.x ->> 'id' = v_id limit 1;
  if v_w is null or not (v_w = any (public.dokumente_ma_wurzeln(v_liste, false))) then
    return jsonb_build_object('ok', false, 'grund', 'nicht_zugewiesen');
  end if;
  -- E7 : mit dem Schalter die direkte Tür (Marke dieser Transaktion für DIESE Fiche) ; ohne : der Weg von heute
  if not public.dokumente_ma_direkt_an() then
    return public.dokument_setzen(p_key, p_dok, p_version);
  end if;
  perform set_config('josan.dokument_ma_tuer', txid_current()::text || '|' || p_key || '|' || v_id, true);
  v_res := public.dokument_setzen(p_key, p_dok, p_version);
  perform set_config('josan.dokument_ma_tuer', '', true);
  return v_res;
end;
$$;
revoke all on function public.dokument_ma_setzen(text, text, bigint) from public, anon;
grant execute on function public.dokument_ma_setzen(text, text, bigint) to authenticated, service_role;
