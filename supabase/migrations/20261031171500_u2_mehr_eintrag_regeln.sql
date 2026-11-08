-- =============================================================================
-- 20261031171500 · K1-UMZUG-U2 · REGELN ÜBER MEHRERE EINTRÄGE (Write-Skew,
-- Pflicht KERN-V2-REVIEW-DEPLOY, Deploy-Re-Review 69be7352b N1) für dokumente,
-- akten, dossiers. Ersetzt die Türen aus 20261031171300 / 20261031171400
-- (jene Dateien bleiben unverändert) und gibt dossiers eine EIGENE Tür.
-- =============================================================================
-- Der CAS des ganzen Schlüssels schützte bisher Regeln über mehrere Einträge ;
-- je Zeile kollidieren nur gemeinsame Zeilen. Jede Regel wird HIER, unter der
-- Sperre des Schlüssels, auf der aktuellen KV-Kopie geprüft ; verletzt → 
-- {ok:false, grund:'konflikt', id, regel} und NICHTS geschrieben (genau eine gewinnt).
--  dokumente
--   · nachfolger (N1) : höchstens EIN Nachfolger je vorgaenger (versionAnlegen,
--     Korrektur nach Versand : schon_nachfolger prüfte nur der Client) ;
--   · kasten : eine neue Wurzel in einem Kasten, dessen andere Wurzel der Browser
--     nicht gelesen hatte (kasten_basis) — nachfuehren : eine Kette je Kasten ;
--   · gehalten wie bisher (Bänke) : dieselbe id zweimal geboren (Zeile da) ;
--     Unterschrieben/Versendet und MA-Wache über die Auslöser auf app_state ;
--     Vorversion/Archiv : eine ausgelagerte Fiche fehlt in der KV-Kopie → Konflikt.
--  akten
--   · schluessel : ein neu hinzugekommener Schlüssel gehört keiner anderen Akte ;
--   · gehalten wie bisher : nummer eindeutig (Zeile da), Zähler im eigenen
--     Schlüssel state:dokumentationen (CAS des Schlüssels, unverändert).
--  dossiers (eigene Tür dossiers_zeilen_setzen, tuer markiert)
--   · aktives_dossier : je faktId höchstens EIN Dossier mit stand ≠ erledigt
--     (aktivesDossier) — wenn die Schreibung die Zahl über 1 hebt ;
--   · gehalten wie bisher : dieselbe Geburt (id = dossierIdFuer(faktId, nr)).
-- KEIN RECHT ÄNDERT SICH (INVOKER, RLS und Auslöser des Aufrufers), kein Schalter.
-- ROLLBACK : die Türen aus 20261031171300 / 20261031171400 wieder einspielen ;
--   drop function if exists public.dossiers_zeilen_setzen(text, jsonb) ;
--   update public.kv_zeilen_domaenen set tuer = 'generisch' where domaene = 'dossiers'.
-- =============================================================================

create or replace function public.dokumente_zeilen_setzen(p_key text, p_aenderungen jsonb)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_alt    text;
  v_cur    bigint;
  v_ver    bigint;
  v_len    int;
  a        jsonb;
  v_id     text;
  v_nj     jsonb;
  v_ids    text[] := '{}';
  v_texte  text[] := '{}';
  v_alts   jsonb[] := '{}';
  v_konf   text;
  v_j_ids  text[];
  v_j_os   bigint[];
  v_j_es   jsonb[];
  v_kb     jsonb[] := '{}';
  v_a_ids  text[];
  v_a_vg   text[];
  v_a_ka   jsonb[];
  v_regel  text;
  v_neu    text;
  v_res    jsonb;
  v_zeilen jsonb;
  v_um     jsonb;
