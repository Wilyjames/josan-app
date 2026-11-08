-- =============================================================================
-- AUDIT 05.11.2026 · LOT E3 · AUD-D12-006 (Teil 2) — DIE GLOCKEN « MIETE » UND
-- « VERTRAG » DER UNTERKUNFT LÄUTEN AUCH OHNE GEÖFFNETE ÜBERSICHT.
-- =============================================================================
-- ENTSCHEID DES INHABERS (05.11.2026, DECISIONS.md) : « Cloches Unterkunft
--  (Miete/Vertrag) : produites CÔTÉ SERVEUR (tâche quotidienne, sans doublon) ;
--  staging puis prod. »
--
-- BEFUND (g4.json AUD-D12-006) : die zwei Familien entstehen NUR im Effekt von
--  src/modules/unterkunft/components/UnterkunftUebersicht.jsx (l.407-535) —
--  öffnet niemand die Übersicht, läutet kein « Miete Überfällig ». Teil 1
--  (Lot B, 20261104…, waechterTor) hat das Neuschreiben bei jedem Öffnen
--  beendet ; Teil 2 ist hier.
--
-- WAS (der Client bleibt UNVERÄNDERT, er sendet weiter wie heute) :
--  ① uk_fristen_soll(p_heute) — dieselbe Liste, die die Übersicht in DIESEM
--     Moment senden würde, Zeichen für Zeichen : dieselben Kennungen
--     (uk-zahlung:<drole>:<z.id>, uk-vertrag:<drole>:<art>:<v.id>), dieselben
--     Empfänger (dispo:unterkunft, dispo:verwaltung —
--     UNTERKUNFT_ZAHLUNG_/VERTRAG_EMPFAENGER), dieselben typ/prioritaet/titel/
--     text/ziel. Die Regeln sind die des Moduls : zahlungStatus,
--     zahlungDifferenz + euro, datumDe (logic.js), vertragsAlarm (Fenster
--     vertragWarnTage, Vorgabe 60, eine 0 ist ein Wert), kuendigungsDeadline,
--     vertragGlockeTitel + berlinDatum. Quellen : app_state
--     state:unterkunft (.unterkuenfte), state:unterkunft_zahlungen
--     (.zahlungen), state:unterkunft_vertraege (.vertraege),
--     state:unterkunft_regeln — die Schlüssel, die die Übersicht liest.
--  ② uk_fristen_glocken(p_heute) — schreibt ① in notifications wie
--     glocke_senden : on conflict (empfaenger_id, quelle_id), « réémettre à
--     l'identique n'écrit rien », ein geändertes Avis geht neu (ungelesen) ;
--     die Glocke eines Mitarbeiter-Absenders bleibt stehen (E1 ②). Danach der
--     Rückzug wie raeumeAuf : je Familie (Präfix + Typen) wird zurückgezogen,
--     was nicht im Soll steht. KEIN Rückzug auf einer unlesbaren Quelle
--     (n°266 « ne jamais balayer sur une source vide ») : ist ein Schlüssel
--     nicht lesbar, tut der Lauf NICHTS und sagt es.
--  ③ pg_cron « unterkunft-fristen-glocken », täglich 05:47 UTC
--     (06:47/07:47 Berlin, vor dem Büro). Notschalter ohne DDL :
--     app_config.read_from["unterkunft:fristen_server"] = "aus".
--
-- KEIN ZWILLING : die Kennung ist die des Clients, die Zeile ist eindeutig je
--  (Empfänger, Kennung). Sendet der Client danach dasselbe, ist es
--  « unveraendert » (0 Zeilen) ; die Bank beweist es mit glocke_senden.
--
-- NICHT GEÄNDERT : der Client, glocke_senden, die anderen Familien (uk-kap,
--  uk-nachfass, uk-leerstand …), kein Recht, keine Policy.
--
-- GRENZEN (Bericht E3) : Datumsformen, die nur der Altparser von V8 liest
--  (« 2026-11-5 ») ergeben serverseitig « — » ; die App schreibt ISO-Tage.
--
-- ROLLBACK :
--   select cron.unschedule('unterkunft-fristen-glocken');
--   drop function if exists public.uk_fristen_glocken(date);
--   drop function if exists public.uk_fristen_soll(date);
--   drop function if exists public.uk_js_text(jsonb), public.uk_js_wahr(jsonb),
--     public.uk_js_zahl(jsonb), public.uk_js_tag(text), public.uk_js_berlin_datum(jsonb),
--     public.uk_euro(double precision), public.uk_datum_de(text);
--   (die geschriebenen Glocken bleiben ; sie sind dieselben wie die des Clients)
-- Bank : src/__tests__/audit-e3/e3-unterkunft-fristen-glocken-pglite.test.js
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Hilfen : was JavaScript mit einem Wert des KV macht (String(), Wahrheit,
-- +x, Datum). Intern, nur die beiden Funktionen unten rufen sie.
-- ---------------------------------------------------------------------------
-- String(x) in einem Template-Literal : fehlt → « undefined », null → « null ».
create or replace function public.uk_js_text(j jsonb)
returns text language sql immutable set search_path = public, pg_temp as $$
  select case
    when j is null then 'undefined'
    when jsonb_typeof(j) = 'null' then 'null'
    when jsonb_typeof(j) = 'string' then j #>> '{}'
    when jsonb_typeof(j) in ('number', 'boolean') then j::text
    when jsonb_typeof(j) = 'array' then (select coalesce(string_agg(
           case when jsonb_typeof(e) in ('null') then '' else public.uk_js_text(e) end, ',' order by o), '')
           from jsonb_array_elements(j) with ordinality t(e, o))
    else '[object Object]' end
