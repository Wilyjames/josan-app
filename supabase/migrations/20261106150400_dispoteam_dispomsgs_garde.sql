-- ============================================================
--  06.11.2026 · DISPO-TEAM — DIE TORWACHE VON state:dispomsgs (Lot dispomsgs-garde).
--
--  BEFUND (Banc de risque 06.11, Rechte der PRODUKTION, S1 AUS und EIN) :
--  jedes der 15 Dispo-Profile schrieb die GANZE Zeile state:dispomsgs —
--  fremde Nachrichten löschen, den Absender fälschen, für alle « ungelesen »
--  machen. Ein Mitarbeiter las sie bei S1 AUS (Prod misst EIN, 06.11).
--
--  DIE ÄNDERUNG :
--   ① trg_00_dispomsgs_garde (BEFORE INSERT/UPDATE/DELETE auf app_state) :
--     eine Sitzung authenticated/anon schreibt die Zeile state:dispomsgs
--     NIE direkt — gleich welcher Weg (REST-Upsert, CAS, app_state_setzen_*,
--     kv_eintraege_setzen). Nur die Funktionen unten (Merker der Transaktion
--     josan.dispomsgs_rpc) ; service_role und Wartung (ohne JWT) unverändert ;
--     MJ-C : der aktive echte Master (Wiederherstellung, Reset, Tür D9) auch.
--     Kein DELETE der Zeile.
--   ② die Gesten, SECURITY DEFINER, search_path '' , nur ein AKTIVES
--     Dispo-Konto, kein Testkonto (public.ist_testkonto, 20261106140000) :
--     dispo_nachricht_senden(p_msg)             Absender = auth.uid(), nur anhängen,
--                                               bekannte Id abgewiesen, readBy/zugestellt leer ;
--     dispo_nachricht_vermerken(p_ids, p_was)   'gelesen' | 'zugestellt' : nur ICH, nur als
--                                               Empfänger ; 'antwort_gesehen' : nur der Fragende ;
--     dispo_nachricht_reagieren(p_id, p_emoji)  nur MEIN Eintrag, nur Beteiligte ; '' = alle meine weg ;
--     dispo_nachricht_feld(p_id, p_was, p_wert) 'antwort' (Empfänger einer Frage),
--                                               'aufgabe_vermerkt' / 'aufgabe_erledigt' (Beteiligte),
--                                               'absagen' (der Absender, nur eine noch GEPLANTE Erinnerung),
--                                               'zuruecknehmen' (h2-bis : der Absender ; die Blase bleibt,
--                                               geleert und markiert — kein Löschen).
--   ③ Lesen : app_state_lesematrix ('state:dispomsgs', 'schreiben.nachrichten',
--     scharf) — die 15 Dispo-Profile tragen das Recht (Prod), kein Mitarbeiter :
--     MA, ohne Profil, deaktiviert lesen nicht, S1 AUS wie EIN.
--   ⑤ m3 (relecture finale) : ein TESTKONTO liest state:dispomsgs nicht — auch
--     wenn seine Rolle das Recht trägt. app_state_lese_urteil bekommt EINEN
--     ersten Zweig, der nur SCHLIESST (wie c15_e19 : UND statt ersetzen) ; die
--     geltende Fassung bleibt wörtlich dahinter (dynamisch umhüllt, einmal).
--  Der Client (nachrichtenRepository.js, dispomsgsGarde.js) übersetzt den
--  Unterschied alt → neu in diese Gesten ; er schreibt die Zeile nie mehr.
--  POSE : nach 20261106140000 (ist_testkonto), ZUSAMMEN mit dem Client — der
--  alte Client (ganze Zeile) würde abgewiesen.
--  Wiederholbar.
--  ROLLBACK :
--    drop trigger if exists trg_00_dispomsgs_garde on public.app_state;
--    drop trigger if exists trg_00_dispomsgs_garde_neu on public.app_state;
--    drop trigger if exists trg_00_dispomsgs_garde_weg on public.app_state;
--    drop function if exists public.dispo_dispomsgs_garde();
--    drop function if exists public._dispo_dispomsgs_master_weg();
--    drop function if exists public.dispo_nachricht_feld(text, text, text);
--    drop function if exists public.dispo_nachricht_reagieren(text, text);
--    drop function if exists public.dispo_nachricht_vermerken(text[], text);
--    drop function if exists public.dispo_nachricht_senden(jsonb);
--    drop function if exists public._dispo_nachrichten_schreiben(jsonb);
--    drop function if exists public._dispo_nachrichten_lesen();
--    drop function if exists public._dispo_nachricht_beteiligt(jsonb, uuid, text, text);
--    drop function if exists public._dispo_nachricht_ich();
--    delete from public.app_state_lesematrix where grundschluessel = 'state:dispomsgs' and notiz like '150400 %';
--    (MJ-D, nur wenn 20261107100100 NICHT gelegt ist — sie sät dasselbe :)
--    delete from public.app_state_schreibmatrix where grundschluessel = 'state:dispomsgs' and bereich = 'nachrichten';
--    delete from public.app_state_bereich_standard where bereich = 'nachrichten';
--    app_state_lese_urteil : den Block « create or replace function public.app_state_lese_urteil »
--      aus 20261031160500_c15_e19_chat_abteilungen.sql wieder einspielen, dann
--    drop function if exists public._dispo_dispomsgs_testkonto_zu(text);
-- ============================================================