begin
  if p_key is distinct from 'state:dokumente' then
    raise exception 'dokumente_zeilen_setzen : clé non admise (%)', p_key using errcode = '22023';
  end if;
  if not public.schreib_zeile_an('dokumente') then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'dokumente');
  end if;
  if p_aenderungen is null or jsonb_typeof(p_aenderungen) <> 'array' or jsonb_array_length(p_aenderungen) = 0
     or jsonb_array_length(p_aenderungen) > 200 then
    raise exception 'dokumente_zeilen_setzen : 1 bis 200 Änderungen erwartet' using errcode = '22023';
  end if;
  -- ① die Änderungen prüfen (ohne die Liste zu lesen)
  for a in select * from jsonb_array_elements(p_aenderungen) loop
    v_id := coalesce(a ->> 'id', '');
    if coalesce(a ->> 'teil', '') <> '' or v_id = '' or v_id = any (v_ids) then
      raise exception 'dokumente_zeilen_setzen : teil leer, id gesetzt und einmalig erwartet' using errcode = '22023';
    end if;
    if jsonb_typeof(a -> 'neu') is distinct from 'string' then
      return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'dokumente', 'warum', 'entfernen', 'id', v_id);
    end if;
    v_nj := (a ->> 'neu')::jsonb;
    if jsonb_typeof(v_nj) <> 'object' or coalesce(v_nj ->> 'id', '') <> v_id then
      raise exception 'dokumente_zeilen_setzen : id des neuen Eintrags passt nicht' using errcode = '22023';
    end if;
    v_ids := array_append(v_ids, v_id);
    v_texte := array_append(v_texte, a ->> 'neu');
    v_alts := array_append(v_alts, case when jsonb_typeof(a -> 'alt') = 'object' then a -> 'alt' end);
    v_kb := array_append(v_kb, case when jsonb_typeof(a -> 'kasten_basis') = 'array' then a -> 'kasten_basis' end);
  end loop;

  -- ② die Zeile des Schlüssels, gesperrt, mit den Rechten des Aufrufers
  select s.value, s.version into v_alt, v_cur from public.app_state s where s.key = p_key for update;
  if not found or v_cur is null then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'dokumente', 'warum', 'kein_wert');
  end if;
  v_alt := coalesce(v_alt, '[]');
  if json_typeof(v_alt::json) <> 'array' then
    raise exception 'dokumente_zeilen_setzen : la clé ne porte pas une liste' using errcode = '22023';
  end if;
  v_len := json_array_length(v_alt::json);

  -- ③ CAS je Fiche : EINE Lesung der Liste (erste Stelle je id)
  select coalesce(array_agg(j.id order by j.o), '{}'), coalesce(array_agg(j.o order by j.o), '{}'), coalesce(array_agg(j.e order by j.o), '{}')
    into v_j_ids, v_j_os, v_j_es
    from (select distinct on (t.e ->> 'id') t.e ->> 'id' as id, t.o, t.e::jsonb as e
            from json_array_elements(v_alt::json) with ordinality t(e, o)
           where json_typeof(t.e) = 'object' and (t.e ->> 'id') = any (v_ids)
           order by t.e ->> 'id', t.o) j;
  select c.id into v_konf
    from unnest(v_ids, v_alts) with ordinality c(id, alt, n)
    left join unnest(v_j_ids, v_j_es) j(id, e) on j.id = c.id
   where (j.id is null) is distinct from (c.alt is null)
      or (j.id is not null and j.e is distinct from c.alt)
   order by c.n limit 1;
  if v_konf is not null then
    return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '', 'id', v_konf);
  end if;

  -- ③b REGELN ÜBER MEHRERE FICHES (Write-Skew), unter der Sperre — nur wenn eine Fiche GEBOREN wird.
  --     Die übrigen Fiches EINMAL gelesen : id, Vorgänger, Kasten (Struktur ohne id/wurzel/vorgaenger/version).
  if exists (select 1 from unnest(v_ids) i(id) where not (i.id = any (v_j_ids))) then
    select coalesce(array_agg(t.e ->> 'id'), '{}'), coalesce(array_agg(nullif(btrim(t.e ->> 'vorgaenger'), '')), '{}'),
           coalesce(array_agg(case when nullif(btrim(t.e ->> 'vorgaenger'), '') is null
                                   then public.ext28_dokument_struktur(t.e::jsonb) - 'id' - 'wurzel' - 'vorgaenger' - 'version' end), '{}')
      into v_a_ids, v_a_vg, v_a_ka
      from json_array_elements(v_alt::json) t(e)
     where json_typeof(t.e) = 'object' and not ((t.e ->> 'id') = any (v_ids));
    -- N1 (Deploy-Re-Review 69be7352b) : höchstens EIN Nachfolger je Vorgänger (versionAnlegen,
    --     Korrektur nach Versand) — eine zweite Geburt mit demselben vorgaenger ist ein Konflikt.
    select c.id, 'nachfolger' into v_konf, v_regel
      from unnest(v_ids, v_texte) with ordinality c(id, neu, n)
     where not (c.id = any (v_j_ids))
       and nullif(btrim(c.neu::jsonb ->> 'vorgaenger'), '') is not null
       and (btrim(c.neu::jsonb ->> 'vorgaenger') = any (v_a_vg)
            or exists (select 1 from unnest(v_ids, v_texte) with ordinality c2(id, neu, n)
                        where c2.n < c.n and not (c2.id = any (v_j_ids))
                          and btrim(c2.neu::jsonb ->> 'vorgaenger') = btrim(c.neu::jsonb ->> 'vorgaenger')))
     order by c.n limit 1;
    -- Kasten (nachfuehren : eine Kette je Kasten) : eine neue Wurzel, deren Kasten schon eine
    --     ANDERE Wurzel trägt, die der Browser NICHT gelesen hatte (kasten_basis = die ids gleicher
    --     Vorlage in seiner Basis) → Konflikt. Ohne kasten_basis : keine Prüfung (alter Client).
    if v_konf is null then
      select c.id, 'kasten' into v_konf, v_regel
        from unnest(v_ids, v_texte, v_kb) with ordinality c(id, neu, kb, n)
       where not (c.id = any (v_j_ids)) and c.kb is not null
         and nullif(btrim(c.neu::jsonb ->> 'vorgaenger'), '') is null
         and exists (select 1 from unnest(v_a_ids, v_a_ka) x(id, ka)
                      where x.ka is not null
                        and not (x.id in (select jsonb_array_elements_text(c.kb)))
                        and x.ka = public.ext28_dokument_struktur(c.neu::jsonb) - 'id' - 'wurzel' - 'vorgaenger' - 'version')
       order by c.n limit 1;
    end if;
    if v_konf is not null then
      return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '', 'id', v_konf, 'regel', v_regel);
    end if;
  end if;

  -- ④ schreiben : eine Fiche über die Tür von heute, mehrere in EINEM Update
  if array_length(v_ids, 1) = 1 then
    v_res := public.dokument_setzen(p_key, v_texte[1], v_cur);
    if not coalesce((v_res ->> 'ok')::boolean, false) then
      return jsonb_build_object('ok', false, 'grund', 'kollision', 'domaene', 'dokumente');
    end if;
    v_ver := (v_res ->> 'version')::bigint;
  else
    select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v_neu
      from (select coalesce(c.neu, t.e::text) as t, t.o
              from json_array_elements(v_alt::json) with ordinality t(e, o)
              left join (select j.o, c2.neu from unnest(v_j_ids, v_j_os) j(id, o)
                           join unnest(v_ids, v_texte) c2(id, neu) on c2.id = j.id) c on c.o = t.o
            union all
            select c3.neu, v_len + c3.n
              from unnest(v_ids, v_texte) with ordinality c3(id, neu, n)
             where not (c3.id = any (v_j_ids))) x;
    update public.app_state s
       set value = v_neu, version = v_cur + 1, updated_at = now()
     where s.key = p_key and s.version = v_cur
    returning s.version into v_ver;
    if v_ver is null then
      return jsonb_build_object('ok', false, 'grund', 'kollision', 'domaene', 'dokumente');
    end if;
  end if;

  -- ⑤ der GESPEICHERTE Text jeder Fiche (eine Lesung) : Buchung und Rückmeldung der umgeschriebenen
  select coalesce(jsonb_agg(jsonb_build_object('teil', '', 'id', g.id, 'daten', g.e) order by g.n), '[]'::jsonb),
         coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'text', g.txt) order by g.n)
                    filter (where g.e is distinct from g.gesendet), '[]'::jsonb)
    into v_zeilen, v_um
    from (select c.id, c.n, c.neu::jsonb as gesendet, s.e, s.txt
            from unnest(v_ids, v_texte) with ordinality c(id, neu, n)
            left join (select distinct on (t.e ->> 'id') t.e ->> 'id' as id, t.e::jsonb as e, t.e::text as txt
                         from public.app_state a2, json_array_elements(a2.value::json) with ordinality t(e, o)
                        where a2.key = p_key and json_typeof(t.e) = 'object' and (t.e ->> 'id') = any (v_ids)
                        order by t.e ->> 'id', t.o) s on s.id = c.id) g;
  perform set_config('josan.kv_zeilen_tuer', txid_current()::text, true);   -- KERN v2 ⑨ : nur diese Tür bucht
  return jsonb_build_object('ok', true, 'version', v_ver, 'domaene', 'dokumente',
    'zeilen', public.kv_zeilen_buchen(p_key, 'dokumente', v_zeilen, v_ver), 'umgeschrieben', v_um);
