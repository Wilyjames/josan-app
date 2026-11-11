-- =============================================================================
-- M2.s-komm · S-KOMM-12 (11.11.2026) — messages directs Dispo : un accusé de
-- lecture, une réaction ou un changement de champ ne coûte plus un temps
-- QUADRATIQUE en la taille de la liste.
-- =============================================================================
-- CONSTAT (20261106150400_dispoteam_dispomsgs_garde.sql:303, :360, :434) :
--  dispo_nachricht_vermerken / _reagieren / _feld reconstruisent la liste
--  state:dispomsgs par « v_neu := v_neu || jsonb_build_array(m) » : chaque tour
--  recopie tout ce qui est déjà construit. Mesure locale (pglite) : 2 000
--  messages → ~2,7 s par accusé de lecture ; 5 000 → ~16,7 s. Le verrou
--  « for update » de la liste est tenu tout ce temps : tout le chat Dispo attend.
-- QUOI : les trois fonctions, à l'identique, sauf l'accumulateur : un tableau
--  jsonb[] rempli par array_append (ajout en place), converti une fois par
--  to_jsonb() à l'écriture. MÊME liste écrite (ordre, contenu), mêmes gardes,
--  mêmes erreurs, mêmes valeurs rendues.
-- DROITS : inchangés. Aucune table touchée, aucune donnée écrite par la migration.
-- ROLLBACK : rejouer les trois blocs de 20261106150400.
-- Banc : src/__tests__/m2-s-komm/lot3-dispo-chat-pglite.test.js (S-KOMM-12)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.dispo_nachricht_vermerken(p_ids text[], p_was text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  ich    record;
  v_l    jsonb;
  v_neu  jsonb[] := '{}'::jsonb[];   -- S-KOMM-12 : tableau (ajout en place), plus jsonb || jsonb
  m      jsonb;
  v_n    integer := 0;
  v_ich  text;
  v_jetzt text := to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
begin
  select * into ich from public._dispo_nachricht_ich();
  if p_was not in ('gelesen', 'zugestellt', 'antwort_gesehen') then raise exception 'Vermerk nicht möglich (%)', p_was using errcode = '22023'; end if;
  v_ich := ich.o_id::text;
  v_l := public._dispo_nachrichten_lesen();
  for m in select x from jsonb_array_elements(v_l) x loop
    if (m ->> 'id') = any (coalesce(p_ids, '{}')) then
      if p_was in ('gelesen', 'zugestellt') and public._dispo_nachricht_beteiligt(m, ich.o_id, ich.o_email, 'an') then
        if jsonb_typeof(m -> 'zugestellt') is distinct from 'object' then m := m || '{"zugestellt": {}}'; end if;
        if not (m -> 'zugestellt') ? v_ich then m := jsonb_set(m, '{zugestellt}', (m -> 'zugestellt') || jsonb_build_object(v_ich, v_jetzt)); v_n := v_n + 1; end if;
        if p_was = 'gelesen' then
          if jsonb_typeof(m -> 'readBy') is distinct from 'array' then m := m || '{"readBy": []}'; end if;
          if not exists (select 1 from jsonb_array_elements_text(m -> 'readBy') r where lower(btrim(r)) in (ich.o_email, v_ich)) then
            m := jsonb_set(m, '{readBy}', (m -> 'readBy') || to_jsonb(ich.o_email)); v_n := v_n + 1;
          end if;
          if jsonb_typeof(m -> 'gelesenAm') is distinct from 'object' then m := m || '{"gelesenAm": {}}'; end if;
          if not (m -> 'gelesenAm') ? v_ich then m := jsonb_set(m, '{gelesenAm}', (m -> 'gelesenAm') || jsonb_build_object(v_ich, v_jetzt)); end if;
        end if;
      elsif p_was = 'antwort_gesehen' and public._dispo_nachricht_beteiligt(m, ich.o_id, ich.o_email, 'von')
            and jsonb_typeof(m -> 'antwort') = 'object' and coalesce(m #>> '{antwort,gesehen}', '') = '' then
        m := jsonb_set(m, '{antwort,gesehen}', to_jsonb(v_jetzt)); v_n := v_n + 1;
      end if;
    end if;
    v_neu := array_append(v_neu, m);
  end loop;
  if v_n > 0 then perform public._dispo_nachrichten_schreiben(to_jsonb(v_neu)); end if;
  return v_n;
end;
$function$;

CREATE OR REPLACE FUNCTION public.dispo_nachricht_reagieren(p_id text, p_emoji text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  ich    record;
  v_l    jsonb;
  v_neu  jsonb[] := '{}'::jsonb[];   -- S-KOMM-12 : tableau (ajout en place), plus jsonb || jsonb
  m      jsonb;
  r      jsonb;
  v_e    text := btrim(coalesce(p_emoji, ''));
  v_ich  text;
  v_da   boolean := false;
  v_aus  jsonb := null;
  k      text;
  v_mein boolean;
  v_rest jsonb;
begin
  select * into ich from public._dispo_nachricht_ich();
  if length(v_e) > 16 then raise exception 'Emoji zu lang' using errcode = '22023'; end if;
  v_ich := ich.o_id::text;
  v_l := public._dispo_nachrichten_lesen();
  for m in select x from jsonb_array_elements(v_l) x loop
    if m ->> 'id' = p_id then
      v_da := true;
      if not public._dispo_nachricht_beteiligt(m, ich.o_id, ich.o_email, 'wer') then
        raise exception 'Keine Berechtigung — nur in einem eigenen Gespräch' using errcode = '42501';
      end if;
      r := case when jsonb_typeof(m -> 'reaktionen') = 'object' then m -> 'reaktionen' else '{}'::jsonb end;
      v_mein := v_e <> '' and exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(r -> v_e) = 'array' then r -> v_e else '[]'::jsonb end) x
                                      where lower(btrim(x)) in (v_ich, ich.o_email));
      -- '' : alle meine weg ; sonst umschalten — nur MEIN Eintrag, die der anderen bleiben.
      for k in select jsonb_object_keys(r) loop
        if v_e = '' or k = v_e then
          v_rest := coalesce((select jsonb_agg(x) from jsonb_array_elements_text(case when jsonb_typeof(r -> k) = 'array' then r -> k else '[]'::jsonb end) x
                              where lower(btrim(x)) not in (v_ich, ich.o_email)), '[]'::jsonb);
          r := case when jsonb_array_length(v_rest) = 0 then r - k else jsonb_set(r, array[k], v_rest) end;
        end if;
      end loop;
      if v_e <> '' and not v_mein then
        r := r || jsonb_build_object(v_e, coalesce(case when jsonb_typeof(r -> v_e) = 'array' then r -> v_e end, '[]'::jsonb) || to_jsonb(v_ich));
      end if;
      m := case when r = '{}'::jsonb then m - 'reaktionen' else m || jsonb_build_object('reaktionen', r) end;
      v_aus := m;
    end if;
    v_neu := array_append(v_neu, m);
  end loop;
  if not v_da then raise exception 'Nachricht % unbekannt', p_id using errcode = '22023'; end if;
  perform public._dispo_nachrichten_schreiben(to_jsonb(v_neu));
  return v_aus;
end;
$function$;

CREATE OR REPLACE FUNCTION public.dispo_nachricht_feld(p_id text, p_was text, p_wert text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  ich    record;
  v_l    jsonb;
  v_neu  jsonb[] := '{}'::jsonb[];   -- S-KOMM-12 : tableau (ajout en place), plus jsonb || jsonb
  m      jsonb;
  v_aus  jsonb := null;
  v_weg  boolean := false;
  v_jetzt text := to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
begin
  select * into ich from public._dispo_nachricht_ich();
  if p_was not in ('antwort', 'aufgabe_vermerkt', 'aufgabe_erledigt', 'absagen', 'zuruecknehmen') then
    raise exception 'Änderung nicht möglich (%)', p_was using errcode = '22023';
  end if;
  v_l := public._dispo_nachrichten_lesen();
  for m in select x from jsonb_array_elements(v_l) x loop
    if m ->> 'id' = p_id and v_aus is null and not v_weg then
      if p_was = 'antwort' then
        if coalesce(m ->> 'art', '') <> 'frage' or public._dispo_nachricht_beteiligt(m, ich.o_id, ich.o_email, 'von')
           or not public._dispo_nachricht_beteiligt(m, ich.o_id, ich.o_email, 'an')
           or coalesce(m #>> '{antwort,gesehen}', '') <> ''
           or not exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(m -> 'antworten') = 'array' then m -> 'antworten' else '[]'::jsonb end) a where a = p_wert) then
          raise exception 'Keine Berechtigung — Antwort nicht möglich' using errcode = '42501';
        end if;
        m := m || jsonb_build_object('antwort', jsonb_build_object('wert', p_wert, 'am', v_jetzt, 'von', ich.o_email));
      elsif p_was in ('aufgabe_vermerkt', 'aufgabe_erledigt') then
        if not public._dispo_nachricht_beteiligt(m, ich.o_id, ich.o_email, 'wer') then
          raise exception 'Keine Berechtigung — nur in einem eigenen Gespräch' using errcode = '42501';
        end if;
        if p_was = 'aufgabe_vermerkt' then
          if btrim(coalesce(p_wert, '')) = '' then raise exception 'Aufgabe ohne Id' using errcode = '22023'; end if;
          m := m || jsonb_build_object('aufgabe', jsonb_build_object('id', btrim(p_wert), 'am', v_jetzt)
                    || case when m ->> 'art' = 'aufgabe' then '{"status": "offen"}'::jsonb else '{}'::jsonb end);
        else
          if coalesce(m #>> '{aufgabe,id}', '') = '' then raise exception 'Keine Aufgabe' using errcode = '22023'; end if;
          m := jsonb_set(m, '{aufgabe}', (m -> 'aufgabe') || jsonb_build_object('status', 'erledigt', 'erledigtAm', v_jetzt));
        end if;
      elsif p_was = 'zuruecknehmen' then  -- h2-bis : nur der Absender ; geleert, markiert, nie gelöscht ; ein zweites Mal ändert nichts
        if not public._dispo_nachricht_beteiligt(m, ich.o_id, ich.o_email, 'von') then
          raise exception 'Keine Berechtigung — nur der Absender nimmt zurück' using errcode = '42501';
        end if;
        if coalesce((m ->> 'zurueckgezogen')::boolean, false) is false then
          -- m-c : auch Sprachnachricht, Zitat, Verweis, Reaktionen gehen — nichts Zurückgenommenes bleibt lesbar
          m := (m - 'audio' - 'zitat' - 'verweis' - 'reaktionen')
               || case when m ->> 'art' = 'audio' then '{"art": "nachricht"}'::jsonb else '{}'::jsonb end
               || jsonb_build_object('text', '', 'titel', '', 'dateiId', null, 'dateiName', null, 'bezug', null,
                                       'zurueckgezogen', true, 'zurueckgezogenAm', v_jetzt, 'zurueckgezogenVon', ich.o_email);
        end if;
      else  -- absagen : nur der Absender, nur eine noch geplante Erinnerung
        if not public._dispo_nachricht_beteiligt(m, ich.o_id, ich.o_email, 'von')
           or coalesce(m ->> 'sichtbarAb', '') = '' or (m ->> 'sichtbarAb')::timestamptz <= now() then
          raise exception 'Keine Berechtigung — nur eine eigene, noch geplante Erinnerung' using errcode = '42501';
        end if;
        v_weg := true;
        continue;
      end if;
      v_aus := m;
    end if;
    v_neu := array_append(v_neu, m);
  end loop;
  if v_aus is null and not v_weg then raise exception 'Nachricht % unbekannt', p_id using errcode = '22023'; end if;
  perform public._dispo_nachrichten_schreiben(to_jsonb(v_neu));
  return coalesce(v_aus, '{}'::jsonb);
end;
$function$;

