-- =============================================================================
-- 20261031171300 · K1-UMZUG-U2 · state:dokumente — DIE TÜR NÄHT ALLE FICHES IN
-- EINEM UPDATE (Deploy-Review zu 463a148bb, Befunde 1 HIGH und 5 MED ;
-- KERN v2 570335a56 ⑨). Ersetzt dokumente_zeilen_setzen aus 20261031171000
-- (jene Datei bleibt unverändert).
-- =============================================================================
-- BEFUND 1 (HIGH). 171000 rief dokument_setzen JE geänderter Fiche (bis 200) :
-- jeder Lauf las die 1,2-MB-Zeile zweimal, schrieb sie, alle Auslöser liefen —
-- unter FOR UPDATE. Kaskade / Duplikation / Restore mit 40 Fiches : Sekunden
-- Sperre, 8-s-Frist, bei 200 ~240 MB WAL.
-- JETZT :
--  · EINE Lesung der Liste für den CAS aller Fiches (erste Stelle je id) ;
--  · EINE Fiche → dokument_setzen (der schnelle Weg von heute, unverändert :
--    Spiegel-Teil josan.dokument_teil, Wache nur der Fiche) ;
--  · MEHRERE → die Liste EINMAL zeichengenau neu genäht (die übrigen Fiches
--    behalten ihren Text, Geburten am Ende) und EIN UPDATE mit den Rechten des
--    Aufrufers. Die Auslöser urteilen genau wie über eine Schreibung der GANZEN
--    Liste heute (trg_15/16/19, MA-Wache, Unveränderlichkeit unterschrieben/
--    versendet, Spiegel kvs_dokumente über den schmalen Vergleich) — es ist
--    dieselbe Schreibung, nur auf der gesperrten aktuellen Version.
-- BEFUND 5 (MED). Schreibt ein BEFORE-Auslöser (MA-Wache) eine Fiche um, merkte
-- der Client seinen eigenen Text als Basis. JETZT liest die Tür nach dem
-- Schreiben den GESPEICHERTEN Text jeder Fiche (eine Lesung), bucht ihn in
-- kv_zeilen und gibt die umgeschriebenen zurück : `umgeschrieben:[{id, text}]`.
-- KERN v2 ⑨ : die Tür öffnet die Buchung (josan.kv_zeilen_tuer = txid).
--
-- UNVERÄNDERT : Schlüssel gesperrt, CAS je Fiche NUR über `alt` (Kern ⑥),
-- alles oder nichts, Entfernen nicht hier (grund 'aus'), Schalter
-- schreib_zeile.dokumente (AUS = nichts geschrieben), INVOKER, kein Recht neu.
-- ROLLBACK : dokumente_zeilen_setzen aus 20261031171000 wieder einspielen.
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
  'K1-UMZUG-U2 : state:dokumente Fiche je Zeile ; Schluessel gesperrt, CAS je Fiche ueber alt (eine Lesung), eine Fiche ueber dokument_setzen, mehrere in EINEM Update (Ausloeser wie die ganze Liste heute), gespeicherter Text gebucht und umgeschriebene zurueck ; Schalter schreib_zeile.dokumente (20261031171300).';