end;
$$;
revoke all on function public.dokumente_zeilen_setzen(text, jsonb) from public, anon;
grant execute on function public.dokumente_zeilen_setzen(text, jsonb) to authenticated, service_role;
comment on function public.dokumente_zeilen_setzen(text, jsonb) is
  'K1-UMZUG-U2 : state:dokumente Fiche je Zeile ; Schluessel gesperrt, CAS je Fiche ueber alt (eine Lesung), eine Fiche ueber dokument_setzen, mehrere in EINEM Update (Ausloeser wie die ganze Liste heute), gespeicherter Text gebucht und umgeschriebene zurueck ; Regeln nachfolger/kasten unter der Sperre ; Schalter schreib_zeile.dokumente (20261031171500).';

create or replace function public.akten_zeilen_setzen(p_key text, p_aenderungen jsonb)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_alt    text;
  v_db     bigint;
  v_sub    text;
  v_ver    bigint;
  a        jsonb;
  v_id     text;
  v_nt     text;
  v_nj     jsonb;
  v_ist    text;
  v_pos    bigint;
  v_ids    text[] := '{}';
  v_texte  text[] := '{}';
  v_zeilen jsonb;
  v_um     jsonb;
  v_idf    text;
  v_batch  text[];
begin
  if p_key is distinct from 'state:akten' then
    raise exception 'akten_zeilen_setzen : Schlüssel nicht zugelassen (%)', p_key using errcode = '22023';
  end if;
  if not public.schreib_zeile_an('akten') then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'akten');
  end if;
  if p_aenderungen is null or jsonb_typeof(p_aenderungen) <> 'array' or jsonb_array_length(p_aenderungen) = 0
     or jsonb_array_length(p_aenderungen) > 200 then
    raise exception 'akten_zeilen_setzen : 1 bis 200 Änderungen erwartet' using errcode = '22023';
  end if;
  -- Befund 6 : das id-Feld aus der Anmeldung (spec->0->>'id'), sonst nummer
  v_idf := coalesce(nullif((public.kv_zeilen_domaene(p_key)).spec -> 0 ->> 'id', ''), 'nummer');
  v_batch := array(select coalesce(x ->> 'id', '') from jsonb_array_elements(p_aenderungen) x);
  select s.value, s.version into v_alt, v_db from public.app_state s where s.key = p_key for update;
  if not found or v_db is null then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'akten', 'warum', 'kein_wert');
  end if;
  v_alt := coalesce(v_alt, '{}');
  if json_typeof(v_alt::json) <> 'object' then
    raise exception 'akten_zeilen_setzen : der Wert ist kein Objekt' using errcode = '22023';
  end if;
  select w::text into v_sub from json_each(v_alt::json) t(k, w) where k = 'eintraege' limit 1;
  v_sub := coalesce(v_sub, '[]');
  if json_typeof(v_sub::json) <> 'array' then
    raise exception 'akten_zeilen_setzen : eintraege ist keine Liste' using errcode = '22023';
  end if;

  for a in select * from jsonb_array_elements(p_aenderungen) loop
    v_id := coalesce(a ->> 'id', '');
    if coalesce(a ->> 'teil', '') <> '' or v_id = '' or v_id = any (v_ids) then
      raise exception 'akten_zeilen_setzen : teil leer, nummer gesetzt und einmalig erwartet' using errcode = '22023';
    end if;
    if jsonb_typeof(a -> 'neu') is distinct from 'string' then
      return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'akten', 'warum', 'entfernen', 'id', v_id);
    end if;
    v_nt := a ->> 'neu';
    v_nj := v_nt::jsonb;
    if jsonb_typeof(v_nj) <> 'object' or coalesce(v_nj ->> v_idf, '') <> v_id then
      raise exception 'akten_zeilen_setzen : nummer des neuen Eintrags passt nicht' using errcode = '22023';
    end if;
    v_ist := null; v_pos := null;
    select e::text, o into v_ist, v_pos from json_array_elements(v_sub::json) with ordinality t(e, o)
     where json_typeof(e) = 'object' and e ->> v_idf = v_id order by o limit 1;
    if (v_ist is null) is distinct from (a -> 'alt' is null or jsonb_typeof(a -> 'alt') = 'null')
       or (v_ist is not null and v_ist::jsonb is distinct from (a -> 'alt')) then
      return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '', 'id', v_id);
    end if;
    -- REGEL (Write-Skew) : ein NEU hinzugekommener Schlüssel (n:/a:/p:) gehört keiner ANDEREN Akte —
    --     eine Gruppe, eine Akte (akteKonsolidieren : « mehrdeutig » statt zwei Akten).
    if exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(v_nj -> 'schluessel') = 'array' then v_nj -> 'schluessel' else '[]'::jsonb end) k(s)
                where not (k.s in (select jsonb_array_elements_text(case when jsonb_typeof(a -> 'alt' -> 'schluessel') = 'array' then a -> 'alt' -> 'schluessel' else '[]'::jsonb end)))
                  and exists (select 1 from json_array_elements(v_sub::json) t(e)
                               where json_typeof(t.e) = 'object' and not (coalesce(t.e ->> v_idf, '') = any (v_batch))
                                 and jsonb_typeof(t.e::jsonb -> 'schluessel') = 'array' and (t.e::jsonb -> 'schluessel') ? k.s)) then
      return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '', 'id', v_id, 'regel', 'schluessel');
    end if;
    -- die Liste zeichengenau neu nähen : die Stelle ersetzen, sonst anhängen
    select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v_sub
      from (select case when o = v_pos then v_nt else e::text end as t, o
              from json_array_elements(v_sub::json) with ordinality t(e, o)
            union all
            select v_nt, 9223372036854775807 where v_pos is null) x;
    v_ids := array_append(v_ids, v_id);
    v_texte := array_append(v_texte, v_nt);
  end loop;

  update public.app_state s
     set value = public.kv_eintrag_text(v_alt, 'objekt', 'eintraege', v_sub), version = v_db + 1, updated_at = now()
   where s.key = p_key and s.version = v_db
  returning s.version into v_ver;
  if v_ver is null then
    raise exception 'akten_zeilen_setzen : KV-Kopie nicht geschrieben' using errcode = '42501';
  end if;
  -- Befund 5 : der GESPEICHERTE Text jedes Eintrags (eine Lesung) — gebucht, die umgeschriebenen zurück
  select coalesce(jsonb_agg(jsonb_build_object('teil', '', 'id', g.id, 'daten', g.e) order by g.n), '[]'::jsonb),
         coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'text', g.txt) order by g.n)
                    filter (where g.e is distinct from g.gesendet), '[]'::jsonb)
    into v_zeilen, v_um
    from (select c.id, c.n, c.neu::jsonb as gesendet, s.e, s.txt
            from unnest(v_ids, v_texte) with ordinality c(id, neu, n)
            left join (select distinct on (t.e ->> v_idf) t.e ->> v_idf as id, t.e::jsonb as e, t.e::text as txt
                         from public.app_state a2,
                              json_array_elements(coalesce(a2.value::json -> 'eintraege', '[]'::json)) with ordinality t(e, o)
                        where a2.key = p_key and json_typeof(t.e) = 'object' and (t.e ->> v_idf) = any (v_ids)
                        order by t.e ->> v_idf, t.o) s on s.id = c.id) g;
  perform set_config('josan.kv_zeilen_tuer', txid_current()::text, true);   -- KERN v2 ⑨ : nur diese Tür bucht
  return jsonb_build_object('ok', true, 'version', v_ver, 'domaene', 'akten',
    'zeilen', public.kv_zeilen_buchen(p_key, 'akten', v_zeilen, v_ver), 'umgeschrieben', v_um);
