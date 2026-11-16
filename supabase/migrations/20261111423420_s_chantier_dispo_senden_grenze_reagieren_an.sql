-- =============================================================================
-- M2.s-chantier 11.11.2026 — S-KOMM-32 und S-KOMM-33 (gefunden von M2.s-komm).
-- =============================================================================
-- S-KOMM-32 · dispo_nachricht_senden : freie Felder ohne Grenze (2 Mo angenommen),
--  « ts » des Clients ohne Prüfung, Empfängerlisten ohne Grenze.
--  WAS — HINTER DEM SCHALTER read_from["dispo:nachricht_grenze"] = "an" (AUS) :
--  dispo_nachricht_grenze_pruefen(p_msg), am Anfang von dispo_nachricht_senden :
--   · die ganze Nachricht ≤ 65 536 Bytes (Text ≤ 4 000 und Titel ≤ 140 gelten schon ;
--     Audio und Anhänge gehen über dateiId, nicht im Körper) ;
--   · « ts », wenn gesetzt : ein lesbares Datum, höchstens 10 Minuten in der Zukunft
--     (die Vergangenheit bleibt erlaubt : der Client ohne Netz schickt seine Zeit) ;
--   · « to » höchstens 200 Texte zu je ≤ 254 Zeichen ; « toIds » höchstens 200 uuid.
--  Fehler 22023, wie die Prüfungen von heute. AUS : NICHTS ändert sich (der Körper ist
--  der geltende, mit EINER Zeile mehr ; die Prüfung kehrt sofort zurück).
--  NICHT HIER : dass ein Empfänger existiert (frühere Mitarbeiter ?) — Entscheidung ;
--  dieselbe id zweimal → 23505 bleibt (Bank dispoteam-dispomsgs-garde ② will es).
--  REIHENFOLGE : der Körper wird nur ersetzt, wenn er noch der geltende ist
--  (md5 8060442b6b4f15462430a6f54c8953ae) oder die Zeile schon trägt ; sonst NOTICE und nichts.
--
-- S-KOMM-33 · dispo_gruppe_reagieren(p_id, p_emoji) : ein Wiederholen ENTFERNT die
--  Reaktion (Umschalten) ; unbekannte id → 23503 roh ; freier Text als Emoji.
--  WAS — ADDITIV, kein Schalter : neue Überladung dispo_gruppe_reagieren(p_id, p_emoji,
--  p_an boolean) : p_an = true setzt (ein zweites Mal : nichts, true), p_an = false
--  entfernt (ein zweites Mal : nichts, false). Derselbe Pförtner (42501). Neu und nur
--  hier : unbekannte Nachricht, p_an null, leeres Emoji oder > 32 Zeichen → 22023.
--  Die alte Funktion (2 Argumente) bleibt UNVERÄNDERT. FAUTE an den Client (M1.t-dispoteam).
-- RECHTE : nichts entzogen (AUS ; die neue Überladung ist neu).
-- SPERRE : keine. Keine Daten. REJOUABLE : ja.
-- ROLLBACK : read_from["dispo:nachricht_grenze"] entfernen (AUS) ; drop function
--  dispo_gruppe_reagieren(text, text, boolean).
-- Fiche : docs/schalter/dispo-nachricht-grenze.md
-- Bank : src/__tests__/m2-s-chantier/dispo-senden-reagieren-pglite.test.js
-- =============================================================================

create or replace function public.dispo_nachricht_grenze_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'dispo:nachricht_grenze' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.dispo_nachricht_grenze_an() from public, anon;
grant execute on function public.dispo_nachricht_grenze_an() to authenticated, service_role;

create or replace function public.dispo_nachricht_grenze_pruefen(p_msg jsonb)
returns void
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_ts text := btrim(coalesce(p_msg ->> 'ts', ''));
  v_t  timestamptz;
  v_x  jsonb;
