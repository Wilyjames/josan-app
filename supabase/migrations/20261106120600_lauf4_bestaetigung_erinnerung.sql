-- =============================================================================
-- LAUF 4 · ma-erreichbarkeit · D4 (06.11.2026) — DER ERINNERUNGS-LAUF DER
-- SCHICHT-BESTÄTIGUNG LIEST DIE ECHTEN DATEN.
-- =============================================================================
-- BEFUND (Prod, lesend, 06.11) : deadline_bestaetigung_h und
--  erinnerung_stufen_intervall_h werden nur auf der Tabelle zuweisungen
--  gelesen (erinnerungen_verarbeiten, 20260717100002) — die Prod schreibt sie
--  nicht (0 Zeilen) ; state:erinner = 0 Erinnerungen. Die Bestätigung lebt in
--  state:conf2 (pro Schicht), das Senden in state:wa (pro Woche und Person),
--  der Plan in plan_wochen / plan_bloecke / schichten / schicht_zeilen
--  (read_from.planung = tables). Median Senden → Bestätigung : 36,8 h.
--
-- DER LAUF — bestaetigung_erinnern(p_jetzt) : für jede Person mit Sendezeit
--  (state:wa, Schlüssel <tag>_<namens_schluessel(name)>) und mindestens EINER
--  Schicht, die noch NICHT BEGONNEN hat (Datum + Beginn der Uhrzeit, Berlin)
--  und weder bestätigt noch abgelehnt ist (bestaetigung_offen) :
--  STUFEN IN BERLINER KALENDERTAGEN (Entscheid der Koordination, Tour 2 — der
--  Takt läuft nur 06:23 UTC ; in Stunden übersprang ein Senden nach 07:23 die
--  Stufe 1) : Stufe 1 ab dem Tag J+1 des Sendens, Stufe 2 ab J+3.
--  Kennung bestaetigung-erinnerung:<tag>:<maId>:<stufe>, an « ma:<maId> ».
--  TEXT UND DATEN SIND JE STUFE FEST (keine Anzahl) : e6_glocke_setzen findet
--  am Folgetag dieselbe Zeile und schreibt NICHTS (sonst created_at = now,
--  gelesen_am = null, Push erneut — Relecture B : 80 MA, erinnert 30 am Folgetag).
--  Höchstens zwei Stufen ; Stufe 2 zieht Stufe 1 zurück (eine offene Glocke).
--  Alles beantwortet, alle Schichten begonnen, oder NEU gesendet (Sendezeit
--  nach der Erinnerung) → Erinnerungen zurückgezogen (nicht gelöscht).
--  deadline_bestaetigung_h / erinnerung_stufen_intervall_h : von diesem Lauf
--  NICHT gelesen (Tage statt Stunden, s. oben).
--  NIE NACHTS : außerhalb 07:00–20:59 Berlin läuft nichts (lauf = nacht) ; der
--  Takt ist ohnehin ma-fristen-glocken (23 6 * * * UTC = 07:23/08:23 Berlin).
--
-- WAS ALS SCHICHT ZÄHLT (die Regeln des Clients, lib/woche.js) : ein Tag mit
--  Uhrzeit, Kunde oder A-Nummer (tagGeplant), nicht « Storniert » und nicht
--  « Ausfallschicht … » (lib/woche.js:1102) ; die Person ist die EFFEKTIVE
--  (abgerechnet als, sonst gemeldet als — effektiveZelle) mit ihrer maId
--  (Zelle Index 5 bzw. 4) ; ohne maId : mitarbeiter über namens_schluessel.
--  BEANTWORTET : conf2[<wk>].schichten[b<bi>:t<d>:p<pi>].st ∈ {bestaetigt,
--  abgelehnt} ; oder — nur wenn conf2 keine Woche für die Person hat — die
--  alte Wochen-Bestätigung state:conf[<wk>] (Text « ts|quelle », leseLegacyConf).
--
-- QUELLEN : app_state state:wa, state:conf2, state:conf (wie 20261105040200 /
--  050100 state:dokumente lesen) — SECURITY DEFINER : die Lese-Projektion der
--  MA (droits-fuites, 20261106120000) betrifft diesen Lauf nicht.
--  state:wa ODER state:conf2 fehlt oder unlesbar → nichts (n°266 ; ohne conf2
--  wäre jede Schicht « offen » und JEDER würde erinnert), aber NIE still :
--  event_log-Eintrag « bestaetigung_erinnerung.quelle_unlesbar » und Zähler
--  der letzten 7 Tage. state:conf (alt) fehlt → '{}' (er kann nur entlasten).
--  \u0000 in einem freien Text (z. B. Ablehnungsgrund) : vor dem Cast entfernt
--  (jsonb trägt kein \u0000 und würfe den ganzen Lauf um, vgl. 20261031124000) —
--  Tour 3 (R5) : NUR die echte Escape-Sequenz (vor ihr eine GERADE Zahl von
--  Backslashes) ; ein getipptes « C:\u0000 » (im JSON « C:\\u0000 ») bleibt Text.
-- PERSON (Tour 3, R3/R4) : eine Glocke je (Woche, maId) — zwei Homonyme mit
--  demselben wk bekommen je ihre ; ein maId unter zwei Zellnamen bekommt EINE,
--  ihre Stufe zählt ab dem ERSTEN Senden unter allen ihren Zellnamen ; ohne
--  maId : je wk (wie bisher, ohne Glocke).
-- Notschalter ohne DDL : read_from["bestaetigung:erinnerung_server"] = "aus".
--
-- NICHT GEÄNDERT : erinnerungen_verarbeiten, die Tabelle zuweisungen, der
--  Client, glocke_senden, e6_glocke_setzen, der Takt (pg_cron
--  « ma-fristen-glocken »), kein Recht, keine Policy, KEINE Leserechte der MA.
--
-- ROLLBACK :
--   20261105050100 (Abschnitt ma_fristen_glocken) erneut ausführen ;
--   drop function if exists public.bestaetigung_erinnern(timestamptz);
--   drop function if exists public.bestaetigung_offen(timestamptz, jsonb, jsonb, jsonb, jsonb, jsonb);
-- Bank : src/__tests__/ma-erreichbarkeit/d4-bestaetigung-erinnerung-pglite.test.js
-- =============================================================================