end;
$$;
revoke all on function public.akten_zeilen_setzen(text, jsonb) from public, anon;
grant execute on function public.akten_zeilen_setzen(text, jsonb) to authenticated, service_role;
comment on function public.akten_zeilen_setzen(text, jsonb) is
  'K1-UMZUG-U2 : state:akten Akte je Zeile (Kern kv_zeilen, CAS je Zeile ueber das id-Feld der Anmeldung (nummer)), Schluessel gesperrt, Regel schluessel (eine Gruppe, eine Akte), KV-Kopie mit den Rechten des Aufrufers ; Schalter schreib_zeile.akten (20261031171500).';



-- dossiers : die eigene Tür (Liste an der Wurzel, Eintrag über id) mit der Regel aktives_dossier
create or replace function public.dossiers_zeilen_setzen(p_key text, p_aenderungen jsonb)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_alt    text;
  v_db     bigint;
  v_sub    text;
  v_ver    bigint;
  a        jsonb;
  v_id     text;
  v_nt     text;
  v_nj     jsonb;
  v_ist    text;
  v_pos    bigint;
  v_ids    text[] := '{}';
  v_texte  text[] := '{}';
  v_zeilen jsonb;
  v_um     jsonb;
  v_f      text;
begin
  if p_key is distinct from 'state:dossiers' then
    raise exception 'dossiers_zeilen_setzen : Schlüssel nicht zugelassen (%)', p_key using errcode = '22023';
  end if;
  if not public.schreib_zeile_an('dossiers') then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'dossiers');
  end if;
  if p_aenderungen is null or jsonb_typeof(p_aenderungen) <> 'array' or jsonb_array_length(p_aenderungen) = 0
     or jsonb_array_length(p_aenderungen) > 200 then
    raise exception 'dossiers_zeilen_setzen : 1 bis 200 Änderungen erwartet' using errcode = '22023';
  end if;
  select s.value, s.version into v_alt, v_db from public.app_state s where s.key = p_key for update;
  if not found or v_db is null then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'dossiers', 'warum', 'kein_wert');
  end if;
  v_alt := coalesce(v_alt, '[]');
  if json_typeof(v_alt::json) <> 'array' then
    raise exception 'dossiers_zeilen_setzen : der Wert ist keine Liste' using errcode = '22023';
  end if;
  v_sub := v_alt;
  for a in select * from jsonb_array_elements(p_aenderungen) loop
    v_id := coalesce(a ->> 'id', '');
    if coalesce(a ->> 'teil', '') <> '' or v_id = '' or v_id = any (v_ids) then
      raise exception 'dossiers_zeilen_setzen : teil leer, id gesetzt und einmalig erwartet' using errcode = '22023';
    end if;
    if jsonb_typeof(a -> 'neu') is distinct from 'string' then
      return jsonb_build_object('ok', false, 'grund', 'aus', 'domaene', 'dossiers', 'warum', 'entfernen', 'id', v_id);
    end if;
    v_nt := a ->> 'neu';
    v_nj := v_nt::jsonb;
    if jsonb_typeof(v_nj) <> 'object' or coalesce(v_nj ->> 'id', '') <> v_id then
      raise exception 'dossiers_zeilen_setzen : id des neuen Eintrags passt nicht' using errcode = '22023';
    end if;
    v_ist := null; v_pos := null;
    select e::text, o into v_ist, v_pos from json_array_elements(v_sub::json) with ordinality t(e, o)
     where json_typeof(e) = 'object' and e ->> 'id' = v_id order by o limit 1;
    if (v_ist is null) is distinct from (a -> 'alt' is null or jsonb_typeof(a -> 'alt') = 'null')
       or (v_ist is not null and v_ist::jsonb is distinct from (a -> 'alt')) then
      return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '', 'id', v_id);
    end if;
    select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v_sub
      from (select case when o = v_pos then v_nt else e::text end as t, o
              from json_array_elements(v_sub::json) with ordinality t(e, o)
            union all
            select v_nt, 9223372036854775807 where v_pos is null) x;
    v_ids := array_append(v_ids, v_id);
    v_texte := array_append(v_texte, v_nt);
  end loop;

  -- REGEL aktives_dossier (Write-Skew) : je faktId höchstens EIN Dossier, das nicht erledigt ist —
  -- verletzt, wenn DIESE Schreibung die Zahl über 1 hebt (Altbestand mit mehr als 1 bleibt schreibbar).
  select x.f into v_f
    from (select distinct (t::jsonb ->> 'faktId') as f from unnest(v_texte) t) x
   where x.f is not null
     and (select count(*) from json_array_elements(v_sub::json) e
           where e ->> 'faktId' = x.f and coalesce(e ->> 'stand', '') <> 'erledigt') > 1
     and (select count(*) from json_array_elements(v_sub::json) e
           where e ->> 'faktId' = x.f and coalesce(e ->> 'stand', '') <> 'erledigt')
         > (select count(*) from json_array_elements(v_alt::json) e
             where e ->> 'faktId' = x.f and coalesce(e ->> 'stand', '') <> 'erledigt')
   limit 1;
  if v_f is not null then
    return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '',
      'id', (select i from unnest(v_ids, v_texte) z(i, t) where t::jsonb ->> 'faktId' = v_f limit 1), 'regel', 'aktives_dossier');
  end if;

  update public.app_state s
     set value = v_sub, version = v_db + 1, updated_at = now()
   where s.key = p_key and s.version = v_db
  returning s.version into v_ver;
  if v_ver is null then
    raise exception 'dossiers_zeilen_setzen : KV-Kopie nicht geschrieben' using errcode = '42501';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('teil', '', 'id', g.id, 'daten', g.e) order by g.n), '[]'::jsonb),
         coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'text', g.txt) order by g.n)
                    filter (where g.e is distinct from g.gesendet), '[]'::jsonb)
    into v_zeilen, v_um
    from (select c.id, c.n, c.neu::jsonb as gesendet, s.e, s.txt
            from unnest(v_ids, v_texte) with ordinality c(id, neu, n)
            left join (select distinct on (t.e ->> 'id') t.e ->> 'id' as id, t.e::jsonb as e, t.e::text as txt
                         from public.app_state a2, json_array_elements(a2.value::json) with ordinality t(e, o)
                        where a2.key = p_key and json_typeof(t.e) = 'object' and (t.e ->> 'id') = any (v_ids)
                        order by t.e ->> 'id', t.o) s on s.id = c.id) g;
  perform set_config('josan.kv_zeilen_tuer', txid_current()::text, true);   -- KERN v2 ⑨
  return jsonb_build_object('ok', true, 'version', v_ver, 'domaene', 'dossiers',
    'zeilen', public.kv_zeilen_buchen(p_key, 'dossiers', v_zeilen, v_ver), 'umgeschrieben', v_um);
end;
$$;
revoke all on function public.dossiers_zeilen_setzen(text, jsonb) from public, anon;
grant execute on function public.dossiers_zeilen_setzen(text, jsonb) to authenticated, service_role;
comment on function public.dossiers_zeilen_setzen(text, jsonb) is
  'K1-UMZUG-U2 : state:dossiers Dossier je Zeile (Kern kv_zeilen, CAS je Zeile ueber alt), Schluessel gesperrt, Regel aktives_dossier (je faktId hoechstens eines nicht erledigt), KV-Kopie mit den Rechten des Aufrufers ; Schalter schreib_zeile.dossiers (20261031171500).';

update public.kv_zeilen_domaenen set tuer = 'dossiers_zeilen_setzen' where domaene = 'dossiers';