begin
  if not public.dispo_nachricht_grenze_an() then return; end if;
  if octet_length(p_msg::text) > 65536 then
    raise exception 'Nachricht zu groß' using errcode = '22023';
  end if;
  if v_ts <> '' then
    begin v_t := v_ts::timestamptz;
    exception when others then raise exception 'Zeit ungültig' using errcode = '22023'; end;
    if v_t > now() + interval '10 minutes' then raise exception 'Zeit in der Zukunft' using errcode = '22023'; end if;
  end if;
  if jsonb_typeof(p_msg -> 'to') = 'array' then
    if jsonb_array_length(p_msg -> 'to') > 200 then raise exception 'Zu viele Empfänger' using errcode = '22023'; end if;
    for v_x in select x from jsonb_array_elements(p_msg -> 'to') x loop
      if jsonb_typeof(v_x) <> 'string' or length(v_x #>> '{}') > 254 then
        raise exception 'Empfänger ungültig' using errcode = '22023';
      end if;
    end loop;
  end if;
  if jsonb_typeof(p_msg -> 'toIds') = 'array' then
    if jsonb_array_length(p_msg -> 'toIds') > 200 then raise exception 'Zu viele Empfänger' using errcode = '22023'; end if;
    for v_x in select x from jsonb_array_elements(p_msg -> 'toIds') x loop
      if jsonb_typeof(v_x) <> 'string' or (v_x #>> '{}') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
        raise exception 'Empfänger ungültig' using errcode = '22023';
      end if;
    end loop;
  end if;
end;
$$;
revoke all on function public.dispo_nachricht_grenze_pruefen(jsonb) from public, anon;
grant execute on function public.dispo_nachricht_grenze_pruefen(jsonb) to authenticated, service_role;

do $do$
declare v_src text;
begin
  select p.prosrc into v_src from pg_catalog.pg_proc p
   where p.oid = to_regprocedure('public.dispo_nachricht_senden(jsonb)');
  if v_src is null or (md5(v_src) <> '8060442b6b4f15462430a6f54c8953ae' and position('dispo_nachricht_grenze_pruefen' in v_src) = 0) then
    raise notice 'S-KOMM-32 : dispo_nachricht_senden hat eine fremde Form — nicht ersetzt';
    return;
  end if;
  execute $def$
create or replace function public.dispo_nachricht_senden(p_msg jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  ich    record;
  v_l    jsonb;
  v_id   text := btrim(coalesce(p_msg ->> 'id', ''));
  v_art  text := nullif(btrim(coalesce(p_msg ->> 'art', '')), '');
  v_m    jsonb;
  v_fwd  jsonb := p_msg -> 'weitergeleitet_von';
  v_q    jsonb;
  v_k    jsonb := null;
  v_erw  uuid[] := '{}';
  v_e    text;
  v_vorname text;
  v_u    uuid;
  v_mail text;
begin
  select * into ich from public._dispo_nachricht_ich();
  if jsonb_typeof(p_msg) is distinct from 'object' then raise exception 'Nachricht fehlt' using errcode = '22023'; end if;
  -- S-KOMM-32 (M2.s-chantier 423420) : Grenzen, nur bei read_from["dispo:nachricht_grenze"] = "an".
  perform public.dispo_nachricht_grenze_pruefen(p_msg);
  if v_id = '' or length(v_id) > 120 then raise exception 'Nachricht ohne Id' using errcode = '22023'; end if;
  if v_art is not null and v_art not in ('nachricht', 'frage', 'aufgabe', 'empfehlung', 'verweis', 'erinnerung', 'audio') then
    raise exception 'Art nicht möglich (%)', v_art using errcode = '22023';
  end if;
  -- 20261108210000 · sonder.aufgabe_geben (Wilfrid, 8ost 2) : une AUFGABE ne part que
  -- si l'expéditeur porte le droit. Les autres arts ne changent pas.
  if v_art = 'aufgabe' and not public.hat_recht('sonder.aufgabe_geben') then
    raise exception 'Keine Berechtigung — Aufgaben geben (sonder.aufgabe_geben)' using errcode = '42501';
  end if;
  if length(coalesce(p_msg ->> 'text', '')) > 4000 or length(coalesce(p_msg ->> 'titel', '')) > 140 then
    raise exception 'Nachricht zu lang' using errcode = '22023';
  end if;
  if coalesce(jsonb_array_length(case when jsonb_typeof(p_msg -> 'to') = 'array' then p_msg -> 'to' end), 0)
   + coalesce(jsonb_array_length(case when jsonb_typeof(p_msg -> 'toIds') = 'array' then p_msg -> 'toIds' end), 0) = 0 then
    raise exception 'Kein Empfänger' using errcode = '22023';
  end if;
  v_l := public._dispo_nachrichten_lesen();
  if exists (select 1 from jsonb_array_elements(v_l) x where x ->> 'id' = v_id) then
    raise exception 'Nachricht % existiert schon', v_id using errcode = '23505';
  end if;
  -- 240300 · WEITERGELEITET : la source existe et je la lis.
  if v_fwd is not null and jsonb_typeof(v_fwd) <> 'null' then
    if jsonb_typeof(v_fwd) <> 'object' or coalesce(v_fwd ->> 'quelle', '') not in ('dm', 'gruppe') or coalesce(v_fwd ->> 'id', '') = '' then
      raise exception 'Weiterleitung ungültig' using errcode = '22023';
    end if;
    if v_fwd ->> 'quelle' = 'dm' then
      select x into v_q from jsonb_array_elements(v_l) x where x ->> 'id' = v_fwd ->> 'id';
      if v_q is null or not public._dispo_nachricht_beteiligt(v_q, ich.o_id, ich.o_email, 'beide') then
        raise exception 'Keine Berechtigung — Quelle nicht lesbar' using errcode = '42501';
      end if;
    elsif not (public.dispo_gruppe_mitglied(ich.o_id)
               and exists (select 1 from public.dispo_gruppe_nachrichten n where n.id = v_fwd ->> 'id' and n.zurueckgezogen_am is null)) then
      raise exception 'Keine Berechtigung — Quelle nicht lesbar' using errcode = '42501';
    end if;
  end if;
  -- 240300 · KONTAKT : un membre actif de la Disposition, en instantané.
  if p_msg ? 'kontakt' and jsonb_typeof(p_msg -> 'kontakt') <> 'null' then
    begin v_k := public._dispo_kontakt_karte((p_msg ->> 'kontakt')::uuid);
    exception when invalid_text_representation then raise exception 'Kontakt ungültig' using errcode = '22023'; end;
    if v_k is null then raise exception 'Keine Berechtigung — Kontakt nicht teilbar' using errcode = '42501'; end if;
  end if;
  -- Was der Server setzt, nie der Client : Absender, Vermerke, Reaktionen, Antwort, Aufgabe ;
  -- 240300 : Weiterleitung, Kontakt, Erwähnungen (vérifiés ci-dessus et ci-dessous).
  v_m := (p_msg - 'from' - 'fromId' - 'fromName' - 'readBy' - 'gelesenAm' - 'zugestellt' - 'reaktionen' - 'antwort' - 'aufgabe'
                - 'weitergeleitet' - 'weitergeleitet_von' - 'kontakt' - 'erwaehnt')
      || jsonb_build_object('id', v_id, 'from', ich.o_email, 'fromId', ich.o_id::text, 'readBy', '[]'::jsonb, 'zugestellt', '{}'::jsonb)
      || case when ich.o_name is null then '{}'::jsonb   -- m-d : ein Name, der eine Adresse ist, wird nie fromName
              when strpos(ich.o_name, '@') > 0 then jsonb_build_object('fromName', public.dispo_anzeige_vorname(ich.o_name, ich.o_email))
              else jsonb_build_object('fromName', ich.o_name) end
      || case when coalesce(p_msg ->> 'ts', '') = '' then jsonb_build_object('ts', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')) else '{}'::jsonb end
      || case when v_fwd is not null and jsonb_typeof(v_fwd) <> 'null' then jsonb_build_object('weitergeleitet', true) else '{}'::jsonb end
      || case when v_k is not null then jsonb_build_object('kontakt', v_k) else '{}'::jsonb end;
  -- 240300 · ERWÄHNT : chaque mentionné est destinataire de CE message, jamais moi.
  if p_msg ? 'erwaehnt' and jsonb_typeof(p_msg -> 'erwaehnt') <> 'null' then
    if jsonb_typeof(p_msg -> 'erwaehnt') <> 'array' or jsonb_array_length(p_msg -> 'erwaehnt') > 20 then
      raise exception 'Erwähnungen ungültig' using errcode = '22023';
    end if;
    for v_e in select distinct x from jsonb_array_elements_text(p_msg -> 'erwaehnt') x loop
      v_u := null; v_mail := null;
      begin select p.id, lower(btrim(coalesce(p.email, ''))) into v_u, v_mail from public.profiles p where p.id = v_e::uuid;
      exception when invalid_text_representation then raise exception 'Erwähnungen ungültig' using errcode = '22023'; end;
      if v_u is null or v_u = ich.o_id or not public._dispo_nachricht_beteiligt(v_m, v_u, v_mail, 'an') then
        raise exception 'Keine Berechtigung — Erwähnung nur für Empfänger' using errcode = '42501';
      end if;
      v_erw := v_erw || v_u;
    end loop;
    if cardinality(v_erw) > 0 then v_m := v_m || jsonb_build_object('erwaehnt', to_jsonb(v_erw)); end if;
  end if;
  perform public._dispo_nachrichten_schreiben(v_l || jsonb_build_array(v_m));
  -- La cloche « Erwähnung » : même en sourdine (P2-11), jamais le texte.
  if cardinality(v_erw) > 0 then
    v_vorname := public.dispo_anzeige_vorname(ich.o_name, ich.o_email);
    foreach v_u in array v_erw loop
      perform public.notification_upsert(v_u, 'dispo_erwaehnung', 'wichtig'::public.notification_prioritaet,
        'Erwähnung von ' || v_vorname, 'Im Dispo-Team öffnen, um sie zu lesen.', jsonb_build_object('dispoTeam', ich.o_email),
        'dm:' || v_id || ':erw:konto:' || v_u::text, ich.o_id);
    end loop;
  end if;
  return v_m;
end;
$function$
$def$;
end $do$;

-- S-KOMM-33 : die neue Überladung.
create or replace function public.dispo_gruppe_reagieren(p_id text, p_emoji text, p_an boolean)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare ich uuid := auth.uid();
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_an is null then raise exception 'p_an fehlt' using errcode = '22023'; end if;
  if btrim(coalesce(p_emoji, '')) = '' or char_length(p_emoji) > 32 then raise exception 'Emoji ungültig' using errcode = '22023'; end if;
  if not exists (select 1 from public.dispo_gruppe_nachrichten n where n.id = p_id) then
    raise exception 'Nachricht unbekannt' using errcode = '22023';
  end if;
  if p_an then
    insert into public.dispo_gruppe_reaktionen (nachricht_id, profil, emoji) values (p_id, ich, p_emoji)
    on conflict (nachricht_id, profil, emoji) do nothing;
    return true;
  end if;
  delete from public.dispo_gruppe_reaktionen where nachricht_id = p_id and profil = ich and emoji = p_emoji;
  return false;
end $function$;
revoke all on function public.dispo_gruppe_reagieren(text, text, boolean) from public, anon;
grant execute on function public.dispo_gruppe_reagieren(text, text, boolean) to authenticated, service_role;