-- ① die Wache -------------------------------------------------
-- MJ-C : der Master-Weg (Wiederherstellung, Reset, Tür D9). Wahr nur für das
-- aktive Dispo-Konto der Sitzung mit drole 'master' oder 'master' in droles,
-- kein Testkonto. DEFINER (liest profiles an RLS vorbei), sagt nur über sich selbst.
create or replace function public._dispo_dispomsgs_master_weg()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
     where p.id = auth.uid() and p.role = 'disposition' and coalesce(p.aktiv, false)
       and (p.drole = 'master' or 'master' = any (coalesce(p.droles, '{}')))
       and coalesce(btrim(p.email), '') <> '' and not public.ist_testkonto(p.email));
$$;
revoke execute on function public._dispo_dispomsgs_master_weg() from public, anon;
grant execute on function public._dispo_dispomsgs_master_weg() to authenticated;

create or replace function public.dispo_dispomsgs_garde()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_key   text := case when tg_op = 'DELETE' then old.key else new.key end;
  v_rolle text;
begin
  if tg_op = 'UPDATE' and old.key is distinct from new.key and old.key = 'state:dispomsgs' then v_key := old.key; end if;
  if v_key is distinct from 'state:dispomsgs' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if coalesce(current_setting('josan.dispomsgs_rpc', true), '') = 'an' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  v_rolle := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role',
                      nullif(current_setting('request.jwt.claim.role', true), ''), '');
  -- MJ-C (reprise 3) : die EINE begrenzte Ausnahme — der aktive, echte Master
  -- (drole/droles 'master', kein Testkonto) schreibt die ganze Zeile : Wieder-
  -- herstellung (backup.js), Reset (dashboardsZuruecksetzen), Tür D9
  -- (kv_zeilen_setzen). Sonst niemand ; anon nie.
  if v_rolle = 'authenticated' and public._dispo_dispomsgs_master_weg() then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if v_rolle in ('authenticated', 'anon') or current_user in ('authenticated', 'anon') then
    raise exception 'Keine Berechtigung — state:dispomsgs nur über die Gesten dispo_nachricht_* (20261106150400)'
      using errcode = '42501';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;
revoke execute on function public.dispo_dispomsgs_garde() from public, anon, authenticated;

