-- =============================================================================
-- M2.s-chantier 11.11.2026 — S-CHANTIER-09 (pd-04) : akten_zeilen_setzen und
-- dossiers_zeilen_setzen — DIE WIEDERHOLUNG EINER GESTE IST ERLEDIGT, KEIN KONFLIKT.
-- =============================================================================
-- BEFUND (Bank src/__tests__/m2-s-chantier/pd-projekte-rechte-pglite.test.js, pd-04) :
--  Schalter schreib_zeile.akten EIN : dieselbe Änderung zweimal geschickt (die Antwort
--  der ersten ging verloren) → beim zweiten Mal « konflikt », weil der Eintrag schon
--  der NEUE ist und nicht mehr der alte. Ebenso eine Anlage. Gemessen :
--  ["ok v2","konflikt","ok v3","konflikt",3]. kv_zeilen_setzen kennt dafür « schon »
--  (alles steht schon so da : ok, nichts geschrieben, Version bleibt).
--
-- WAS : create or replace beider Funktionen, Körper = die heute gültige Fassung
--  (20261031171600_u2_endliste_unterschrieben.sql) WORT FÜR WORT, mit ZWEI Einschüben :
--   ① in der Schleife, vor der Konfliktprüfung : ist der Eintrag schon genau `neu`
--     (jsonb-gleich), wird er übersprungen ;
--   ② nach der Schleife : wurde nichts übrig gelassen, Antwort
--     { ok: true, version: <unverändert>, zeilen: [], schon: true } — nichts geschrieben.
--  Jede andere Änderung des Stapels wird wie bisher geprüft und geschrieben.
--
-- RECHTE : NICHTS geändert (SECURITY INVOKER, search_path, Grants bleiben ; die RLS
--  auf app_state urteilt weiter, denn bei « schon » wird nichts geschrieben). Kein
--  Profil darf mehr als vorher : eine Wiederholung schreibt nichts. Kein Schalter nötig.
-- SPERRE : keine (create or replace). Keine Daten. REJOUABLE : ja.
-- ROLLBACK : beide Fassungen aus 20261031171600_u2_endliste_unterschrieben.sql neu einspielen.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.akten_zeilen_setzen(p_key text, p_aenderungen jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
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
  v_alts   jsonb[] := '{}';
  v_konf   text;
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
    -- S-CHANTIER-09 : steht der Eintrag schon GENAU so da (Wiederholung einer Geste, deren Antwort
    -- verloren ging) : erledigt, nichts zu schreiben — statt « konflikt ».
    if v_ist is not null and v_ist::jsonb = v_nj then continue; end if;
    if (v_ist is null) is distinct from (a -> 'alt' is null or jsonb_typeof(a -> 'alt') = 'null')
       or (v_ist is not null and v_ist::jsonb is distinct from (a -> 'alt')) then
      return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '', 'id', v_id);
    end if;
    -- die Liste zeichengenau neu nähen : die Stelle ersetzen, sonst anhängen
    select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v_sub
      from (select case when o = v_pos then v_nt else e::text end as t, o
              from json_array_elements(v_sub::json) with ordinality t(e, o)
            union all
            select v_nt, 9223372036854775807 where v_pos is null) x;
    v_ids := array_append(v_ids, v_id);
    v_texte := array_append(v_texte, v_nt);
    v_alts := array_append(v_alts, case when jsonb_typeof(a -> 'alt') = 'object' then a -> 'alt' end);
  end loop;
  -- S-CHANTIER-09 : alles stand schon so da — nichts geschrieben, die Version bleibt (wie kv_zeilen_setzen « schon »)
  if cardinality(v_ids) = 0 then
    return jsonb_build_object('ok', true, 'version', v_db, 'domaene', 'akten', 'zeilen', '[]'::jsonb, 'schon', true);
  end if;

  -- REGEL schluessel (Write-Skew) auf der ENDLISTE (B3) : ein NEU hinzugekommener Schlüssel (n:/a:/p:)
  --     gehört keiner ANDEREN Akte der Liste nach Anwendung des ganzen Stapels — auch nicht einer
  --     zweiten Änderung desselben Stapels (eine Gruppe, eine Akte ; akteKonsolidieren : « mehrdeutig »).
  select c.id into v_konf
    from unnest(v_ids, v_texte, v_alts) with ordinality c(id, neu, alt, n)
   where exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(c.neu::jsonb -> 'schluessel') = 'array' then c.neu::jsonb -> 'schluessel' else '[]'::jsonb end) k(s)
                  where not (k.s in (select jsonb_array_elements_text(case when jsonb_typeof(c.alt -> 'schluessel') = 'array' then c.alt -> 'schluessel' else '[]'::jsonb end)))
                    and exists (select 1 from json_array_elements(v_sub::json) t(e)
                                 where json_typeof(t.e) = 'object' and coalesce(t.e ->> v_idf, '') <> c.id
                                   and jsonb_typeof(t.e::jsonb -> 'schluessel') = 'array' and (t.e::jsonb -> 'schluessel') ? k.s))
   order by c.n limit 1;
  if v_konf is not null then
    return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '', 'id', v_konf, 'regel', 'schluessel');
  end if;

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
$function$;

CREATE OR REPLACE FUNCTION public.dossiers_zeilen_setzen(p_key text, p_aenderungen jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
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
    -- S-CHANTIER-09 : steht der Eintrag schon GENAU so da (Wiederholung einer Geste, deren Antwort
    -- verloren ging) : erledigt, nichts zu schreiben — statt « konflikt ».
    if v_ist is not null and v_ist::jsonb = v_nj then continue; end if;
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
  -- S-CHANTIER-09 : alles stand schon so da — nichts geschrieben, die Version bleibt (wie kv_zeilen_setzen « schon »)
  if cardinality(v_ids) = 0 then
    return jsonb_build_object('ok', true, 'version', v_db, 'domaene', 'dossiers', 'zeilen', '[]'::jsonb, 'schon', true);
  end if;

  -- REGEL aktives_dossier (Write-Skew) : je faktId höchstens EIN Dossier, das nicht erledigt ist —
  -- faktId GETRIMMT (B6 : « f-1 » und « f-1 » mit Leerzeichen sind dieselbe Fakturierung) ;
  -- verletzt, wenn DIESE Schreibung die Zahl über 1 hebt (Altbestand mit mehr als 1 bleibt schreibbar).
  select x.f into v_f
    from (select distinct nullif(btrim(t::jsonb ->> 'faktId'), '') as f from unnest(v_texte) t) x
   where x.f is not null
     and (select count(*) from json_array_elements(v_sub::json) e
           where nullif(btrim(e ->> 'faktId'), '') = x.f and coalesce(e ->> 'stand', '') <> 'erledigt') > 1
     and (select count(*) from json_array_elements(v_sub::json) e
           where nullif(btrim(e ->> 'faktId'), '') = x.f and coalesce(e ->> 'stand', '') <> 'erledigt')
         > (select count(*) from json_array_elements(v_alt::json) e
             where nullif(btrim(e ->> 'faktId'), '') = x.f and coalesce(e ->> 'stand', '') <> 'erledigt')
   limit 1;
  if v_f is not null then
    return jsonb_build_object('ok', false, 'grund', 'konflikt', 'teil', '',
      'id', (select i from unnest(v_ids, v_texte) z(i, t) where nullif(btrim(t::jsonb ->> 'faktId'), '') = v_f limit 1), 'regel', 'aktives_dossier');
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
$function$;
