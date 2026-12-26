-- =============================================================================
-- DATEIEN-LESER (26.12.2026, K7) — drei Funktionen verstehen den Verweis {"kvDatei":1,…}.
-- =============================================================================
-- CONSTAT : 20261224016800 legt für eine ausgelagerte Datei einen Verweis in
--  app_state. Alle Leser geprüft ; diese drei lasen noch ->> 'data' oder den Rohwert :
--  ① kraftstoff_beleg_stellvertretend_protokollieren → « Datei nicht gefunden »
--  ② uebernahme_chat_notif_dateien                   → eine Zeile ohne Inhalt
--  ③ kv_dateien_paritaet                             → jede ausgelagerte Datei « abweichend »
-- WAS :
--  ⓪ kv_datei_auslagern schreibt zwei Angaben mehr in den Verweis, auf dem Server
--     gemessen : datenBytes (Grösse der Datei selbst) und datenTyp. datenSha ist schon da.
--  ① prüft Typ, Grösse und SHA-256 an diesen Angaben : gleiche Regeln, gleiche Sätze.
--  ② die Zeile nennt den Ort (bucket kv-dateien, pfad = Schlüssel), inhalt bleibt leer.
--  ③ vergleicht die Prüfsumme des Originals, die im Verweis steht.
-- ÄLTERE VERWEISE (Testprojekt, ohne datenBytes und datenTyp) bleiben gültig : ① prüft
--  dort die SHA-256 und die Länge der data-URL. Nichts muss zurückgeholt werden.
-- Kein Recht, kein Schalter, kein Wert ändert sich ; ohne Verweis antwortet alles wie gestern.
-- REJOUABLE (Anker, Marke kvDatei). ROLLBACK : …_inverse.sql
-- Banc : src/__tests__/w4/dateien-leser-1226-pglite.test.js
-- =============================================================================
do $mig$
declare
  z      record;
  v_def  text;
  v_offen text;   -- zwei Stellen einer Funktion gehen in EINEM create or replace
begin
  for z in select * from (values
    (1, 'public.kv_datei_auslagern(text,text)', 'datenBytes',
      $a$public.tankbeleg_doppel_sha(substr(p_key, 6)) end$a$,
      $n$public.tankbeleg_doppel_sha(substr(p_key, 6)) end,
        'datenTyp', lower(substring(v_daten from '^data:([^;,]+)')),
        'datenBytes', case when public.tankbeleg_doppel_sha(substr(p_key, 6)) is not null
                           then octet_length(decode(regexp_replace(split_part(v_daten, ',', 2), '\s', '', 'g'), 'base64')) end$n$),
    (2, 'public.kraftstoff_beleg_stellvertretend_protokollieren(text,text,text,text,bigint,text,text,text,date,date,numeric,numeric,text)', 'kvDatei Anfang',
      $a$    if v_data is null or position(';base64,' in v_data) = 0 then$a$,
      $n$    if jsonb_typeof(v_datei) = 'object' and v_datei ? 'kvDatei' then   -- kvDatei Anfang, 26.12.2026 : die Datei liegt im Bucket, ihre Angaben hat der Server gemessen
      v_typ := lower(coalesce(v_datei ->> 'datenTyp', v_datei ->> 'type'));
      if v_datei ->> 'datenSha' is null then
        raise exception using errcode = 'P0002', message = 'Datei nicht gefunden — bitte erneut hochladen';
      end if;
      if v_typ is null or not (v_typ = 'application/pdf' or v_typ like 'image/%') then
        raise exception using errcode = '22023', message = 'Nur PDF oder Foto';
      end if;
      if (v_datei ->> 'datenBytes')::bigint <> p_datei_groesse   -- älterer Verweis ohne datenBytes : die Länge der data-URL muss zur Grösse passen, die SHA-256 beweist den Rest
         or (v_datei ->> 'datenBytes' is null and coalesce((v_datei ->> 'groesse')::bigint - 4 * ((p_datei_groesse + 2) / 3), 0) not between 13 and 200) then
        raise exception using errcode = '22023', message = 'Dateigröße stimmt nicht mit der gespeicherten Datei überein';
      end if;
      if v_datei ->> 'datenSha' <> lower(p_sha256) then
        raise exception using errcode = '22023', message = 'SHA-256 stimmt nicht mit der gespeicherten Datei überein';
      end if;
    else
    if v_data is null or position(';base64,' in v_data) = 0 then$n$),
    (3, 'public.kraftstoff_beleg_stellvertretend_protokollieren(text,text,text,text,bigint,text,text,text,date,date,numeric,numeric,text)', 'kvDatei Ende',
      $a$    if encode(sha256(v_bytes), 'hex') <> lower(p_sha256) then
      raise exception using errcode = '22023', message = 'SHA-256 stimmt nicht mit der gespeicherten Datei überein';
    end if;$a$,
      $n$    if encode(sha256(v_bytes), 'hex') <> lower(p_sha256) then
      raise exception using errcode = '22023', message = 'SHA-256 stimmt nicht mit der gespeicherten Datei überein';
    end if;
    end if;   -- kvDatei Ende$n$),
    (4, 'public.uebernahme_chat_notif_dateien()', 'kv_datei_ist_verweis',
      $a$      if jsonb_typeof(v) = 'string' then$a$,
      $n$      if public.kv_datei_ist_verweis(r.vv) then   -- 26.12.2026 : der Inhalt liegt im Bucket kv-dateien
        insert into public.dateien (bucket, pfad, name, mime, inhalt, klassifikation,
               source_key, groesse_bytes)
        values ('kv-dateien', r.kk, coalesce(v->>'name', r.kk), v->>'type', null,
                case when r.kk like 'foto:%' then 'portrait' else 'datei' end,
                r.kk, (v->>'groesse')::bigint)
        on conflict (source_key) where source_key is not null do nothing;
      elsif jsonb_typeof(v) = 'string' then$n$),
    (5, 'public.kv_dateien_paritaet()', 'kv_datei_ist_verweis',
      $a$case when a.value is null then null$a$,
      $n$case when a.value is null then null
                                          when public.kv_datei_ist_verweis(a.value) then a.value::jsonb ->> 'objekt'   -- 26.12.2026$n$)
    ) as t(nr, fn, marke, anker, neu)
    order by nr
  loop
    if to_regprocedure(z.fn) is null then
      raise notice 'DATEIEN-LESER : % fehlt hier, übersprungen', z.fn;
      continue;
    end if;
    v_def := coalesce(v_offen, pg_get_functiondef(z.fn::regprocedure));
    if position(z.marke in v_def) > 0 then continue; end if;
    if (length(v_def) - length(replace(v_def, z.anker, ''))) <> length(z.anker) then
      raise exception 'DATEIEN-LESER : Anker in % nicht genau einmal da', z.fn;
    end if;
    v_offen := replace(v_def, z.anker, z.neu);
    if z.marke <> 'kvDatei Anfang' then execute v_offen; v_offen := null; end if;
  end loop;
end $mig$;