-- B.trig (reprise 3) : nur für state:dispomsgs gerufen (WHEN) ; drei Auslöser, weil ein
-- INSERT-WHEN kein OLD und ein DELETE-WHEN kein NEW liest. Gleiche Bedeutung wie zuvor.
drop trigger if exists trg_00_dispomsgs_garde on public.app_state;
drop trigger if exists trg_00_dispomsgs_garde_neu on public.app_state;
drop trigger if exists trg_00_dispomsgs_garde_weg on public.app_state;
create trigger trg_00_dispomsgs_garde before update on public.app_state
  for each row when (new.key = 'state:dispomsgs' or old.key = 'state:dispomsgs') execute function public.dispo_dispomsgs_garde();
create trigger trg_00_dispomsgs_garde_neu before insert on public.app_state
  for each row when (new.key = 'state:dispomsgs') execute function public.dispo_dispomsgs_garde();
create trigger trg_00_dispomsgs_garde_weg before delete on public.app_state
  for each row when (old.key = 'state:dispomsgs') execute function public.dispo_dispomsgs_garde();

-- c15-38-10 ④ (reprise 3) : keine Funktion in public für anon. ist_testkonto (140000) und
-- dispo_anzeige_vorname (150100) erbten EXECUTE über PUBLIC ; authenticated/service_role behalten es.
revoke execute on function public.ist_testkonto(text) from public, anon;
revoke execute on function public.dispo_anzeige_vorname(text, text) from public, anon;
grant execute on function public.ist_testkonto(text) to authenticated, service_role;
grant execute on function public.dispo_anzeige_vorname(text, text) to authenticated, service_role;

-- ② Hilfen (intern) ------------------------------------------
create or replace function public._dispo_nachricht_ich(out o_id uuid, out o_email text, out o_name text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  select p.id, lower(btrim(p.email)), nullif(btrim(coalesce(p.name, '')), '')
    into o_id, o_email, o_name
    from public.profiles p
   where p.id = auth.uid() and p.role = 'disposition' and coalesce(p.aktiv, false)
     and coalesce(btrim(p.email), '') <> '' and not public.ist_testkonto(p.email);
  if o_id is null then
    raise exception 'Keine Berechtigung — Nachrichten der Disposition nur für ein aktives Dispo-Konto' using errcode = '42501';
  end if;
end;
$$;
revoke execute on function public._dispo_nachricht_ich() from public, anon, authenticated;

-- p_als : 'an' (Empfänger : to, cc, toIds) | 'von' (Absender) | 'wer' (eins von beiden)
create or replace function public._dispo_nachricht_beteiligt(p_m jsonb, p_id uuid, p_email text, p_als text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case p_als
    when 'von' then coalesce(p_m ->> 'fromId', '') = p_id::text or lower(btrim(coalesce(p_m ->> 'from', ''))) = p_email
    when 'an'  then exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(p_m -> 'toIds') = 'array' then p_m -> 'toIds' else '[]'::jsonb end) x where x = p_id::text)
                 or exists (select 1 from jsonb_array_elements_text(
                              (case when jsonb_typeof(p_m -> 'to') = 'array' then p_m -> 'to' else '[]'::jsonb end)
                           || (case when jsonb_typeof(p_m -> 'cc') = 'array' then p_m -> 'cc' else '[]'::jsonb end)) x
                             where lower(btrim(x)) = p_email)
    else public._dispo_nachricht_beteiligt(p_m, p_id, p_email, 'von') or public._dispo_nachricht_beteiligt(p_m, p_id, p_email, 'an')
  end;
$$;
revoke execute on function public._dispo_nachricht_beteiligt(jsonb, uuid, text, text) from public, anon, authenticated;

-- Die Liste, gesperrt für diese Transaktion (FOR UPDATE).
create or replace function public._dispo_nachrichten_lesen()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare v text;
begin
  select a.value into v from public.app_state a where a.key = 'state:dispomsgs' for update;
  if v is null or btrim(v) = '' then return '[]'::jsonb; end if;
  begin
    if jsonb_typeof(v::jsonb) = 'array' then return v::jsonb; end if;
  exception when others then null;
  end;
  raise exception 'state:dispomsgs : keine Liste' using errcode = '22023';
end;
$$;
revoke execute on function public._dispo_nachrichten_lesen() from public, anon, authenticated;