-- ---------------------------------------------------------------------------
-- ① EINE Regel für « offen » : Erinnern UND Zurückziehen lesen dieselbe.
-- ---------------------------------------------------------------------------
drop function if exists public.bestaetigung_offen(timestamptz, jsonb, jsonb, jsonb);   -- Tour 3 : neue Spalte erst_gesendet
drop function if exists public.bestaetigung_offen(timestamptz, jsonb, jsonb, jsonb, jsonb, jsonb);   -- Tour 4 : Abwesenheiten
-- Tour 4 (P2) : OFFEN heißt auch « nicht durch eine GENEHMIGTE Abwesenheit gedeckt » —
--  dieselbe Regel wie der Client (src/modules/abwesenheit/deckung.js,
--  deckendeAbwesenheit) : Urlaub/Krank/abwesend, status « genehmigt », nicht
--  gelöscht, Tag zwischen von und bis ; die Person über mitarbeiterId (gegen die
--  maId der ZELLE), sonst über den Namen ; ein Urlaub, zu dem die Einsatzleitung
--  befragt wurde (urlaubFreigaben[id]) und NICHT « freigegeben » hat, deckt
--  nicht. Im Zweifel (unlesbares Datum, fehlende Quellen) deckt nichts.
create function public.bestaetigung_offen(p_jetzt timestamptz, p_wa jsonb, p_conf2 jsonb, p_conf jsonb,
  p_antraege jsonb default '[]'::jsonb, p_freigaben jsonb default '{}'::jsonb)
