-- =============================================================================
-- AUDIT 05.11.2026 · LOT E6 · ① — « DEIN DOKUMENT LÄUFT AB » LÄUTET AUCH, WENN
-- NIEMAND IN DER VERWALTUNG EIN ÉCRAN ÖFFNET.
-- =============================================================================
-- ENTSCHEID (Inhaber → Vorschlag des Koordinators, 05.11.2026) : die Glocke des
--  Mitarbeiters zu einem ablaufenden Dokument geht von einer TÄGLICHEN
--  Server-Aufgabe aus (pg_cron, versetzte Uhrzeit), nicht nur beim Laden eines
--  Verwaltung-Schirms. Gleiche Kennungen, Titel, Texte, Empfänger wie der Client
--  heute, Zeichen für Zeichen (wie E3) ; Schirm und Server verdoppeln nie.
--  Notschalter ohne DDL : app_config.read_from["dokumente:fristen_server"] = "aus".
--
-- BEFUND (Bericht E5, docs/BUSINESS-AUDIT-20261104-E5/CIRCUIT.md §5 ①) : die
--  Familie dok-ablauf-ma:* entsteht NUR in verwaltungRepository.
--  dokumentAblaufMelden (src/modules/verwaltung/repository.js l.2610-2711),
--  gerufen von VerwaltungBereich (Laden eines der sechs Schirme) und vom Start
--  einer Dispo-Sitzung mit Schreibrecht « meldungen » (App.jsx ablaufAmBootMelden).
--  Öffnet niemand die App im Büro, erfährt der Mann nicht, dass sein Bahnarzt
--  abläuft. Prod (05.11., lesend) : 571 maDokumente, 32 Typen ; 22 Glocken
--  dok-ablauf-ma seit dem 02.10. ; Job « dokumente-ablauf » NICHT eingeplant,
--  waechter_uhr aus.
--
-- WAS (der Client bleibt UNVERÄNDERT, er sendet weiter wie heute) :
--  ① dok_ablauf_ma_soll(p_heute) — die Glocken AN DEN TRÄGER, die die Passe in
--     DIESEM Moment senden würde. Die Regeln sind die des Moduls, Wort für Wort :
--     laeuftAbListe (logic.js l.543 : maßgebliches Exemplar je Person|Typ — das
--     DECKENDE (gültig UND geprüft), sonst das ALARMIERENDE, sonst das mit der
--     weitesten Reichweite ; Map-Reihenfolge = Reihenfolge der Liste),
--     dokumentStatus, warnStufe, tageBis, dokumentPruefung (PRUEF_STICHTAG
--     2026-08-04), maFehlt (Stammdaten-Fiche fehlt → nur das Büro),
--     maAblaufFaellig (MA_ABLAUF_STICHTAG 2026-09-05, Bestandsschutz S22),
--     berlinDatum (uk_js_berlin_datum, E3). Kennung
--     dok-ablauf-ma:<dokId>:<ablaufAm>:<stufe>, an ma:<mitarbeiterId>, typ
--     dokument_ablauf, prioritaet wichtig (« hoch » liest glocke_senden als
--     wichtig), titel/text/textTeile (→ daten) wie der Client, ziel {tab:profil}.
--     Quelle : app_state state:verwaltung (.maDokumente, .dokumentTypen) — der
--     Schlüssel, den die Passe liest — und public.mitarbeiter (die Fiche, die
--     stammdaten.mitarbeiter spiegelt, read_from.verwaltung = tables).
--  ② e6_glocke_setzen(...) — EINE Glocke an EINE Adresse, geschrieben wie
--     glocke_senden : glocke_empfaenger, on conflict (empfaenger_id, quelle_id),
--     dieselbe Normalform, « réémettre à l'identique n'écrit rien », ein
--     geändertes Avis geht neu (ungelesen, Push neu) ; die Glocke eines
--     Mitarbeiter-Absenders bleibt stehen (E1 ②). Von ①, ③ (040100) und
--     ④ (040200) benutzt.
--  ③ dok_ablauf_ma_glocken(p_heute) — schreibt ① ; danach der Rückzug WIE DER
--     CLIENT (veralteteAblaufMeldungen, logic.js l.527 — NICHT raeumeAuf : eine
--     frühere Stufe desselben Dokuments bleibt stehen, wie beim Client) : eine
--     Glocke dok-ablauf-ma:<dokId>:<datum>:<stufe>, deren Dokument fehlt,
--     gelöscht ist oder ein anderes ablaufAm trägt, wird zurückgezogen. KEIN
--     Lauf auf einer unlesbaren Quelle (n°266) : state:verwaltung fehlt, ist
--     unlesbar oder maDokumente ist keine Liste → nichts, und es wird gesagt.
--  Der Takt (pg_cron) steht in 20261105040300.
--
-- KEIN ZWILLING : Kennung und Inhalt sind die des Clients, die Zeile ist
--  eindeutig je (Empfänger, Kennung). Sendet die Passe danach dasselbe, ist es
--  « unveraendert » (0 Zeilen) ; Bank : e6-dokument-ablauf-ma-glocken-pglite.
--
-- PUSH : jede neue/geänderte Zeile hat empfaenger_id und push_* = null — die
--  bestehende Kette (push_faellige_beanspruchen → push-dispatch) stellt sie zu,
--  Lien profond /?notif=<quelle_id> → maZielTab({tab:"profil"}) = « profil ».
--
-- NICHT GEÄNDERT : der Client, glocke_senden, dokument_setzen, die Büro-Glocke
--  dok-ablauf:* (sie bleibt Sache der Passe), dokumente_ablauf_pruefen, kein
--  Recht, keine Policy, keine Daten gelöscht.
--
-- ROLLBACK :
--   drop function if exists public.dok_ablauf_ma_glocken(date);
--   drop function if exists public.dok_ablauf_ma_soll(date);
--   drop function if exists public.e6_glocke_setzen(text, text, text, text, text, text, jsonb, jsonb);
--   drop function if exists public.e6_js_berlin_tag(jsonb), public.e6_warn_max(jsonb, boolean),
--     public.e6_warn_stufe(jsonb, boolean, int);
--   (die geschriebenen Glocken bleiben ; sie sind dieselben wie die des Clients)
-- Bank : src/__tests__/audit-e6/e6-dokument-ablauf-ma-glocken-pglite.test.js
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Hilfen (intern ; nur die Funktionen dieses Loses rufen sie)
-- ---------------------------------------------------------------------------
-- new Date(x) → lokale Mitternacht in Berlin (tageBis, mitternachtMs) : der
-- Berliner Tag, den JavaScript aus dem Wert liest ; null = NaN.
create or replace function public.e6_js_berlin_tag(j jsonb)
returns date language plpgsql stable set search_path = public, pg_temp as $$
declare s text; d date; m text[];
begin
  if j is null or jsonb_typeof(j) <> 'string' then return null; end if;
  s := j #>> '{}';
  d := public.uk_js_tag(s);                                                 -- Datumsform : UTC-Mitternacht = derselbe Berliner Tag
  if d is not null then return d; end if;
  m := regexp_match(s, '^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2})?$');
  if m is null then return null; end if;
  begin
    if m[5] is null then return public.uk_js_tag(m[1]); end if;            -- Ortszeit ohne Zone : der geschriebene Tag
    return ((s)::timestamptz at time zone 'Europe/Berlin')::date;
  exception when others then return null;
  end;