create or replace function public._dispo_nachrichten_schreiben(p_liste jsonb)
returns bigint
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare v_ver bigint;
begin
  perform set_config('josan.dispomsgs_rpc', 'an', true);
  update public.app_state set value = p_liste::text, version = coalesce(version, 0) + 1, updated_at = now()
   where key = 'state:dispomsgs' returning version into v_ver;
  if not found then
    insert into public.app_state (key, value, version, updated_at) values ('state:dispomsgs', p_liste::text, 1, now())
      returning version into v_ver;
  end if;
  perform set_config('josan.dispomsgs_rpc', '', true);
  return v_ver;
end;
$$;
revoke execute on function public._dispo_nachrichten_schreiben(jsonb) from public, anon, authenticated;

-- ③ die Gesten -----------------------------------------------
create or replace function public.dispo_nachricht_senden(p_msg jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich    record;
  v_l    jsonb;
  v_id   text := btrim(coalesce(p_msg ->> 'id', ''));
  v_art  text := nullif(btrim(coalesce(p_msg ->> 'art', '')), '');
  v_m    jsonb;
begin
  select * into ich from public._dispo_nachricht_ich();
  if jsonb_typeof(p_msg) is distinct from 'object' then raise exception 'Nachricht fehlt' using errcode = '22023'; end if;
  if v_id = '' or length(v_id) > 120 then raise exception 'Nachricht ohne Id' using errcode = '22023'; end if;
  if v_art is not null and v_art not in ('nachricht', 'frage', 'aufgabe', 'empfehlung', 'verweis', 'erinnerung', 'audio') then
    raise exception 'Art nicht möglich (%)', v_art using errcode = '22023';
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
  -- Was der Server setzt, nie der Client : Absender, Vermerke, Reaktionen, Antwort, Aufgabe.
  v_m := (p_msg - 'from' - 'fromId' - 'fromName' - 'readBy' - 'gelesenAm' - 'zugestellt' - 'reaktionen' - 'antwort' - 'aufgabe')
      || jsonb_build_object('id', v_id, 'from', ich.o_email, 'fromId', ich.o_id::text, 'readBy', '[]'::jsonb, 'zugestellt', '{}'::jsonb)
      || case when ich.o_name is null then '{}'::jsonb   -- m-d : ein Name, der eine Adresse ist, wird nie fromName
              when strpos(ich.o_name, '@') > 0 then jsonb_build_object('fromName', public.dispo_anzeige_vorname(ich.o_name, ich.o_email))
              else jsonb_build_object('fromName', ich.o_name) end
      || case when coalesce(p_msg ->> 'ts', '') = '' then jsonb_build_object('ts', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')) else '{}'::jsonb end;
  perform public._dispo_nachrichten_schreiben(v_l || jsonb_build_array(v_m));
  return v_m;
end;
$$;
revoke execute on function public.dispo_nachricht_senden(jsonb) from public, anon;
grant execute on function public.dispo_nachricht_senden(jsonb) to authenticated, service_role;

create or replace function public.dispo_nachricht_vermerken(p_ids text[], p_was text)
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich    record;
  v_l    jsonb;
  v_neu  jsonb := '[]'::jsonb;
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
    v_neu := v_neu || jsonb_build_array(m);
  end loop;
  if v_n > 0 then perform public._dispo_nachrichten_schreiben(v_neu); end if;
  return v_n;
end;
$$;
revoke execute on function public.dispo_nachricht_vermerken(text[], text) from public, anon;
grant execute on function public.dispo_nachricht_vermerken(text[], text) to authenticated, service_role;

create or replace function public.dispo_nachricht_reagieren(p_id text, p_emoji text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich    record;
  v_l    jsonb;
  v_neu  jsonb := '[]'::jsonb;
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
    v_neu := v_neu || jsonb_build_array(m);
  end loop;
  if not v_da then raise exception 'Nachricht % unbekannt', p_id using errcode = '22023'; end if;
  perform public._dispo_nachrichten_schreiben(v_neu);
  return v_aus;
end;
$$;
revoke execute on function public.dispo_nachricht_reagieren(text, text) from public, anon;
grant execute on function public.dispo_nachricht_reagieren(text, text) to authenticated, service_role;

create or replace function public.dispo_nachricht_feld(p_id text, p_was text, p_wert text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich    record;
  v_l    jsonb;
  v_neu  jsonb := '[]'::jsonb;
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
    v_neu := v_neu || jsonb_build_array(m);
  end loop;
  if v_aus is null and not v_weg then raise exception 'Nachricht % unbekannt', p_id using errcode = '22023'; end if;
  perform public._dispo_nachrichten_schreiben(v_neu);
  return coalesce(v_aus, '{}'::jsonb);
end;
$$;
revoke execute on function public.dispo_nachricht_feld(text, text, text) from public, anon;
grant execute on function public.dispo_nachricht_feld(text, text, text) to authenticated, service_role;

-- ④ Lesen : nur wer das Recht der Nachrichten trägt (die 15 Dispo-Profile der Prod).
do $do$
begin
  if to_regclass('public.app_state_lesematrix') is null then
    raise notice '150400 : app_state_lesematrix fehlt in dieser Welt, Lesen unverändert';
    return;
  end if;
  insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz)
  values ('state:dispomsgs', 'schreiben.nachrichten', true, '150400 Dispo-Team : Direktnachrichten nur für die Disposition (MA, ohne Profil, deaktiviert lesen nicht).')
  on conflict (grundschluessel) do update set permission = excluded.permission, scharf = true, notiz = excluded.notiz;
end
$do$;

-- ④bis MJ-D : die Schreibmatrix folgt dem Code — torWache("nachrichten")
-- (nachrichtenRepository.js, Port h2-bis) schreibt state:dispomsgs unter dem
-- Bereich « nachrichten ». Ohne Wirkung auf die Wache (trg_00 schließt vorher).
insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
  ('state:dispomsgs', 'nachrichten')
on conflict (grundschluessel, bereich) do nothing;
do $do$
begin
  if to_regclass('public.app_state_bereich_standard') is not null then
    -- roles.js SCHREIB_BEREICHE.nachrichten.standard = ALLE_PROFILE
    insert into public.app_state_bereich_standard (bereich, drole)
    select 'nachrichten', d from unnest(array['master', 'chefin', 'einsatzleiter', 'teamleiter', 'verwaltung', 'lohn', 'lnb',
      'kraftstoff', 'fuhrpark', 'statistiker', 'projektmanager', 'unterkunft', 'fahrgemeinschaft', 'material', 'qm']) d
    on conflict do nothing;
  end if;
end
$do$;

-- ⑤ m3 : kein Lesen für ein Testkonto ------------------------------
create or replace function public._dispo_dispomsgs_testkonto_zu(p_key text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.app_state_grundschluessel(p_key) = 'state:dispomsgs'
     and exists (select 1 from public.profiles p where p.id = auth.uid() and public.ist_testkonto(p.email));
$$;
revoke all on function public._dispo_dispomsgs_testkonto_zu(text) from public, anon, authenticated;
grant execute on function public._dispo_dispomsgs_testkonto_zu(text) to service_role;

do $do$
declare
  v_alt text := (select prosrc from pg_proc where oid = to_regprocedure('public.app_state_lese_urteil(text)'));
begin
  if v_alt is null then
    raise notice '150400 : app_state_lese_urteil fehlt in dieser Welt, Testkonto-Lesen unverändert';
    return;
  end if;
  if position('_dispo_dispomsgs_testkonto_zu' in v_alt) > 0 then return; end if;   -- wiederholbar
  execute format($fn$
create or replace function public.app_state_lese_urteil(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $body$
  select case when public._dispo_dispomsgs_testkonto_zu(p_key) then false
  else (%s
  ) end;
$body$
$fn$, regexp_replace(v_alt, ';\s*$', ''));
end
$do$;
