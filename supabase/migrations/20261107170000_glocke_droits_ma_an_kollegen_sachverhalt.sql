-- =============================================================================
--  07.11.2026 · LOT « glocke-droits » (LAUF 4, B.glocke) — AUDIT NOTIFICATIONS
--  A1 (Majeur DROITS) : EIN SALARIÉ SCHREIBT EINEM KOLLEGEN NUR, WAS DER
--  SERVER AUS EINEM SACHVERHALT BELEGT — UND DER SERVER SCHREIBT DEN TEXT.
--
--  BEFUND (C.aud-notif). `glocke_senden` (zuletzt 20261106140200) liess eine
--  Mitarbeiter-Sitzung, die die RPC direkt ruft, an JEDEN `ma:<Kennung>`
--  schreiben — Typ, Titel, Text, Ziel frei, `kritisch` inklusive — ausser den
--  Typen `mitteilung` und `anschlag`. Folge : eine Zeile in `notifications`
--  und ein Push auf das Telefon des Kollegen. Gegen QCM E1 ① : « Salarié
--  seulement vers la Dispo et vers lui-même ».
--
--  ENTSCHEID A (06.11, an B.glocke) : `ma:<x>` nur für einen Sachverhalt,
--  den der SERVER prüft (ein laufender Tausch mit x, dieselbe
--  Fahrgemeinschaft) ; Titel und Text vom Server ; Priorität gedeckelt ;
--  ma_notfall nur an den Sakra (und die Dispo).
--
--  GEMESSEN, WER HEUTE AN EINEN KOLLEGEN SCHICKT (06.11) : die Suite von 9
--  Modulen (562 Dateien, 5905 Tests) mit einer Zählung in der Tür des
--  Clients (absender.js · zielFehler, nicht eingecheckt) und ein grep der
--  125 Stellen `an: "ma:" + …` in src/**. Vier Familien, alle von der App :
--    · Schichttausch — tausch_anfrage, tausch_kollege, tausch_zurueckgezogen
--      (antraege/repository.js:443, 483, 1089, 1425) ;
--    · Fahrgemeinschaft — fahrgemeinschaft_bestaetigt, _geaendert,
--      _bestaetigung_aufgehoben, _fahrer_ausgefallen, _empfang
--      (fahrgemeinschaft/repository.js:636, 640, 1268, 1478, 1716, 1769, 1777) ;
--    · der private Chat-Faden — chat_nachricht (chat/repository.js:1048) ;
--    · der Notfall an den Sakra — ma_notfall (maMeldung.js:43).
--  Alle übrigen Stellen schreibt ein Büro-Profil.
--
--  WIE DER SERVER PRÜFT (glocke_kollegen_sachverhalt, unten) — gelesen wird
--  der KV, der Schreibweg und Quelle dieser Bereiche ist (20261031092100) :
--   ① Tausch : der Antrag hinter der Kennung `tausch-<art>:<antragId>` in
--     state:sonstige_antraege, typ tausch, die beiden Parteien in der
--     richtigen Richtung ; Anfrage nur im Status `kollege`, Rückzug nur
--     `entfallen`.
--   ② Fahrgemeinschaft : beide stehen in DERSELBEN (Fahrer, Mitfahrer,
--     Mitglieder ; state:fahrgemeinschaften und state:fahrgemeinschaft) ;
--     nennt die Kennung eine FG (`fg-…:<fgId>:…`), dann in dieser. Der
--     abgelöste Fahrer (fg-fahrer-abgeloest:<fg>:<x>) : der NEUE Fahrer schickt.
--   ③ Notfall : x ist Sakra (Code 150/175, Haupt- oder Zweitfunktion) in
--     dem Kasten, in dem der Melder heute (oder in der Nacht von gestern)
--     steht — plan:week:<tag>, nach Kennung (U0.1 / W1 ; eine Woche ohne
--     Kennungen trägt keinen Sakra-Ruf, die Einsatzleitung bekommt den Notfall
--     unverändert, maMeldung.js schickt sie in einem EIGENEN Lot).
--   ④ privater Chat (nicht in der Liste von A, ENTSCHIEDEN von B.glocke : der
--     Faden zweier Mitarbeiter derselben Schicht ist ein Sachverhalt, den der
--     Server liest — Kennung `chat:d_s_<woche>_b<k>_t<tag>_…:ma:<x>` —, und
--     ohne ihn verlöre der Kollege die Glocke des Fadens STUMM ; par analogie
--     avec la Fahrgemeinschaft) : beide stehen in dieser Schicht ; der Inhalt
--     reist nicht in der Glocke.
--  Titel und Text verfasst der Server aus dem Sachverhalt ; die Priorität ist
--  die des Sachverhalts (höchstens `wichtig`, `kritisch` nur der Notfall) ;
--  das Ziel sagt der Typ. Der Notfall behält die Nachricht des Melders (sie
--  IST der Notfall, Ort und Lage), der Server stellt den Namen davor.
--
--  WAS SICH NICHT ÄNDERT : die Dispo, `dispo:<drole>`, die eigene Adresse,
--  alle Büro-Profile, `mitteilung`/`anschlag` (fallen ohnehin, kein Sachverhalt).
--
--  Neue Funktionen : glocke_planzelle_person, glocke_planzelle_sakra,
--  glocke_plan_steht, glocke_kollegen_sachverhalt — intern, keinem
--  authenticated gegeben. glocke_senden : gleiche Signatur, `create or
--  replace` (Rechte bleiben). Keine Spalte, keine Daten. Wiederholbar.
--
--  ROLLBACK : die Fassung aus 20261106140200 (Zeilen 52-291) neu einspielen ;
--  die vier Helfer dürfen bleiben (niemand ruft sie dann).
--
--  Bänke : src/__tests__/glocke-droits/a1-glocke-ma-an-kollegen-pglite.test.js
--  (die Bank von C) und a1-glocke-legitime-aufrufer-pglite.test.js (je
--  Familie : mit Sachverhalt durch, ohne verweigert).
-- =============================================================================

-- ① HELFER (intern, kein authenticated) ------------------------------------

-- Die Kennung (Stammdaten-Schlüssel) der WIRKLICHEN Person einer Planzelle
-- (packWeek : p[zeile][tag] = [funktion, gemeldet, abgerechnet, auto, maId,
-- abMaId, zweitfunktion]) — dieselbe Regel wie woche.js#effektiveZelle :
-- abgerechnet vor gemeldet.
create or replace function public.glocke_planzelle_person(p_z jsonb)
returns text
language sql immutable
set search_path = ''
as $$
  select case
    when jsonb_typeof(p_z) <> 'array' then null
    when nullif(btrim(coalesce(p_z ->> 2, '')), '') is not null then nullif(btrim(coalesce(p_z ->> 5, '')), '')
    when nullif(btrim(coalesce(p_z ->> 1, '')), '') is not null then nullif(btrim(coalesce(p_z ->> 4, '')), '')
  end
$$;

-- Sakra = Funktionscode 150 oder 175 (lohn.js#isSakraFn), Haupt- ODER
-- Zweitfunktion ; die alten Schreibweisen aus funktionen.js#ALTE_SCHREIBWEISEN.
create or replace function public.glocke_planzelle_sakra(p_z jsonb)
returns boolean
language sql immutable
set search_path = ''
as $$
  select jsonb_typeof(p_z) = 'array' and exists (
    select 1 from unnest(array[upper(btrim(coalesce(p_z ->> 0, ''))), upper(btrim(coalesce(p_z ->> 6, '')))]) f
     where f ~ '^(150|175)([^0-9]|$)' or f in ('SA', 'SAKRA', 'SA W', 'SAW', 'SA-UV', 'SAUV'))
$$;

-- Steht einer der Kennungen `p_ids` in Kasten `p_bi`, Tag `p_d` der Woche ?
-- Mit `p_sakra` : als Sakra.
create or replace function public.glocke_plan_steht(p_week jsonb, p_bi int, p_d int, p_ids text[], p_sakra boolean)
returns boolean
language sql immutable
set search_path = ''
as $$
  select exists (
    select 1 from jsonb_array_elements(case when jsonb_typeof(p_week -> 'blocks' -> p_bi -> 'p') = 'array'
                                            then p_week -> 'blocks' -> p_bi -> 'p' else '[]'::jsonb end) zeile
     where jsonb_typeof(zeile) = 'array'
       and public.glocke_planzelle_person(zeile -> p_d) = any (p_ids)
       and (not p_sakra or public.glocke_planzelle_sakra(zeile -> p_d)))
$$;

-- DER SACHVERHALT ZWISCHEN ZWEI MITARBEITERN, VOM SERVER GELESEN.
-- `p_eigene` : die Stammdaten-Schlüssel des Absenders ; `p_x` : der des
-- Empfängers. Rückgabe : { titel, text, prioritaet, ziel } — vom Server
-- verfasst —, oder NULL : kein Sachverhalt, kein Versand.
create or replace function public.glocke_kollegen_sachverhalt(p_typ text, p_quelle text, p_text text,
                                                             p_eigene text[], p_x text)
returns jsonb
language plpgsql stable
security definer set search_path = ''
as $$
declare
  v_ich     text;      -- der Name des Absenders (Stammdaten), für die Texte
  v_id      text;
  v_a       jsonb;
  v_fg      jsonb;
  v_teil    text[];
  v_heute   date := (now() at time zone 'Europe/Berlin')::date;
  v_w       record;
  v_wj      jsonb;
  v_mo      date;
  v_tag     date;
  v_d       int;
  v_bi      int;
  v_m       text[];
begin
  if p_x is null or p_x = '' or p_x = any (p_eigene) then return null; end if;
  select m.name into v_ich from public.mitarbeiter m
   where m.source_key = any (p_eigene) and m.deleted_at is null limit 1;
  v_ich := coalesce(nullif(btrim(v_ich), ''), 'Ein Kollege');

  -- ① SCHICHTTAUSCH — der Antrag in state:sonstige_antraege (antraege/repository.js)
  if p_typ in ('tausch_anfrage', 'tausch_kollege', 'tausch_zurueckgezogen') then
    v_id := substring(p_quelle from '^tausch-(?:anfrage|kollege|zurueckgezogen):(.+)$');
    if v_id is null then return null; end if;
    select e into v_a from jsonb_array_elements(
      coalesce(public.kv_json('state:sonstige_antraege') -> 'antraege', '[]'::jsonb)) e
     where e ->> 'id' = v_id and e ->> 'typ' = 'tausch'
       and coalesce((e ->> 'geloescht')::text, 'false') not in ('true')
     limit 1;
    if v_a is null then return null; end if;
    if p_typ = 'tausch_anfrage' then
      if not (v_a ->> 'mitarbeiterId' = any (p_eigene) and v_a ->> 'zielMitarbeiterId' = p_x
              and v_a ->> 'status' = 'kollege') then return null; end if;
      return jsonb_build_object('titel', 'Schichttausch — deine Zusage fehlt',
        'text', coalesce(nullif(btrim(v_a ->> 'name'), ''), v_ich) || ' möchte mit dir tauschen'
                || coalesce(' · ' || nullif(btrim(v_a #>> '{schichtRef,label}'), ''), ''),
        'prioritaet', 'wichtig', 'ziel', jsonb_build_object('tab', 'antr'));
    elsif p_typ = 'tausch_zurueckgezogen' then
      if not (v_a ->> 'mitarbeiterId' = any (p_eigene) and v_a ->> 'zielMitarbeiterId' = p_x
              and v_a ->> 'status' = 'entfallen') then return null; end if;
      return jsonb_build_object('titel', 'Schichttausch zurückgezogen',
        'text', coalesce(nullif(btrim(v_a ->> 'name'), ''), v_ich) || ' hat die Anfrage zurückgezogen',
        'prioritaet', 'info', 'ziel', jsonb_build_object('tab', 'antr'));
    else
      if not (v_a ->> 'zielMitarbeiterId' = any (p_eigene) and v_a ->> 'mitarbeiterId' = p_x) then return null; end if;
      return jsonb_build_object(
        'titel', case v_a ->> 'kollegeAntwort' when 'ja' then 'Dein Kollege sagt zu'
                                                when 'nein' then 'Dein Kollege sagt ab'
                                                else 'Antwort deines Kollegen zurückgenommen' end,
        'text', coalesce('Begründung: ' || nullif(btrim(v_a ->> 'kollegeGrund'), ''), ''),
        'prioritaet', case when v_a ->> 'kollegeAntwort' = 'ja' then 'info' else 'wichtig' end,
        'ziel', jsonb_build_object('tab', 'antr'));
    end if;
  end if;

  -- ② FAHRGEMEINSCHAFT — beide in DERSELBEN (state:fahrgemeinschaften,
  --    state:fahrgemeinschaft) ; nennt die Kennung eine FG, dann diese.
  if p_typ in ('fahrgemeinschaft_bestaetigt', 'fahrgemeinschaft_geaendert',
               'fahrgemeinschaft_bestaetigung_aufgehoben', 'fahrgemeinschaft_fahrer_ausgefallen',
               'fahrgemeinschaft_empfang') then
    for v_fg in
      select e from jsonb_array_elements(
               coalesce(public.kv_json('state:fahrgemeinschaften') -> 'fahrgemeinschaften', '[]'::jsonb)
            || coalesce(public.kv_json('state:fahrgemeinschaft') -> 'fahrten', '[]'::jsonb)) e
       where jsonb_typeof(e) = 'object'
         and (p_quelle is null or p_quelle not like 'fg-%' or p_quelle like 'fg-%:' || (e ->> 'id') || ':%')
    loop
      select array_agg(distinct k) into v_teil from (
        select v_fg #>> '{fahrer,maId}' k
        union all select coalesce(m ->> 'maId', case when jsonb_typeof(m) = 'string' then m #>> '{}' end)
          from jsonb_array_elements(case when jsonb_typeof(v_fg -> 'mitfahrer') = 'array' then v_fg -> 'mitfahrer' else '[]'::jsonb end
                                 || case when jsonb_typeof(v_fg -> 'mitglieder') = 'array' then v_fg -> 'mitglieder' else '[]'::jsonb end) m
      ) t where k is not null and k <> '';
      -- der abgelöste Fahrer steht nicht mehr in der FG : seine Kennung nennt
      -- die FG und ihn (fg-fahrer-abgeloest:<fg>:<x>), der neue Fahrer schickt.
      if (p_x = any (coalesce(v_teil, '{}'))
          or (p_quelle = 'fg-fahrer-abgeloest:' || (v_fg ->> 'id') || ':' || p_x
              and v_fg #>> '{fahrer,maId}' = any (p_eigene)))
         and coalesce(v_teil, '{}') && p_eigene then
        return jsonb_build_object(
          'titel', case p_typ
                     when 'fahrgemeinschaft_bestaetigt' then 'Fahrgemeinschaft bestätigt'
                     when 'fahrgemeinschaft_geaendert' then 'Fahrgemeinschaft geändert'
                     when 'fahrgemeinschaft_bestaetigung_aufgehoben' then 'Fahrgemeinschaft: Bestätigung aufgehoben'
                     when 'fahrgemeinschaft_fahrer_ausgefallen' then 'Fahrgemeinschaft: Fahrer ausgefallen'
                     else 'Mitfahrer bestätigt' end,
          'text', v_ich || ' · ' || coalesce(nullif(btrim(v_fg ->> 'baustelle'), ''), 'Fahrgemeinschaft')
                  || coalesce(' am ' || nullif(btrim(v_fg ->> 'datum'), ''), ''),
          'prioritaet', case when p_typ = 'fahrgemeinschaft_empfang' then 'info' else 'wichtig' end,
          'ziel', jsonb_build_object('view', case when p_typ = 'fahrgemeinschaft_empfang'
                                                  then 'fahrgemeinschaft' else 'plan' end));
      end if;
    end loop;
    return null;
  end if;

  -- ③ NOTFALL — nur an den Sakra der Schicht, in der der Melder HEUTE (oder
  --    in der Nacht von gestern) steht. Die Nachricht ist der Notfall selbst :
  --    sie bleibt, der Server stellt den Namen davor (Sicherheit vor
  --    Einschränkung, Auflage zu E1).
  if p_typ = 'ma_notfall' then
    for v_w in
      select a.value from public.app_state a
       where a.key like 'plan:week:%' and a.value is not null
         and substring(a.value from '"monday":"([0-9]{4}-[0-9]{2}-[0-9]{2}T[^"]*)"') is not null
    loop
      begin
        v_mo := (substring(v_w.value from '"monday":"([0-9]{4}-[0-9]{2}-[0-9]{2}T[^"]*)"')::timestamptz
                 at time zone 'Europe/Berlin')::date;
      exception when others then continue;
      end;
      continue when v_mo is null or v_mo < v_heute - 7 or v_mo > v_heute;
      v_wj := v_w.value::jsonb;
      foreach v_tag in array array[v_heute, v_heute - 1] loop
        v_d := v_tag - v_mo;
        continue when v_d < 0 or v_d > 6;
        for v_bi in 0 .. greatest(jsonb_array_length(coalesce(v_wj -> 'blocks', '[]'::jsonb)) - 1, -1) loop
          if public.glocke_plan_steht(v_wj, v_bi, v_d, p_eigene, false)
             and public.glocke_plan_steht(v_wj, v_bi, v_d, array[p_x], true) then
            return jsonb_build_object('titel', '🚨 Notfall-Standort',
              'text', left(v_ich || ': ' || coalesce(nullif(btrim(p_text), ''), 'Notfall'), 500),
              'prioritaet', 'kritisch', 'ziel', jsonb_build_object('view', 'msgs'));
          end if;
        end loop;
      end loop;
    end loop;
    return null;
  end if;

  -- ④ PRIVATER CHAT-FADEN — `chat:d_s_<woche>_b<k>_t<tag>_<a>__<b>:<msg>:ma:<x>`
  --    (chat/logic.js#direktKonvId) : beide stehen in DIESER Schicht. Der
  --    Inhalt reist nicht in der Glocke — er steht im Faden.
  if p_typ = 'chat_nachricht' then
    v_m := regexp_match(p_quelle, '^chat:d_s_([a-z0-9-]+)_b([0-9]+)_t([0-6])_[^:]*:.*:ma:' || regexp_replace(p_x, '([^a-zA-Z0-9])', '\\\1', 'g') || '$');
    if v_m is null then return null; end if;
    select a.value::jsonb into v_wj from public.app_state a
     where a.key like 'plan:week:%' and a.value is not null
       and btrim(regexp_replace(lower(substr(a.key, 11)), '[^a-z0-9]+', '-', 'g'), '-') = v_m[1]
     limit 1;
    if v_wj is null
       or not public.glocke_plan_steht(v_wj, v_m[2]::int, v_m[3]::int, p_eigene, false)
       or not public.glocke_plan_steht(v_wj, v_m[2]::int, v_m[3]::int, array[p_x], false) then
      return null;
    end if;
    return jsonb_build_object('titel', 'Neue Nachricht: ' || v_ich,
      'text', v_ich || ' hat dir im Schicht-Chat geschrieben.',
      'prioritaet', 'wichtig', 'ziel', jsonb_build_object('tab', 'chat'));
  end if;

  return null;
end $$;

revoke all on function public.glocke_planzelle_person(jsonb) from public, anon, authenticated;
revoke all on function public.glocke_planzelle_sakra(jsonb) from public, anon, authenticated;
revoke all on function public.glocke_plan_steht(jsonb, int, int, text[], boolean) from public, anon, authenticated;
revoke all on function public.glocke_kollegen_sachverhalt(text, text, text, text[], text) from public, anon, authenticated;

create or replace function public.glocke_senden(p_liste jsonb)
returns jsonb
language plpgsql
security definer set search_path = ''
as $$
declare
  v_uid       uuid := auth.uid();
  v_rolle     text;
  v_n         jsonb;
  v_an        text;
  v_quelle    text;
  v_prio      text;
  v_titel     text;
  v_typ       text;    -- BLANC-O4-NOTIF-02 : hisses hors de l INSERT,
  v_text      text;    -- parce que l idempotence de sens les relit
  v_ziel      jsonb;
  v_daten     jsonb;
  v_deadline  timestamptz;
  v_emp       uuid;
  v_id        uuid;
  v_geschr    int := 0;
  v_zeilen    int := 0;
  -- ABW-PUSH-ZUSTELLUNG-01
  v_emp_n     int;            -- destinataires trouves pour CET avis
  v_vor       int;            -- lignes ecrites avant CET avis
  v_unver     int := 0;       -- avis reemis a l identique : ni ecrits, ni refuses
  v_ohne      text[] := '{}'; -- LES AVIS QUI N ONT TROUVE PERSONNE, nommes
  -- W2 27.10.2026 : « ma:<ref> » sans compte → dispo:verwaltung
  v_umleitung boolean;
  v_umgeleitet text[] := '{}';
  v_wer       text;
  v_an_orig   text;    -- l'adresse de l'émetteur, pour nommer un refus
  -- QCM 30.10.2026 · E1
  v_eigene    text[];         -- ① die eigenen Kanäle des Kontos
  v_ist_ma    boolean;        -- ① ein Salarié schickt, kein Büro-Profil
  v_besitzer  uuid;           -- ② wem die Zeile mit dieser quelle_id gehört
  v_fremd     boolean;        -- ② diese Glocke gehört einem anderen Absender
  v_fremde    text[] := '{}'; -- ② die Kennungen, die stehen geblieben sind
  -- 06.11.2026 · anrufen (B)
  v_anruf_ma  text;           -- der Melder (sein Stammdaten-Schlüssel), vom Server bestimmt, nie aus dem Payload
  -- 07.11.2026 · glocke-droits (A1, Entscheid A)
  v_eigene_ids text[];        -- die eigenen Stammdaten-Schlüssel (aus v_eigene, 'ma:<id>')
  v_kollege   boolean;        -- ein Salarié schreibt an ma:<einen ANDEREN>
  v_sv        jsonb;          -- der vom Server gelesene Sachverhalt und seine Glocke
begin
  if v_uid is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if p_liste is null or jsonb_typeof(p_liste) <> 'array' then
    raise exception 'Liste fehlt' using errcode = '22023';
  end if;
  select role into v_rolle from public.profiles where id = v_uid and aktiv;
  if v_rolle is null then
    raise exception 'Kein aktives Profil' using errcode = '42501';
  end if;
  v_ist_ma := v_rolle = 'mitarbeiter';
  if v_ist_ma then
    v_eigene := public.glocke_profile_des_kontos(v_uid);
    select coalesce(array_agg(substr(e, 4)), '{}') into v_eigene_ids
      from unnest(coalesce(v_eigene, '{}'::text[])) e where e like 'ma:_%' and e <> 'ma:*';
    select nullif(btrim(m.source_key), '') into v_anruf_ma
      from public.mitarbeiter m
     where m.id = public.eigene_mitarbeiter_id() and m.deleted_at is null;
  end if;
  perform set_config('josan.intern', 'on', true);

  for v_n in select value from jsonb_array_elements(p_liste) loop
    if jsonb_typeof(v_n) <> 'object' then continue; end if;
    v_an := btrim(coalesce(v_n ->> 'an', ''));
    if v_an = '' then continue; end if;
    v_an_orig := v_an;
    -- la diffusion à TOUS les salariés reste à la Disposition (même règle que notify)
    if v_an = 'ma:*' and v_rolle <> 'disposition' then
      raise exception 'Keine Berechtigung' using errcode = '42501';
    end if;
    v_typ   := left(coalesce(nullif(btrim(coalesce(v_n ->> 'typ', '')), ''), 'nachricht'), 60);
    -- QCM 30.10.2026 · E1 ① — gemessen umgesetzt (siehe Kopf). VERBOTEN ist,
    -- was der Entscheid als Gefahr nennt und was zählbar ist: die Kontoform,
    -- eine unbekannte Adressform, und eine SELBST VERFASSTE Glocke an einen
    -- fremden Mann. Der Rundruf `ma:*` ist einem Salarié schon oben verwehrt.
    -- ERLAUBT bleibt, was die APP aus einem Sachverhalt adressiert — der
    -- Schichttausch an den genannten Kollegen (antraege/repository.js:407)
    -- und die Fahrgemeinschaft an ihre Besatzung (fahrgemeinschaft/
    -- repository.js:636, 640, 1229). Beides hat der Inhaber selbst bestellt,
    -- beides liefe sonst in einen Refus, den `melde()` in die Konsole
    -- verschluckt: der Fahrer erführe nie, dass sein Mitfahrer abgesagt hat.
    -- Das Gewicht des Entscheids trägt « pas d'écrasement entre expéditeurs »
    -- — die Besitzprüfung ② weiter unten. Die Notfall-Glocke steht mit ihrem
    -- Namen da, wie die Auflage es verlangt.
    -- 07.11.2026 · glocke-droits (A1, Entscheid A) — an ma:<einen ANDEREN>
    -- nur mit einem Sachverhalt, den der SERVER liest
    -- (glocke_kollegen_sachverhalt) ; sonst laut verweigert.
    v_kollege := v_ist_ma
       and v_an like 'ma:_%' and v_an <> 'ma:*'
       and not (v_an = any (coalesce(v_eigene, '{}'::text[])));
    v_sv := null;
    if v_kollege then
      v_sv := public.glocke_kollegen_sachverhalt(v_typ,
                nullif(left(btrim(coalesce(v_n ->> 'id', '')), 160), ''),
                v_n ->> 'text', v_eigene_ids, substr(v_an, 4));
    end if;
    if v_ist_ma
       and v_an <> 'dispo'
       and v_an not like 'dispo:_%'
       and not (v_an = any (coalesce(v_eigene, '{}'::text[])))
       and (v_an like 'konto:%'
            or v_an not like 'ma:_%'
            or v_sv is null)
    then
      raise exception 'Keine Berechtigung: ein Mitarbeiter schickt eine Glocke an die Disposition, an sich selbst oder an den, den der Sachverhalt nennt (% / %)', v_an, v_typ
        using errcode = '42501';
    end if;
    v_quelle := nullif(left(btrim(coalesce(v_n ->> 'id', '')), 160), '');
    -- BLANC-O4-NOTIF-02 : plus de clef INVENTEE. `quelle_id` reste NULL, et le
    -- `on conflict ... where quelle_id is not null` plus bas l ignore alors
    -- correctement — c est ce pour quoi il a ete ecrit partiel.
    v_prio := case lower(btrim(coalesce(v_n ->> 'prioritaet', '')))
                when 'kritisch' then 'kritisch'
                when 'wichtig' then 'wichtig'
                when 'hoch' then 'wichtig'      -- n°344 : « hoch » est entendu comme « wichtig »
                else 'info' end;
    v_titel := left(coalesce(nullif(btrim(coalesce(v_n ->> 'titel', '')), ''), 'Benachrichtigung'), 200);
    v_text  := nullif(left(coalesce(v_n ->> 'text', ''), 2000), '');
    v_ziel  := case when jsonb_typeof(v_n -> 'ziel') = 'object' then v_n -> 'ziel' end;
    -- 07.11.2026 · glocke-droits (A1, Entscheid A) — an einen Kollegen
    -- verfasst der SERVER Titel, Text, Priorität und Ziel.
    if v_sv is not null then
      v_titel := v_sv ->> 'titel';
      v_text  := nullif(v_sv ->> 'text', '');
      v_prio  := v_sv ->> 'prioritaet';
      v_ziel  := v_sv -> 'ziel';
    end if;
    begin
      v_deadline := nullif(v_n ->> 'deadline', '')::timestamptz;
    exception when others then v_deadline := null;
    end;
    -- tout ce que la table ne nomme pas voyage dans `daten`
    v_daten := v_n - 'id' - 'an' - 'typ' - 'prioritaet' - 'titel' - 'text' - 'ziel' - 'deadline'
                   - 'created_at' - 'gelesen_am' - 'bestaetigt_am' - 'abgelehnt_am' - 'ablehnung_grund'
                   -- 06.11.2026 · anrufen (B) : wen die Dispo anruft, sagt NIE der Payload
                   - 'anrufen' - 'anrufen_ma';
    if v_anruf_ma is not null and v_typ in ('ma_notfall', 'ma_problem', 'ma_absage') then
      v_daten := v_daten || jsonb_build_object('anrufen_ma', v_anruf_ma);
    end if;
    if v_daten = '{}'::jsonb then v_daten := null; end if;

    v_emp_n := 0;
    v_vor := v_zeilen;
    v_umleitung := false;
    v_fremd := false;
    <<zustellung>>
    loop
    for v_emp in select public.glocke_empfaenger(v_an) loop
      v_emp_n := v_emp_n + 1;
      v_id := null;
      -- BLANC-O4-NOTIF-02 — SANS CLEF, L IDEMPOTENCE PORTE SUR LE SENS.
      -- La meme regle que `notification_upsert` (20261023000000) : un avis
      -- identique, NON LU et NON RETIRE, absorbe la reemission. Etroite a
      -- dessein : un avis deja lu ou retire DOIT pouvoir revenir, sinon
      -- l idempotence deviendrait un baillon.
      if v_quelle is null then
        perform 1 from public.notifications x
         where x.empfaenger_id = v_emp
           and x.quelle_id is null
           and x.typ = v_typ
           and x.titel = v_titel
           and x.text is not distinct from v_text
           and x.ziel is not distinct from v_ziel
           and x.gelesen_am is null
           and x.zurueckgezogen_am is null;
        if found then continue; end if;
      end if;
      -- QCM 30.10.2026 · E1 ② — « pas d'écrasement entre expéditeurs ».
      -- Vor dem Schreiben: wem gehört die Zeile mit dieser Kennung? Einem
      -- anderen Konto, und einer der beiden ist ein Mitarbeiter → sie bleibt
      -- stehen, und ihre Kennung wird im Ergebnis genannt.
      if v_quelle is not null then
        select x.absender_id into v_besitzer from public.notifications x
         where x.empfaenger_id = v_emp and x.quelle_id = v_quelle;
        if v_besitzer is not null and v_besitzer <> v_uid
           and (v_ist_ma or exists (select 1 from public.profiles p
                                     where p.id = v_besitzer and p.role = 'mitarbeiter'))
        then
          v_fremd := true;
          continue;
        end if;
      end if;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, deadline, daten, quelle_id, absender_id)
      values (v_emp, v_an, v_typ,
              v_prio::public.notification_prioritaet, v_titel, v_text, v_ziel,
              v_deadline, v_daten, v_quelle, v_uid)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null
      do update set
        an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
        titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
        deadline = excluded.deadline, daten = excluded.daten, absender_id = excluded.absender_id,
        -- un avis CHANGÉ repart : non lu, non accusé, non refusé, né maintenant
        created_at = now(), gelesen_am = null, bestaetigt_am = null,
        abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
        push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
        push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
      where (n.typ, n.prioritaet, n.titel, n.text, n.ziel, n.daten, n.deadline)
            is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text,
                              excluded.ziel, excluded.daten, excluded.deadline)
         or n.zurueckgezogen_am is not null
      returning n.id into v_id;
      if v_id is not null then v_zeilen := v_zeilen + 1; end if;
    end loop;
    -- W2 27.10.2026 — UN AVIS À UN HOMME SANS COMPTE VA À LA DISPOSITION.
    -- (décision du propriétaire, proposition KV-PLAN.md) Avant : la ligne
    -- n'existait pas, personne ne lisait l'avis (Production : 20 avis du KV
    -- sans destinataire). Maintenant : une seule déviation, vers
    -- dispo:verwaltung, le nom de l'homme et « ohne App-Konto » devant le
    -- texte, un lien vers les documents, la provenance dans `daten`.
    -- `quelle_id` ne change pas : la parité et le retrait le retrouvent.
    -- SAUF dokument_ablauf : le bureau reçoit déjà SA cloche du même document
    -- (dok-ablauf:<id>, même lot) — la dévier ferait un jumeau.
    exit zustellung when v_emp_n > 0 or v_umleitung
      or v_an not like 'ma:%' or v_an = 'ma:*' or v_typ = 'dokument_ablauf';
    v_umleitung := true;
    select m.name into v_wer from public.mitarbeiter m
     where m.id = public.ma_von_source(substr(v_an, 4)) and m.deleted_at is null;
    v_daten := coalesce(v_daten, '{}'::jsonb) || jsonb_build_object('umgeleitet_von', v_an, 'ohne_konto', true);
    v_text := left(coalesce(nullif(v_wer, ''), substr(v_an, 4)) || ' · ohne App-Konto — ' || coalesce(v_text, v_titel), 2000);
    v_ziel := jsonb_build_object('view', 'dokumente');
    v_an := 'dispo:verwaltung';
    end loop zustellung;
    if v_umleitung and v_emp_n > 0 then
      v_umgeleitet := v_umgeleitet || coalesce(v_quelle, v_an_orig || ' · ' || v_titel);
    end if;
    -- QCM 30.10.2026 · E1 ② — was stehen geblieben ist, wird genannt.
    if v_fremd then
      v_fremde := v_fremde || coalesce(v_quelle, v_an_orig || ' · ' || v_titel);
    end if;
    -- ABW-PUSH-ZUSTELLUNG-01 — LES TROIS SORTS D UN AVIS, DISTINGUES.
    -- Avant : « v_geschr := v_geschr + 1 » etait ici, HORS de la boucle des
    -- destinataires, donc il comptait les avis VUS — ecrits ou non. Un lot de
    -- sept avis dont aucun ne trouvait personne rendait « geschrieben: 7 »
    -- pour zero ligne en table : une CONFIRMATION FAUSSE. Le commentaire du
    -- §③ promet pourtant « avis ECRITS OU CHANGES ».
    if v_emp_n = 0 then
      -- BLANC-O4-NOTIF-02 : sans clef, le refus se nomme par CE QU ON LIT —
      -- l adresse refusee et le titre. Un `nx-<uuid>` invente parlait, mais
      -- dans une langue que personne ne comprend, et un refus illisible est a
      -- peine mieux qu un refus muet.
      v_ohne := v_ohne || coalesce(v_quelle, v_an_orig || ' · ' || v_titel);
    elsif v_zeilen > v_vor then
      v_geschr := v_geschr + 1;          -- ecrit ou change : ce que le nom dit
    else
      v_unver := v_unver + 1;            -- reemis a l identique : voulu, et dit
    end if;
  end loop;

  perform set_config('josan.intern', '', true);
  -- `geschrieben` et `empfaenger` gardent leur nom ET leur sens ; deux champs
  -- s ajoutent, donc aucun lecteur existant ne change de comportement.
  return jsonb_build_object(
    'geschrieben',   v_geschr,
    'empfaenger',    v_zeilen,
    'unveraendert',  v_unver,
    'ohne_empfaenger', to_jsonb(v_ohne),
    'umgeleitet',    to_jsonb(v_umgeleitet),
    'fremder_absender', to_jsonb(v_fremde));
end $$;
