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
--  (md5 @@MD5@@) oder die Zeile schon trägt ; sonst NOTICE und nichts.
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
  if v_src is null or (md5(v_src) <> '@@MD5@@' and position('dispo_nachricht_grenze_pruefen' in v_src) = 0) then
    raise notice 'S-KOMM-32 : dispo_nachricht_senden hat eine fremde Form — nicht ersetzt';
    return;
  end if;
  execute $def$
@@DEF@@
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