$$;

-- Wahrheit (x ? … : …, x || …)
create or replace function public.uk_js_wahr(j jsonb)
returns boolean language sql immutable set search_path = public, pg_temp as $$
  select case
    when j is null or jsonb_typeof(j) = 'null' then false
    when jsonb_typeof(j) = 'string' then (j #>> '{}') <> ''
    when jsonb_typeof(j) = 'number' then (j #>> '{}')::numeric <> 0
    when jsonb_typeof(j) = 'boolean' then (j #>> '{}')::boolean
    else true end
$$;

-- Number(x) ; null = NaN
create or replace function public.uk_js_zahl(j jsonb)
returns double precision language plpgsql immutable set search_path = public, pg_temp as $$
declare s text;
begin
  if j is null then return null; end if;                                   -- undefined → NaN
  case jsonb_typeof(j)
    when 'null' then return 0;
    when 'number' then return (j #>> '{}')::double precision;
    when 'boolean' then return case when (j #>> '{}')::boolean then 1 else 0 end;
    when 'string' then
      s := btrim(j #>> '{}', E' \t\n\r\f\v ﻿');
      if s = '' then return 0; end if;
      if s ~ '^[+-]?([0-9]+\.?[0-9]*|\.[0-9]+)([eE][+-]?[0-9]+)?$' then return s::double precision; end if;
      if s ~ '^0[xX][0-9a-fA-F]+$' then return ('x' || lpad(substr(s, 3), 16, '0'))::bit(64)::bigint::double precision; end if;
      return null;
    else return null;                                                      -- Objekt/Liste : NaN
  end case;
end $$;

-- new Date(s + "T00:00:00") für die Formen JJJJ, JJJJ-MM, JJJJ-MM-TT (Tag 01..31,
-- Überlauf wie V8 : 2026-11-31 → 01.12.2026) ; sonst null (NaN).
create or replace function public.uk_js_tag(s text)
returns date language plpgsql immutable set search_path = public, pg_temp as $$
declare m text[];
begin
  m := regexp_match(coalesce(s, ''), '^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$');
  if m is null then return null; end if;
  if m[2] is not null and (m[2]::int < 1 or m[2]::int > 12) then return null; end if;
  if m[3] is not null and (m[3]::int < 1 or m[3]::int > 31) then return null; end if;
  return make_date(m[1]::int, coalesce(m[2], '01')::int, 1) + (coalesce(m[3], '01')::int - 1);
end $$;

-- berlinDatum(x) (lib/dates.js) : TT.MM.JJJJ in Berlin, « — » wenn nicht lesbar.
create or replace function public.uk_js_berlin_datum(j jsonb)
returns text language plpgsql stable set search_path = public, pg_temp as $$
declare s text; d date; m text[];
begin
  if j is null or jsonb_typeof(j) <> 'string' then return '—'; end if;     -- revDate : nur Zeichenketten
  s := j #>> '{}';
  d := public.uk_js_tag(s);                                                 -- Datumsform : UTC-Mitternacht = derselbe Berliner Tag
  if d is null then
    m := regexp_match(s, '^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2})?$');
    if m is not null then
      begin
        if m[5] is null then
          d := public.uk_js_tag(m[1]);                                     -- Ortszeit ohne Zone : der geschriebene Tag
        else
          d := ((s)::timestamptz at time zone 'Europe/Berlin')::date;
        end if;
      exception when others then d := null;
      end;
    end if;
  end if;
  if d is null then return '—'; end if;
  return to_char(d, 'DD.MM.YYYY');
end $$;

-- euro(n) (lib/format.js) : « 1.234,56 € »
create or replace function public.uk_euro(n double precision)
returns text language plpgsql immutable set search_path = public, pg_temp as $$
declare k numeric; g text; ganz text;
begin
  k := round(coalesce(n, 0)::numeric, 2);                                   -- toFixed(2) eines R2-Werts : der Wert selbst
  ganz := trunc(abs(k))::text;
  g := regexp_replace(reverse(regexp_replace(reverse(ganz), '(\d{3})(?=\d)', '\1.', 'g')), '^\.', '');
  return case when k < 0 then '-' else '' end || g || ',' || lpad((abs(k) * 100 % 100)::int::text, 2, '0') || ' €';
end $$;

-- datumDe(x) (unterkunft/logic.js) : JJJJ-MM-TT… → TT.MM.JJJJ, JJJJ-MM → MM.JJJJ, sonst getrimmt.
create or replace function public.uk_datum_de(x text)
returns text language plpgsql immutable set search_path = public, pg_temp as $$
declare t text := btrim(coalesce(x, ''), E' \t\n\r\f\v ﻿'); m text[];
begin
  m := regexp_match(t, '^(\d{4})-(\d{2})-(\d{2})');
  if m is not null then return m[3] || '.' || m[2] || '.' || m[1]; end if;
  m := regexp_match(t, '^(\d{4})-(\d{2})$');
  if m is not null then return m[2] || '.' || m[1]; end if;
  return t;
end $$;

revoke all on function public.uk_js_text(jsonb), public.uk_js_wahr(jsonb), public.uk_js_zahl(jsonb),
  public.uk_js_tag(text), public.uk_js_berlin_datum(jsonb), public.uk_euro(double precision),
  public.uk_datum_de(text) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- ① DAS SOLL
-- ---------------------------------------------------------------------------
create or replace function public.uk_fristen_soll(p_heute date default null)
returns table (familie text, quelle_id text, an text, typ text, prioritaet text, titel text, text text)
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  v_heute   date := coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date);
  v_tag     text := to_char(coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date), 'YYYY-MM-DD');
  v_haeuser jsonb; v_zahl jsonb; v_vert jsonb; v_regeln jsonb;
  z jsonb; v jsonb; u jsonb; haus jsonb;
  v_status text; v_soll double precision; v_ist double precision; v_faellig text;
  v_warn double precision; v_roh jsonb;
  v_bis date; v_rest int; v_ende text; v_frist double precision; v_kd date; v_kr int;
  v_drole text; a record;
  c_empf constant text[] := array['unterkunft', 'verwaltung'];
begin
  -- Quellen wie die Übersicht (sGet(KEY, {}) → .liste) ; ein unlesbarer Wert wirft (→ ② tut nichts)
  select coalesce((select a2.value::jsonb from public.app_state a2 where a2.key = 'state:unterkunft'), '{}') into v_haeuser;
  select coalesce((select a2.value::jsonb from public.app_state a2 where a2.key = 'state:unterkunft_zahlungen'), '{}') into v_zahl;
  select coalesce((select a2.value::jsonb from public.app_state a2 where a2.key = 'state:unterkunft_vertraege'), '{}') into v_vert;
  select (select a2.value::jsonb from public.app_state a2 where a2.key = 'state:unterkunft_regeln') into v_regeln;
  v_haeuser := case when jsonb_typeof(v_haeuser -> 'unterkuenfte') = 'array' then v_haeuser -> 'unterkuenfte' else '[]' end;
  v_zahl := case when jsonb_typeof(v_zahl -> 'zahlungen') = 'array' then v_zahl -> 'zahlungen' else '[]' end;
  v_vert := case when jsonb_typeof(v_vert -> 'vertraege') = 'array' then v_vert -> 'vertraege' else '[]' end;

  -- MIETE : zahlungStatus Überfällig / Fällig
  for z in select e from jsonb_array_elements(v_zahl) e loop
    if jsonb_typeof(z) <> 'object' then continue; end if;                  -- kein Objekt : « Geplant »
    if btrim(regexp_replace(case when z -> 'status' is null or jsonb_typeof(z -> 'status') = 'null' then ''
             else public.uk_js_text(z -> 'status') end, '\s+', ' ', 'g')) = 'In Klärung' then continue; end if;
    v_soll := coalesce(nullif(public.uk_js_zahl(z -> 'betragSoll'), 'NaN'), 0);
    v_ist  := coalesce(nullif(public.uk_js_zahl(z -> 'betragIst'), 'NaN'), 0);
    if v_ist >= v_soll and v_soll > 0 then continue; end if;               -- Bezahlt
    if v_ist > 0 then continue; end if;                                    -- Teilbezahlt
    v_faellig := left(case when public.uk_js_wahr(z -> 'faelligAm') then public.uk_js_text(z -> 'faelligAm') else '' end, 10);
    if v_faellig = '' then continue; end if;
    if v_faellig collate "C" < v_tag collate "C" then v_status := 'Überfällig';
    elsif v_faellig = v_tag then v_status := 'Fällig';
    else continue; end if;
    haus := null;
    for u in select e from jsonb_array_elements(v_haeuser) e loop
      if jsonb_typeof(u) = 'object' and (u -> 'id') is not distinct from (z -> 'unterkunftId') then haus := u; exit; end if;
    end loop;
    foreach v_drole in array c_empf loop
      familie := 'uk-zahlung';
      quelle_id := 'uk-zahlung:' || v_drole || ':' || public.uk_js_text(z -> 'id');
      an := 'dispo:' || v_drole;
      typ := case when v_status = 'Überfällig' then 'unterkunft_zahlung_ueberfaellig' else 'unterkunft_zahlung_faellig' end;
      prioritaet := case when v_status = 'Überfällig' then 'wichtig' else 'info' end;
      titel := 'Miete ' || v_status || ': ' || case when haus is not null then public.uk_js_text(haus -> 'name') else public.uk_js_text(z -> 'monat') end;
      text := public.uk_datum_de(case
                when public.uk_js_wahr(z -> 'monat') then public.uk_js_text(z -> 'monat')
                when z -> 'faelligAm' is null or jsonb_typeof(z -> 'faelligAm') = 'null' then ''
                else public.uk_js_text(z -> 'faelligAm') end)
              || ' · ' || public.uk_euro(floor((v_soll - v_ist) * 100 + 0.5) / 100) || ' offen';
      return next;
    end loop;
  end loop;

  -- VERTRAG : Ablauf und Kündigungsfrist im Fenster vertragWarnTage
  v_roh := case when jsonb_typeof(v_regeln) = 'object' and v_regeln ? 'vertragWarnTage' then v_regeln -> 'vertragWarnTage' end;
  if v_roh is null or jsonb_typeof(v_roh) = 'null'
     or btrim(public.uk_js_text(v_roh), E' \t\n\r\f\v ﻿') = '' then v_warn := null;
  else v_warn := public.uk_js_zahl(v_roh); end if;
  if v_warn is null or v_warn = 'NaN' or v_warn in ('Infinity', '-Infinity') or v_warn < 0 then v_warn := 60; end if;

  for v in select e from jsonb_array_elements(v_vert) e loop
    if jsonb_typeof(v) <> 'object' then continue; end if;
    if (case when public.uk_js_wahr(v -> 'status') then public.uk_js_text(v -> 'status') else 'Aktiv' end) = 'Beendet'
       or (v -> 'status') = '"Storniert"'::jsonb then continue; end if;
    haus := null;
    for u in select e from jsonb_array_elements(v_haeuser) e loop
      if jsonb_typeof(u) = 'object' and (u -> 'id') is not distinct from (v -> 'unterkunftId') then haus := u; exit; end if;
    end loop;
    for a in
      -- ablauf : new Date(v.bis + "T00:00:00") − heute, gerundet
      select 'ablauf'::text as art, (b - v_heute) as tage, null::date as deadline
        from (select case when public.uk_js_wahr(v -> 'bis') then public.uk_js_tag(public.uk_js_text(v -> 'bis')) end as b) x
       where b is not null and (b - v_heute) between 0 and v_warn
      union all
      -- kuendigung : kuendigungsDeadline(v) = Tag(bis) − Frist
      select 'kuendigung', (kd - v_heute), kd
        from (select case
                when e is null or f is null or f = 0 or f = 'NaN' or f in ('Infinity', '-Infinity') then null
                else make_date(extract(year from e)::int, extract(month from e)::int, 1)
                     + (trunc(extract(day from e) - f)::int - 1) end as kd
                from (select public.uk_js_tag(left(case when public.uk_js_wahr(v -> 'bis') then public.uk_js_text(v -> 'bis') else '' end, 10)) as e,
                             coalesce(nullif(public.uk_js_zahl(v -> 'kuendigungsfristTage'), 'NaN'), 0) as f) y) x
       where kd is not null and (kd - v_heute) between 0 and v_warn
    loop
      foreach v_drole in array c_empf loop
        familie := 'uk-vertrag';
        quelle_id := 'uk-vertrag:' || v_drole || ':' || a.art || ':' || public.uk_js_text(v -> 'id');
        an := 'dispo:' || v_drole;
        typ := case when a.art = 'ablauf' then 'unterkunft_vertrag_ablauf' else 'unterkunft_kuendigungsfrist' end;
        prioritaet := case when a.tage <= 14 then 'wichtig' else 'info' end;
        titel := case when a.art = 'ablauf'
                   then 'Vertrag endet ' || public.uk_js_berlin_datum(v -> 'bis') || ': ' || case when haus is not null then public.uk_js_text(haus -> 'name') else '' end
                   else 'Kündigungsfrist: ' || public.uk_js_berlin_datum(to_jsonb(to_char(a.deadline, 'YYYY-MM-DD'))) end;
        text := case when haus is not null then public.uk_js_text(haus -> 'name') else public.uk_js_text(v -> 'unterkunftId') end
                || ' · ' || case when public.uk_js_wahr(v -> 'partner') then public.uk_js_text(v -> 'partner') else '' end
                || ' · bis ' || case when public.uk_js_wahr(v -> 'bis') then public.uk_js_text(v -> 'bis') else '—' end;
        return next;
      end loop;
    end loop;
  end loop;
end $$;
revoke all on function public.uk_fristen_soll(date) from public, anon, authenticated;
comment on function public.uk_fristen_soll(date) is
  'AUD-D12-006 (05.11.2026) : die Glocken « Miete » (uk-zahlung:) und « Vertrag » (uk-vertrag:), die UnterkunftUebersicht.jsx an diesem Tag senden würde — dieselben Kennungen, Empfänger und Texte.';

-- ---------------------------------------------------------------------------
-- ② DER LAUF
-- ---------------------------------------------------------------------------
create or replace function public.uk_fristen_glocken(p_heute date default null)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  s record; v_emp uuid; v_besitzer uuid; v_id uuid;
  v_geschr int := 0; v_unver int := 0; v_fremd int := 0; v_ohne int := 0; v_zurueck int := 0; v_n int;
  v_soll text[] := '{}'; v_vor int;
  c_ziel constant jsonb := '{"view": "unterkunft"}';
begin
  if coalesce((select c.value ->> 'unterkunft:fristen_server' from public.app_config c where c.key = 'read_from'), 'an') = 'aus' then
    return jsonb_build_object('lauf', 'aus');
  end if;
  begin
    perform 1 from public.uk_fristen_soll(p_heute);
  exception when others then
    return jsonb_build_object('lauf', 'quelle_unlesbar', 'grund', left(sqlerrm, 300));   -- n°266 : weder senden noch räumen
  end;
  perform set_config('josan.intern', 'on', true);
  for s in select * from public.uk_fristen_soll(p_heute) loop
    v_soll := v_soll || nullif(left(btrim(s.quelle_id), 160), '');
    v_vor := v_geschr;
    v_n := 0;
    for v_emp in select public.glocke_empfaenger(s.an) loop
      v_n := v_n + 1;
      select x.absender_id into v_besitzer from public.notifications x
       where x.empfaenger_id = v_emp and x.quelle_id = nullif(left(btrim(s.quelle_id), 160), '');
      if v_besitzer is not null and exists (select 1 from public.profiles p where p.id = v_besitzer and p.role = 'mitarbeiter') then
        v_fremd := v_fremd + 1; continue;                                    -- E1 ② : bleibt stehen
      end if;
      v_id := null;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, deadline, daten, quelle_id, absender_id)
      -- dieselbe Normalform wie glocke_senden (Titel getrimmt, Text/Kennung gekürzt)
      values (v_emp, s.an, left(s.typ, 60), s.prioritaet::public.notification_prioritaet,
              left(coalesce(nullif(btrim(s.titel), ''), 'Benachrichtigung'), 200),
              nullif(left(coalesce(s.text, ''), 2000), ''), c_ziel,
              null, null, nullif(left(btrim(s.quelle_id), 160), ''), null)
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
    if v_n = 0 then v_ohne := v_ohne + 1; end if;
  end loop;
  -- raeumeAuf je Familie : Präfix + Typen, was nicht im Soll steht
  update public.notifications x set zurueckgezogen_am = now()
   where x.zurueckgezogen_am is null
     and ((x.quelle_id like 'uk-zahlung:%' and x.typ in ('unterkunft_zahlung_faellig', 'unterkunft_zahlung_ueberfaellig'))
       or (x.quelle_id like 'uk-vertrag:%' and x.typ in ('unterkunft_vertrag_ablauf', 'unterkunft_kuendigungsfrist')))
     and not (x.quelle_id = any (v_soll));
  get diagnostics v_zurueck = row_count;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'soll', coalesce(array_length(v_soll, 1), 0),
    'geschrieben', v_geschr, 'unveraendert', v_unver, 'fremder_absender', v_fremd,
    'ohne_empfaenger', v_ohne, 'zurueckgezogen', v_zurueck);
end $$;
revoke all on function public.uk_fristen_glocken(date) from public, anon, authenticated;
comment on function public.uk_fristen_glocken(date) is
  'AUD-D12-006 (05.11.2026) : täglicher Server-Lauf der Unterkunft-Glocken Miete/Vertrag — schreibt uk_fristen_soll wie glocke_senden (gleiche Kennung, kein Zwilling), zieht zurück wie raeumeAuf. Notschalter : read_from["unterkunft:fristen_server"] = "aus".';

-- ---------------------------------------------------------------------------
-- ③ DER TAKT (wie dokumente-blob-nachzug : nur wenn pg_cron da ist)
-- ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('unterkunft-fristen-glocken', '47 5 * * *',
      $job$ select public.uk_fristen_glocken() $job$);
  else
    raise notice 'pg_cron absent — job "unterkunft-fristen-glocken" à activer au staging/prod.';
  end if;
end $$;