returns table (tag text, wk text, name text, ma_id text, beginn timestamp, erst_gesendet timestamptz)
language sql stable security definer set search_path = public, pg_temp as $$
  with zellen as (
    select pw.tag, pb.block_index bi, s.wochentag d, z.zeilen_index pi,
           (coalesce(pw.monday, (public.kv_ts(pw.kopf ->> 'monday') at time zone 'Europe/Berlin')::date) + s.wochentag)
             + coalesce(make_time(least((m.t)[1]::int, 23), least((m.t)[2]::int, 59), 0), time '00:00') as beginn,
           nullif(btrim(coalesce(z.roh ->> 2, '')), '') ab, nullif(btrim(coalesce(z.roh ->> 1, '')), '') gm,
           nullif(btrim(coalesce(z.roh ->> 5, '')), '') ma_ab, nullif(btrim(coalesce(z.roh ->> 4, '')), '') ma_gm
      from public.plan_wochen pw
      join public.plan_bloecke pb on pb.woche_id = pw.id
      join public.schichten s on s.block_id = pb.id
      join public.schicht_zeilen z on z.schicht_id = s.id
      left join lateral (select regexp_match(coalesce(s.roh ->> 0, ''), '^\s*(\d{1,2})[:.](\d{2})') t) m on true
     where pw.deleted_at is null and coalesce(s.belegt, true)
       and jsonb_typeof(s.roh) = 'array' and jsonb_typeof(z.roh) = 'array'
       and (btrim(coalesce(s.roh ->> 0, '')) <> '' or btrim(coalesce(s.roh ->> 1, '')) <> '' or btrim(coalesce(s.roh ->> 2, '')) <> '')
       and btrim(coalesce(s.roh ->> 6, '')) <> 'Storniert'
       and btrim(coalesce(s.roh ->> 6, '')) !~* '^Ausfallschicht'
  ), eff as (
    select zl.tag, zl.bi, zl.d, zl.pi, zl.beginn, coalesce(zl.ab, zl.gm) as name,
           case when zl.ab is not null then zl.ma_ab else zl.ma_gm end as ma_zelle,
           zl.tag || '_' || public.namens_schluessel(coalesce(zl.ab, zl.gm)) as wk
      from zellen zl where coalesce(zl.ab, zl.gm) is not null and zl.beginn is not null
  )
  , pers as (
    select e.*,
           coalesce(e.ma_zelle,
             (select m.source_key from public.mitarbeiter m
               where m.deleted_at is null and coalesce(m.source_key, '') <> ''
                 and public.namens_schluessel(m.name) = public.namens_schluessel(e.name) limit 1)) as ma_id
      from eff e
  ), offen as (
    select e.* from pers e
     where e.beginn > (p_jetzt at time zone 'Europe/Berlin')                     -- nie nach Schichtbeginn
       and public.kv_ts(p_wa ->> e.wk) is not null                               -- gesendet
       and coalesce(p_conf2 #>> array[e.wk, 'schichten', 'b' || e.bi || ':t' || e.d || ':p' || e.pi, 'st'], 'offen')
           not in ('bestaetigt', 'abgelehnt')
       and not coalesce(not (p_conf2 ? e.wk) and jsonb_typeof(p_conf -> e.wk) = 'string'
                        and btrim(p_conf ->> e.wk) <> '', false)                  -- alte Wochen-Bestätigung
       and not exists (                                                          -- Tour 4 : genehmigte Abwesenheit
         select 1 from jsonb_array_elements(case when jsonb_typeof(p_antraege) = 'array' then p_antraege else '[]'::jsonb end) a(v)
          where jsonb_typeof(a.v) = 'object'
            and a.v ->> 'typ' in ('urlaub', 'krank', 'abwesend')
            and a.v ->> 'status' = 'genehmigt'
            and coalesce(a.v ->> 'deletedAt', '') = ''
            and coalesce(a.v ->> 'von', '') ~ '^\s*\d{4}-\d{2}-\d{2}'
            and e.beginn::date >= left(btrim(a.v ->> 'von'), 10)::date
            and e.beginn::date <= (case when coalesce(a.v ->> 'bis', '') ~ '^\s*\d{4}-\d{2}-\d{2}'
                                        then left(btrim(a.v ->> 'bis'), 10) else left(btrim(a.v ->> 'von'), 10) end)::date
            and (case when coalesce(btrim(a.v ->> 'mitarbeiterId'), '') <> ''
                      then btrim(a.v ->> 'mitarbeiterId') = coalesce(btrim(e.ma_zelle), '')
                      else public.namens_schluessel(coalesce(a.v ->> 'name', '')) = public.namens_schluessel(e.name) end)
            and not coalesce(a.v ->> 'typ' = 'urlaub'
                             and jsonb_typeof(p_freigaben) = 'object' and p_freigaben ? (a.v ->> 'id')
                             and coalesce(p_freigaben -> (a.v ->> 'id') ->> 'status', '') <> 'freigegeben', false))
  )
  -- R4 / Tour 4 (P2) : das ERSTE Senden der Person (maId) unter ihren OFFENEN Zellen
  --  (eine abgelehnte, gedeckte oder vergangene Zelle ist kein Anker)
  select e.tag, e.wk, e.name, e.ma_id, e.beginn,
         min(public.kv_ts(p_wa ->> e.wk)) over (partition by e.tag, coalesce(e.ma_id, 'wk:' || e.wk)) as erst_gesendet
    from offen e
$$;
revoke all on function public.bestaetigung_offen(timestamptz, jsonb, jsonb, jsonb, jsonb, jsonb) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- ② Der Lauf
-- ---------------------------------------------------------------------------
create or replace function public.bestaetigung_erinnern(p_jetzt timestamptz default null)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_jetzt timestamptz := coalesce(p_jetzt, now());
  v_heute date := (coalesce(p_jetzt, now()) at time zone 'Europe/Berlin')::date;
  v_stunde int := extract(hour from (coalesce(p_jetzt, now()) at time zone 'Europe/Berlin'))::int;
  v_wa jsonb; v_conf2 jsonb; v_conf jsonb; v_text text; v_antr jsonb; v_frei jsonb;
  x record; r jsonb; v_basis text; v_stufe int; v_alt int; v_tage int; v_n int; v_grund text;
  v_personen int := 0; v_erinnert int := 0; v_unver int := 0; v_zurueck int := 0; v_ohne_ma int := 0;
begin
  if coalesce((select c.value ->> 'bestaetigung:erinnerung_server' from public.app_config c where c.key = 'read_from'), 'an') = 'aus' then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if v_stunde < 7 or v_stunde >= 21 then
    return jsonb_build_object('lauf', 'nacht', 'stunde', v_stunde);
  end if;
  begin
    -- \u0000 (die sechs Zeichen im JSON-Text) vor dem Cast entfernt : jsonb trägt es nicht.
    -- R5 : nur wenn davor eine GERADE Zahl von Backslashes steht (sonst ist es getippter Text).
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g') into strict v_text from public.app_state a where a.key = 'state:wa';
    v_wa := v_text::jsonb;
    if jsonb_typeof(v_wa) <> 'object' then raise exception 'state:wa ist kein Objekt'; end if;
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g') into strict v_text from public.app_state a where a.key = 'state:conf2';
    v_conf2 := v_text::jsonb;
    if jsonb_typeof(v_conf2) <> 'object' then raise exception 'state:conf2 ist kein Objekt'; end if;
  exception when others then
    -- NIE STILL : journalisiert (event_log) und gezählt (letzte 7 Tage).
    v_grund := left(sqlerrm, 300);
    perform public.log_event('bestaetigung_erinnerung.quelle_unlesbar', 'app_state', null,
      jsonb_build_object('grund', v_grund, 'stunde', v_stunde));
    return jsonb_build_object('lauf', 'quelle_unlesbar', 'grund', v_grund, 'journalisiert', true,
      'unlesbar_7_tage', (select count(*)::int from public.event_log e
                           where e.typ = 'bestaetigung_erinnerung.quelle_unlesbar' and e.am >= now() - interval '7 days'));
  end;
  begin
    select coalesce((select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:conf'), '{}'::jsonb) into v_conf;
    if jsonb_typeof(v_conf) <> 'object' then v_conf := '{}'::jsonb; end if;
  exception when others then v_conf := '{}'::jsonb;
  end;
  -- Tour 4 (P2) : Abwesenheiten (state:antraege) und Freigaben (state:verwaltung) ;
  --  unlesbar → keine (im Zweifel deckt nichts : die Schicht bleibt offen).
  begin
    select coalesce((select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:antraege'), '[]'::jsonb) into v_antr;
    if jsonb_typeof(v_antr) <> 'array' then v_antr := '[]'::jsonb; end if;
  exception when others then v_antr := '[]'::jsonb;
  end;
  begin
    select coalesce((select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb -> 'urlaubFreigaben' from public.app_state a where a.key = 'state:verwaltung'), '{}'::jsonb) into v_frei;
    if jsonb_typeof(v_frei) <> 'object' then v_frei := '{}'::jsonb; end if;
  exception when others then v_frei := '{}'::jsonb;
  end;

  perform set_config('josan.intern', 'on', true);
  for x in
    -- R3/R4 : je (Woche, maId) — ohne maId je wk ; Stufe ab dem ERSTEN Senden der Person
    select o.tag, o.ma_id, min(o.erst_gesendet) as gesendet
      from public.bestaetigung_offen(v_jetzt, v_wa, v_conf2, v_conf, v_antr, v_frei) o
     group by o.tag, o.ma_id, case when o.ma_id is null then o.wk end
  loop
    v_personen := v_personen + 1;
    if x.ma_id is null then v_ohne_ma := v_ohne_ma + 1; continue; end if;
    v_basis := 'bestaetigung-erinnerung:' || x.tag || ':' || x.ma_id || ':';
    -- neu gesendet : Erinnerungen von vor der Sendezeit zurück
    update public.notifications n set zurueckgezogen_am = now()
     where n.zurueckgezogen_am is null and n.quelle_id like v_basis || '%' and n.created_at < x.gesendet;
    get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
    v_tage := v_heute - (x.gesendet at time zone 'Europe/Berlin')::date;
    v_stufe := case when v_tage >= 3 then 2 when v_tage >= 1 then 1 else 0 end;
    -- Tour 4 : eine seit diesem Senden erreichte Stufe sinkt nicht (eine beantwortete
    --  Zelle verschiebt den Anker : keine neue Stufe-1-Glocke neben der lebenden Stufe 2)
    select max((substring(n.quelle_id from ':(\d+)$'))::int) into v_alt from public.notifications n
     where n.zurueckgezogen_am is null and n.quelle_id like v_basis || '%' and n.created_at >= x.gesendet;
    v_stufe := greatest(v_stufe, coalesce(v_alt, 0));
    if v_stufe = 0 then continue; end if;
    r := public.e6_glocke_setzen('ma:' || x.ma_id, v_basis || v_stufe, 'bestaetigung_erinnerung', 'wichtig',
           case when v_stufe = 2 then 'Letzte Erinnerung: Schicht bestätigen' else 'Erinnerung: Schicht bestätigen' end,
           'Deine Schichten warten noch auf deine Bestätigung — bitte im Plan bestätigen oder ablehnen.',
           jsonb_build_object('tab', 'plan', 'weekTag', x.tag),
           jsonb_build_object('erinnerung', v_stufe));
    v_erinnert := v_erinnert + (r ->> 'geschrieben')::int;
    v_unver := v_unver + (r ->> 'unveraendert')::int;
    perform set_config('josan.intern', 'on', true);
    if v_stufe = 2 then
      update public.notifications n set zurueckgezogen_am = now()
       where n.zurueckgezogen_am is null and n.quelle_id = v_basis || '1';
      get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
    end if;
  end loop;

  -- ③ erledigt : lebende Erinnerungen, deren (Woche, Person) nichts Offenes mehr hat
  update public.notifications n set zurueckgezogen_am = now()
   where n.zurueckgezogen_am is null and n.typ = 'bestaetigung_erinnerung'
     and n.quelle_id like 'bestaetigung-erinnerung:%'
     and not exists (select 1 from public.bestaetigung_offen(v_jetzt, v_wa, v_conf2, v_conf, v_antr, v_frei) o
                      where o.ma_id is not null
                        and n.quelle_id like 'bestaetigung-erinnerung:' || o.tag || ':' || o.ma_id || ':%');
  get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'personen', v_personen, 'erinnert', v_erinnert,
    'unveraendert', v_unver, 'zurueckgezogen', v_zurueck, 'ohne_ma', v_ohne_ma);
end $$;
revoke all on function public.bestaetigung_erinnern(timestamptz) from public, anon, authenticated;
comment on function public.bestaetigung_erinnern(timestamptz) is
  'LAUF 4 · D4 (06.11.2026, Tour 2) : Erinnerung an offene Schicht-Bestätigungen aus den echten Daten (state:wa, state:conf2, Plan-Tabellen) — Stufe 1 ab Berliner Tag J+1 des Sendens, Stufe 2 ab J+3, höchstens zwei, Text je Stufe fest, nie nach Schichtbeginn, nie nachts (07–21 Berlin), Rückzug sobald beantwortet ; wa/conf2 fehlend oder unlesbar → journalisiert, keine Glocke. Notschalter : read_from["bestaetigung:erinnerung_server"] = "aus".';

-- ---------------------------------------------------------------------------
-- Der Takt : ma_fristen_glocken mit einem fünften Block (sonst unverändert)
-- ---------------------------------------------------------------------------
create or replace function public.ma_fristen_glocken(p_heute date default null)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare z jsonb := '{}'::jsonb; j jsonb;
begin
  begin j := public.dok_ablauf_ma_glocken(p_heute); z := z || jsonb_build_object('dokumente', j);
  exception when others then z := z || jsonb_build_object('dokumente', jsonb_build_object('lauf', 'fehler', 'grund', left(sqlerrm, 300))); end;
  begin j := public.uw_faellig_glocken(p_heute); z := z || jsonb_build_object('unterweisung', j);
  exception when others then z := z || jsonb_build_object('unterweisung', jsonb_build_object('lauf', 'fehler', 'grund', left(sqlerrm, 300))); end;
  begin j := public.ln_unterschrift_erinnern(p_heute); z := z || jsonb_build_object('ln_unterschrift', j);
  exception when others then z := z || jsonb_build_object('ln_unterschrift', jsonb_build_object('lauf', 'fehler', 'grund', left(sqlerrm, 300))); end;
  begin j := public.ln_unterschrift_fehlt_erinnern(p_heute); z := z || jsonb_build_object('ln_unterschrift_fehlt', j);
  exception when others then z := z || jsonb_build_object('ln_unterschrift_fehlt', jsonb_build_object('lauf', 'fehler', 'grund', left(sqlerrm, 300))); end;
  -- LAUF 4 · D4 : p_heute (Bank, Nachlauf) → 08:00 Berlin dieses Tages ; sonst jetzt.
  begin j := public.bestaetigung_erinnern(case when p_heute is null then null
                                               else (p_heute::timestamp + time '08:00') at time zone 'Europe/Berlin' end);
    z := z || jsonb_build_object('bestaetigung', j);
  exception when others then z := z || jsonb_build_object('bestaetigung', jsonb_build_object('lauf', 'fehler', 'grund', left(sqlerrm, 300))); end;
  return z;
end $$;
revoke all on function public.ma_fristen_glocken(date) from public, anon, authenticated;
comment on function public.ma_fristen_glocken(date) is
  'AUD E6 (05.11.2026) : die tägliche Aufgabe der Mitarbeiter-Fristen-Glocken — Dokument läuft ab (dok-ablauf-ma), Unterweisung fällig (uw-faellig), LN-Erinnerung (ln-zur-unterschrift:…:erinnerung), Erinnerung « Unterschrift fehlt » (ln-unterschrift:…:erinnerung, 20261105050100), Erinnerung Schicht-Bestätigung (bestaetigung-erinnerung:…, LAUF 4 · D4, 20261106120600). Jeder Lauf in eigenem Block, jeder mit Notschalter.';