end $$;

-- dokumentStatus : max(0, ...warnungTage) ; p_fehlt = der Wert ist undefined
-- (Typ fehlt oder Schlüssel fehlt → Vorgabe [30, 7]) ; ein leerer/falscher
-- Wert → [0] ; ein nicht-numerisches Element → NaN (→ null : « gültig »).
create or replace function public.e6_warn_max(w jsonb, p_fehlt boolean)
returns double precision language plpgsql immutable set search_path = public, pg_temp as $$
declare v double precision := 0; x double precision; e jsonb;
begin
  if p_fehlt then return 30; end if;
  if jsonb_typeof(w) = 'array' and jsonb_array_length(w) > 0 then
    for e in select a from jsonb_array_elements(w) a loop
      x := public.uk_js_zahl(e);
      if x is null or x = 'NaN' then return null; end if;
      if x > v then v := x; end if;
    end loop;
    return v;
  end if;
  if jsonb_typeof(w) = 'string' and (w #>> '{}') <> '' then               -- eine Zeichenkette hat .length : ihre Zeichen
    for e in select to_jsonb(c) from regexp_split_to_table(w #>> '{}', '') c loop
      x := public.uk_js_zahl(e);
      if x is null or x = 'NaN' then return null; end if;
      if x > v then v := x; end if;
    end loop;
    return v;
  end if;
  return 0;
end $$;

-- warnStufe für tage >= 0 : die kleinste Stufe n (endlich, >= 0) mit tage <= n,
-- Liste = warnungTage, wenn sie eine Länge hat, sonst [30, 7] ; null = keine.
create or replace function public.e6_warn_stufe(w jsonb, p_fehlt boolean, p_tage int)
returns double precision language plpgsql immutable set search_path = public, pg_temp as $$
declare liste jsonb;
begin
  liste := case
    when p_fehlt then '[30, 7]'::jsonb
    when jsonb_typeof(w) = 'array' and jsonb_array_length(w) > 0 then w
    when jsonb_typeof(w) = 'string' and (w #>> '{}') <> '' then
      (select jsonb_agg(to_jsonb(c)) from regexp_split_to_table(w #>> '{}', '') c)
    else '[30, 7]'::jsonb end;
  return (select min(x) from (select public.uk_js_zahl(e) x from jsonb_array_elements(liste) e) y
           where x is not null and x <> 'NaN' and x not in ('Infinity', '-Infinity') and x >= 0 and p_tage <= x);
end $$;

revoke all on function public.e6_js_berlin_tag(jsonb), public.e6_warn_max(jsonb, boolean),
  public.e6_warn_stufe(jsonb, boolean, int) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- ② EINE GLOCKE AN EINE ADRESSE, WIE glocke_senden (ohne Absender : der Server)
-- ---------------------------------------------------------------------------
create or replace function public.e6_glocke_setzen(p_an text, p_quelle text, p_typ text, p_prio text,
  p_titel text, p_text text, p_ziel jsonb, p_daten jsonb)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_emp uuid; v_besitzer uuid; v_id uuid;
  v_geschr int := 0; v_unver int := 0; v_fremd int := 0; v_n int := 0;
  v_quelle text := nullif(left(btrim(coalesce(p_quelle, '')), 160), '');
  v_daten jsonb := case when p_daten = '{}'::jsonb then null else p_daten end;
begin
  perform set_config('josan.intern', 'on', true);
  for v_emp in select public.glocke_empfaenger(p_an) loop
    v_n := v_n + 1;
    v_besitzer := null;
    select x.absender_id into v_besitzer from public.notifications x
     where x.empfaenger_id = v_emp and x.quelle_id = v_quelle;
    if v_besitzer is not null and exists (select 1 from public.profiles p where p.id = v_besitzer and p.role = 'mitarbeiter') then
      v_fremd := v_fremd + 1; continue;                                      -- E1 ② : bleibt stehen
    end if;
    v_id := null;
    insert into public.notifications as n
      (empfaenger_id, an, typ, prioritaet, titel, text, ziel, deadline, daten, quelle_id, absender_id)
    values (v_emp, p_an, left(p_typ, 60), p_prio::public.notification_prioritaet,
            left(coalesce(nullif(btrim(p_titel), ''), 'Benachrichtigung'), 200),
            nullif(left(coalesce(p_text, ''), 2000), ''), p_ziel,
            null, v_daten, v_quelle, null)
    on conflict (empfaenger_id, quelle_id) where quelle_id is not null
    do update set
      an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
      titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
      deadline = excluded.deadline, daten = excluded.daten,
      created_at = now(), gelesen_am = null, bestaetigt_am = null,
      abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
      push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
      push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
    where (n.typ, n.prioritaet, n.titel, n.text, n.ziel, n.daten, n.deadline)
          is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text,
                            excluded.ziel, excluded.daten, excluded.deadline)
       or n.zurueckgezogen_am is not null
    returning n.id into v_id;
    if v_id is not null then v_geschr := v_geschr + 1; else v_unver := v_unver + 1; end if;
  end loop;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('empfaenger', v_n, 'geschrieben', v_geschr, 'unveraendert', v_unver, 'fremder_absender', v_fremd);
end $$;
revoke all on function public.e6_glocke_setzen(text, text, text, text, text, text, jsonb, jsonb) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- ① DAS SOLL (an die Träger)
-- ---------------------------------------------------------------------------
create or replace function public.dok_ablauf_ma_soll(p_heute date default null)
returns table (quelle_id text, an text, typ text, prioritaet text, titel text, text text, ziel jsonb, daten jsonb)
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  v_heute date := coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date);
  v_s jsonb; v_docs jsonb; v_typen jsonb;
  d jsonb; t jsonb; tt jsonb; w jsonb; v_fehlt boolean;
  v_mass jsonb := '{}'::jsonb; v_bisher jsonb; v_key text;
  v_tag date; v_tage int; v_gueltig boolean; v_deckt boolean; v_st text; v_alarm boolean; v_reich text;
  v_max double precision; v_besser boolean; v_pruef text;
  e record; v_stufe double precision; v_stufe_txt text; v_weg boolean; v_ma text; v_iso date;
  v_typname text; v_datum text; v_ablauf text;
begin
  -- Quelle wie die Passe (norm(sGet(VERWALTUNG_KEY))) ; ein unlesbarer Wert wirft (→ ③ tut nichts)
  select a.value::jsonb into v_s from public.app_state a where a.key = 'state:verwaltung';
  v_docs := case when jsonb_typeof(v_s -> 'maDokumente') = 'array' then v_s -> 'maDokumente' else '[]' end;
  v_typen := case when jsonb_typeof(v_s -> 'dokumentTypen') = 'array' then v_s -> 'dokumentTypen' else '[]' end;

  -- laeuftAbListe : das maßgebliche Exemplar je `${mitarbeiterId}|${typId}`
  for d in select x from jsonb_array_elements(v_docs) x loop
    if jsonb_typeof(d) <> 'object' then continue; end if;
    if public.uk_js_wahr(d -> 'deletedAt') then continue; end if;
    v_key := public.uk_js_text(d -> 'mitarbeiterId') || '|' || public.uk_js_text(d -> 'typId');
    t := null;                                                              -- new Map(typen) : der LETZTE gleiche Schlüssel gewinnt
    for tt in select x from jsonb_array_elements(v_typen) x loop
      if jsonb_typeof(tt) = 'object' and (tt -> 'id') is not distinct from (d -> 'typId') then t := tt; end if;
    end loop;
    v_fehlt := t is null or not (t ? 'warnungTage');
    w := case when t is null then null else t -> 'warnungTage' end;
    v_tag := case when public.uk_js_wahr(d -> 'ablaufAm') then public.e6_js_berlin_tag(d -> 'ablaufAm') end;
    v_tage := v_tag - v_heute;
    v_gueltig := not public.uk_js_wahr(d -> 'ablaufAm') or v_tage is null or v_tage >= 0;   -- tageBis null >= 0 : wahr
    v_pruef := case
      when jsonb_typeof(d -> 'pruefung') = 'object' and (d -> 'pruefung' ->> 'status') in ('geprueft', 'unklar', 'ungueltig')
           and jsonb_typeof(d -> 'pruefung' -> 'status') = 'string' then d -> 'pruefung' ->> 'status'
      when left(case when public.uk_js_wahr(d -> 'createdAt') then public.uk_js_text(d -> 'createdAt') else '' end, 10) collate "C" < '2026-08-04' then 'geprueft'
      else 'ungeprueft' end;
    v_deckt := v_gueltig and v_pruef = 'geprueft';
    -- dokumentStatus(ablaufAm, t && t.warnungTage)
    if not public.uk_js_wahr(d -> 'ablaufAm') or v_tage is null then v_st := 'unbefristet';
    elsif v_tage < 0 then v_st := 'abgelaufen';
    else
      v_max := public.e6_warn_max(w, v_fehlt);
      v_st := case when v_max is not null and v_tage <= v_max then 'laeuft_ab' else 'gueltig' end;
    end if;
    v_alarm := v_st in ('abgelaufen', 'laeuft_ab');
    v_reich := case when public.uk_js_wahr(d -> 'ablaufAm') then public.uk_js_text(d -> 'ablaufAm') else '9999-12-31' end;
    v_bisher := v_mass -> v_key;
    v_besser := v_bisher is null
      or (v_deckt and not (v_bisher ->> 'deckt')::boolean)
      or (v_deckt = (v_bisher ->> 'deckt')::boolean and not v_deckt and v_alarm and not (v_bisher ->> 'alarm')::boolean)
      or (v_deckt = (v_bisher ->> 'deckt')::boolean and v_alarm = (v_bisher ->> 'alarm')::boolean
          and v_reich collate "C" > (v_bisher ->> 'reich') collate "C");
    if v_besser then
      v_mass := v_mass || jsonb_build_object(v_key, jsonb_build_object(
        'dok', d, 'deckt', v_deckt, 'alarm', v_alarm, 'reich', v_reich, 'st', v_st, 'tage', v_tage,
        'typ', coalesce(t, 'null'::jsonb), 'fehlt', v_fehlt));
    end if;
  end loop;

  for e in select value as m from jsonb_each(v_mass) loop
    v_st := e.m ->> 'st';
    if v_st not in ('laeuft_ab', 'abgelaufen') then continue; end if;
    d := e.m -> 'dok';
    t := case when jsonb_typeof(e.m -> 'typ') = 'object' then e.m -> 'typ' end;
    v_weg := v_st = 'abgelaufen';
    -- maFehlt : !!mitarbeiterId && !maById.has(mitarbeiterId) — dann nur das Büro ; ohne mitarbeiterId : niemand
    if not public.uk_js_wahr(d -> 'mitarbeiterId') then continue; end if;
    v_ma := public.uk_js_text(d -> 'mitarbeiterId');
    if not exists (select 1 from public.mitarbeiter m where m.source_key = v_ma and m.deleted_at is null) then continue; end if;
    -- warnStufe
    if v_weg then v_stufe := null; v_stufe_txt := 'abgelaufen';
    else
      v_stufe := public.e6_warn_stufe(case when t is null then null else t -> 'warnungTage' end, (e.m ->> 'fehlt')::boolean, (e.m ->> 'tage')::int);
      v_stufe_txt := case when v_stufe is null then '0'
                          when v_stufe = trunc(v_stufe) then trunc(v_stufe)::bigint::text else v_stufe::text end;
    end if;
    -- maAblaufFaellig(ablaufAm, weg ? 0 : stufe) : Tag des Übertritts >= Stichtag
    v_ablauf := case when public.uk_js_wahr(d -> 'ablaufAm') then public.uk_js_text(d -> 'ablaufAm') else '' end;
    v_iso := public.uk_js_tag(left(v_ablauf, 10));
    if v_iso is null then continue; end if;
    if not v_weg and coalesce(v_stufe, 0) > 0 then v_iso := v_iso - trunc(v_stufe)::int; end if;
    if to_char(v_iso, 'YYYY-MM-DD') collate "C" < '2026-09-05' then continue; end if;   -- MA_ABLAUF_STICHTAG
    v_typname := case when t is not null and public.uk_js_wahr(t -> 'name') then public.uk_js_text(t -> 'name') else '?' end;
    v_datum := case when v_ablauf <> '' then public.uk_js_berlin_datum(d -> 'ablaufAm') else '—' end;
    quelle_id := 'dok-ablauf-ma:' || public.uk_js_text(d -> 'id') || ':' || v_ablauf || ':' || v_stufe_txt;
    an := 'ma:' || v_ma;
    typ := 'dokument_ablauf';
    prioritaet := 'wichtig';                                                -- « hoch » / « wichtig » → wichtig (glocke_senden, n°344)
    titel := case when v_weg then 'Dein Dokument ist abgelaufen' else 'Dein Dokument läuft ab' end;
    text := case when v_weg
      then v_typname || ' — abgelaufen seit ' || v_datum || ' · nicht mehr planbar'
      else v_typname || ' — gültig bis ' || v_datum || ' · Bitte lade das neue Dokument in deiner Personalakte hoch.' end;
    ziel := '{"tab": "profil"}'::jsonb;
    daten := jsonb_build_object('textTeile', case when v_weg
      then jsonb_build_array(jsonb_build_object('v', v_typname), jsonb_build_object('v', '—'), jsonb_build_object('t', 'abgelaufen seit'),
             jsonb_build_object('v', v_datum), jsonb_build_object('v', '·'), jsonb_build_object('t', 'nicht mehr planbar'))
      else jsonb_build_array(jsonb_build_object('v', v_typname), jsonb_build_object('v', '—'), jsonb_build_object('t', 'gültig bis'),
             jsonb_build_object('v', v_datum), jsonb_build_object('v', '·'),
             jsonb_build_object('t', 'Bitte lade das neue Dokument in deiner Personalakte hoch.')) end);
    return next;
  end loop;
end $$;
revoke all on function public.dok_ablauf_ma_soll(date) from public, anon, authenticated;
comment on function public.dok_ablauf_ma_soll(date) is
  'AUD E6 ① (05.11.2026) : die Glocken « Dein Dokument läuft ab / ist abgelaufen » an den Träger (dok-ablauf-ma:), die verwaltungRepository.dokumentAblaufMelden an diesem Tag senden würde — dieselben Kennungen, Empfänger, Texte, textTeile.';

-- ---------------------------------------------------------------------------
-- ③ DER LAUF
-- ---------------------------------------------------------------------------
create or replace function public.dok_ablauf_ma_glocken(p_heute date default null)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  s record; r jsonb; v_s jsonb;
  v_geschr int := 0; v_unver int := 0; v_fremd int := 0; v_ohne int := 0; v_zurueck int := 0; v_soll int := 0;
begin
  if coalesce((select c.value ->> 'dokumente:fristen_server' from public.app_config c where c.key = 'read_from'), 'an') = 'aus' then
    return jsonb_build_object('lauf', 'aus');
  end if;
  begin
    select a.value::jsonb into strict v_s from public.app_state a where a.key = 'state:verwaltung';
    if jsonb_typeof(v_s -> 'maDokumente') <> 'array' then raise exception 'maDokumente ist keine Liste'; end if;
    perform 1 from public.dok_ablauf_ma_soll(p_heute);
  exception when others then
    return jsonb_build_object('lauf', 'quelle_unlesbar', 'grund', left(sqlerrm, 300));   -- n°266 : weder senden noch räumen
  end;
  for s in select * from public.dok_ablauf_ma_soll(p_heute) loop
    v_soll := v_soll + 1;
    r := public.e6_glocke_setzen(s.an, s.quelle_id, s.typ, s.prioritaet, s.titel, s.text, s.ziel, s.daten);
    v_geschr := v_geschr + (r ->> 'geschrieben')::int;
    v_unver := v_unver + (r ->> 'unveraendert')::int;
    v_fremd := v_fremd + (r ->> 'fremder_absender')::int;
    if (r ->> 'empfaenger')::int = 0 then v_ohne := v_ohne + 1; end if;
  end loop;
  -- veralteteAblaufMeldungen : Dokument fehlt, gelöscht oder ein anderes ablaufAm
  -- (new Map(maDokumente.map(d => [String(d.id), d])) : das LETZTE gleiche id)
  perform set_config('josan.intern', 'on', true);
  update public.notifications x set zurueckgezogen_am = now()
   where x.zurueckgezogen_am is null
     and x.typ = 'dokument_ablauf'
     and x.quelle_id ~ '^dok-ablauf-ma:[^:]+:[^:]*:[^:]+$'
     and not exists (
       select 1 from (
         select e from jsonb_array_elements(v_s -> 'maDokumente') with ordinality a(e, o)
          where jsonb_typeof(e) = 'object' and public.uk_js_text(e -> 'id') = (regexp_match(x.quelle_id, '^dok-ablauf-ma:([^:]+):'))[1]
          order by o desc limit 1) letzt
        where not public.uk_js_wahr(letzt.e -> 'deletedAt')
          and (case when public.uk_js_wahr(letzt.e -> 'ablaufAm') then public.uk_js_text(letzt.e -> 'ablaufAm') else '' end)
              = (regexp_match(x.quelle_id, '^dok-ablauf-ma:[^:]+:([^:]*):'))[1]);
  get diagnostics v_zurueck = row_count;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'soll', v_soll,
    'geschrieben', v_geschr, 'unveraendert', v_unver, 'fremder_absender', v_fremd,
    'ohne_empfaenger', v_ohne, 'zurueckgezogen', v_zurueck);
end $$;
revoke all on function public.dok_ablauf_ma_glocken(date) from public, anon, authenticated;
comment on function public.dok_ablauf_ma_glocken(date) is
  'AUD E6 ① (05.11.2026) : täglicher Server-Lauf der Träger-Glocke dok-ablauf-ma — schreibt dok_ablauf_ma_soll wie glocke_senden (gleiche Kennung, kein Zwilling), zieht zurück wie veralteteAblaufMeldungen. Notschalter : read_from["dokumente:fristen_server"] = "aus".';
