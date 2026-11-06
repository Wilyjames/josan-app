-- =============================================================================
-- LAUF 4 · ma-erreichbarkeit · LOT SUIVANT (06.11.2026) — D4 KENNT DIE
-- GEWÄHRTE ABWESENHEIT ; « LETZTE ERINNERUNG GESENDET AM … » FÜR DIE DISPO.
-- =============================================================================
-- (1) Eine Schicht, die eine GEWÄHRTE Abwesenheit deckt, ist für den
--  Erinnerungs-Lauf nicht offen : keine Glocke, kein Anker für die Stufe,
--  und eine lebende Erinnerung wird zurückgezogen, wenn nichts anderes offen
--  bleibt. DIESELBE Regel wie der Client (src/modules/abwesenheit/deckung.js,
--  deckendeAbwesenheit) :
--   · typ ∈ {urlaub, krank, abwesend}, status = « genehmigt », deletedAt falsy
--     (fehlt, null, false, "", 0) ;
--   · Tag zwischen von und (bis || von), als TEXT verglichen (« YYYY-MM-DD ») ;
--   · Person : mitarbeiterId gesetzt → gleich der maId der ZELLE ; sonst der
--     Name (namens_schluessel) ; die halbe Tage kennt der Client nicht — ein
--     halber Tag deckt wie ein ganzer (identisch) ;
--   · Urlaub : urlaubFreigaben[id] vorhanden (truthy) und status ≠
--     « freigegeben » → deckt NICHT ; urlaubFreigaben[id] fehlt oder null →
--     deckt.
--  DATUM : kein Cast im Vergleich — Text gegen Text, wie der Client (Tour 7, e) :
--   ein von/bis, das kein echtes Datum ist (2026-02-30, 2026-11-31), deckt, WENN
--   der Client es deckt ; GEZÄHLT bleibt es trotzdem (abwesenheit_ungueltig,
--   event_log « bestaetigung_erinnerung.antrag_ungueltig ») — nie eine Ausnahme.
--   Ein Kranker bekommt kein « Schicht bestätigen ».
--  NAME (Tour 7, f) : Leerzeichen-Varianten (NBSP U+00A0, U+2000–U+200A, U+202F,
--   U+3000 …), die der Client mit /\s+/ faltet, werden HIER vor
--   namens_schluessel zu ' ' (bestaetigung_name_norm) — namens_schluessel selbst
--   bleibt unverändert (anderswo benutzt).
--  LESUNG FÄLLT → Lehre des Clients (planAusschluss / urlaubFreigabenLesen) :
--   state:antraege fehlt oder unlesbar → '[]' (niemand ausgenommen) ;
--   state:verwaltung fehlt oder kein Objekt → '{}' (gelesen : Urlaub deckt) ;
--   unlesbar (Cast fällt) → Urlaub deckt NICHT (Krank deckt weiter).
--  KEINE zweite Signatur von bestaetigung_offen (sie bleibt (timestamptz,
--   jsonb, jsonb, jsonb)) : ihre Zeilen tragen jetzt zusätzlich ma_zelle (die
--   maId der Zelle, wie e.maId im Client) ; der Filter sitzt in
--   bestaetigung_offen_anwesend, der Anker (erstes Senden) wird NACH dem
--   Filter gerechnet.
--  KOSTEN : die Anträge werden EINMAL normalisiert (bestaetigung_abwesenheiten),
--   der Vergleich ist ein Anti-Join (maId bzw. Name) — gemessen im Bank.
--
-- (2) bestaetigung_erinnerungen_woche(p_tag) : SECURITY DEFINER, gibt NUR
--  {ma_id, stufe, am} der letzten Erinnerung je Person dieser Woche zurück,
--  einem Dispo-Aufrufer (app_state_drole() in app_state_dispo_profil und
--  Leserecht plan.select) ; sonst 42501. Kein Text, kein Empfänger-Inhalt.
--
-- IDEMPOTENT : drop … if exists / create or replace.
-- ROLLBACK : 20261106120600 erneut ausführen ;
--   drop function if exists public.bestaetigung_erinnerungen_woche(text);
--   drop function if exists public.bestaetigung_offen_anwesend(timestamptz, jsonb, jsonb, jsonb, jsonb, jsonb);
--   drop function if exists public.bestaetigung_abwesenheiten(jsonb, jsonb);
--   drop function if exists public.bestaetigung_iso_tag(text);
--   drop function if exists public.bestaetigung_name_norm(text);
--   drop function if exists public.bestaetigung_trim(text);
-- Bank : src/__tests__/ma-erreichbarkeit/lot-d4-abwesenheit-letzte-pglite.test.js
-- =============================================================================

-- ---------------------------------------------------------------------------
-- ① Ein Datum, das keines ist, wirft nie
-- ---------------------------------------------------------------------------
create or replace function public.bestaetigung_iso_tag(p text)
returns text
language plpgsql immutable set search_path = public, pg_temp as $$
begin
  if p is null or p !~ '^\d{4}-\d{2}-\d{2}$' then return null; end if;
  perform p::date;
  return p;
exception when others then return null;
end $$;
revoke all on function public.bestaetigung_iso_tag(text) from public, anon, authenticated;

-- Tour 8 (m3) : String.prototype.trim — ALLE Leerzeichen und Zeilenenden (ECMAScript : TAB, LF, VT,
--  FF, CR, SP, NBSP, U+1680, U+2000–U+200A, U+2028, U+2029, U+202F, U+205F, U+3000, U+FEFF), nicht nur
--  die ASCII-Leerzeichen von btrim.
-- Motiv als Literal (Escapes der Regex-Engine \t, \uXXXX) : einmal kompiliert, nicht je Zeile gebaut (m5, Kosten)
create or replace function public.bestaetigung_trim(p text)
returns text
language sql immutable set search_path = public, pg_temp as $$
  select regexp_replace(coalesce(p, ''), '^[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+|[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+$', '', 'g')
$$;
revoke all on function public.bestaetigung_trim(text) from public, anon, authenticated;

create or replace function public.bestaetigung_name_norm(p text)
returns text
language sql immutable set search_path = public, pg_temp as $$
  select public.namens_schluessel(regexp_replace(coalesce(p, ''), '[\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]', ' ', 'g'))
$$;
revoke all on function public.bestaetigung_name_norm(text) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- ② Die gewährten, deckenden Abwesenheiten — einmal normalisiert
--    p_freigaben null = Lesung gefallen : Urlaub deckt nicht.
-- ---------------------------------------------------------------------------
create or replace function public.bestaetigung_abwesenheiten(p_antraege jsonb, p_freigaben jsonb)
returns table (von text, bis text, aid text, nk text, gueltig boolean, antrag_id text)
language sql stable security definer set search_path = public, pg_temp as $$
  with roh as (
    select a.v,
           left(public.bestaetigung_trim(a.v ->> 'von'), 10) as von_t,
           left(public.bestaetigung_trim(case when a.v -> 'bis' is null or a.v -> 'bis' in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb)
                           then coalesce(a.v ->> 'von', '') else a.v ->> 'bis' end), 10) as bis_t,
           case when a.v -> 'id' is null or a.v -> 'id' in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb)
                then null else a.v ->> 'id' end as id_t
      from jsonb_array_elements(case when jsonb_typeof(p_antraege) = 'array' then p_antraege else '[]'::jsonb end) a(v)
     where jsonb_typeof(a.v) = 'object'
       and a.v ->> 'typ' in ('urlaub', 'krank', 'abwesend')
       and a.v ->> 'status' = 'genehmigt'
       and (a.v -> 'deletedAt' is null or a.v -> 'deletedAt' in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb))
  ), frei as (
    select r.*, case when r.id_t is null or p_freigaben is null or jsonb_typeof(p_freigaben) <> 'object' then null
                     else p_freigaben -> r.id_t end as f
      from roh r
  )
  select f.von_t, f.bis_t, public.bestaetigung_trim(f.v ->> 'mitarbeiterId'),
         public.bestaetigung_name_norm(f.v ->> 'name'),
         public.bestaetigung_iso_tag(f.von_t) is not null and public.bestaetigung_iso_tag(f.bis_t) is not null,
         f.id_t
    from frei f
   where f.von_t <> ''
     and (f.v ->> 'typ' <> 'urlaub'
          or (p_freigaben is not null
              and not (f.f is not null and f.f not in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb)
                       and coalesce(case when jsonb_typeof(f.f) = 'object' then f.f ->> 'status' end, '') <> 'freigegeben')))
$$;
revoke all on function public.bestaetigung_abwesenheiten(jsonb, jsonb) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- ③ bestaetigung_offen : DIESELBE Signatur (4 Argumente), eine Spalte mehr
-- ---------------------------------------------------------------------------
drop function if exists public.bestaetigung_offen(timestamptz, jsonb, jsonb, jsonb);
drop function if exists public.bestaetigung_offen(timestamptz, jsonb, jsonb, jsonb, jsonb, jsonb);
create function public.bestaetigung_offen(p_jetzt timestamptz, p_wa jsonb, p_conf2 jsonb, p_conf jsonb)
returns table (tag text, wk text, name text, ma_id text, beginn timestamp, erst_gesendet timestamptz, ma_zelle text)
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
  ), liste as (
    -- Tour 9 (mi-1) : die Liste der beim Senden verwaisten Zellen (state:wa_ohne, von
    --  bestaetigung_erinnern als « ohne:<wk> » übergeben) : Einträge « b<bi>:t<d>:p<pi>@<maId der Zelle> »
    select substr(o.key, 6) as wk, split_part(x.eintrag, '@', 1) as pos,
           case when position('@' in x.eintrag) > 0 then substr(x.eintrag, position('@' in x.eintrag) + 1) else '' end as mid,
           exists (select 1 from eff c
                    where c.wk = substr(o.key, 6) and 'b' || c.bi || ':t' || c.d || ':p' || c.pi = split_part(x.eintrag, '@', 1)
                      and public.bestaetigung_trim(coalesce(c.ma_zelle, '')) = public.bestaetigung_trim(
                            case when position('@' in x.eintrag) > 0 then substr(x.eintrag, position('@' in x.eintrag) + 1) else '' end)) as hier
      from jsonb_each_text(p_wa) o(key, value), regexp_split_to_table(o.value, ',') x(eintrag)
     where left(o.key, 5) = 'ohne:' and x.eintrag <> ''
  ), gruppe as (
    -- Tour 10 (mi-1, relecture T9) : DIESELBE Regel wie der Client (planSenden.js listeAufloesen).
    --  Ein Eintrag, an dessen Stelle nicht mehr dieselbe Zelle (wk, maId) steht, wird über seinen
    --  INHALT wiedergefunden : im selben Block, am selben Tag, unter derselben wk und derselben maId,
    --  unter den Zellen, die nicht schon wörtlich gefunden sind — wenn es GENAU so viele sind wie
    --  Einträge zu verorten.
    select l.wk, regexp_replace(l.pos, ':p[^:]*$', '') as bt, public.bestaetigung_trim(l.mid) as mid, count(*) as n
      from liste l where not l.hier group by 1, 2, 3
  ), kand as (
    select g.wk, g.bt, g.mid, g.n, c.bi, c.d, c.pi
      from gruppe g
      left join eff c on c.wk = g.wk and 'b' || c.bi || ':t' || c.d = g.bt
                     and public.bestaetigung_trim(coalesce(c.ma_zelle, '')) = g.mid
                     and not exists (select 1 from liste h where h.hier and h.wk = c.wk
                                       and h.pos = 'b' || c.bi || ':t' || c.d || ':p' || c.pi)
  ), veraltet as (
    -- … sonst (mehrdeutig, unauffindbar : maId gesetzt, Zelle gelöscht) VERALTET : für dieses wk gilt
    --  NICHTS als gesendet (keine Erinnerung, der Client sendet neu und schreibt die Liste neu)
    select k.wk from kand k group by k.wk, k.bt, k.mid, k.n having count(k.pi) <> k.n
  ), gelistet as (
    select l.wk, l.pos from liste l where l.hier
    union
    select k.wk, 'b' || k.bi || ':t' || k.d || ':p' || k.pi from kand k where k.pi is not null
  ), offen as (
    select e.* from pers e
     where e.beginn > (p_jetzt at time zone 'Europe/Berlin')
       and public.kv_ts(p_wa ->> e.wk) is not null
       -- Tour 8 (m1) : eine beim Senden verwaiste Zelle hat NICHTS erhalten — sie ist nicht
       --  « gesendet », auch wenn wk geschrieben ist ; tour 9 (mi-1) : eine veraltete Liste auch nicht
       and not exists (select 1 from gelistet g where g.wk = e.wk and g.pos = 'b' || e.bi || ':t' || e.d || ':p' || e.pi)
       and not exists (select 1 from veraltet v where v.wk = e.wk)
       and coalesce(p_conf2 #>> array[e.wk, 'schichten', 'b' || e.bi || ':t' || e.d || ':p' || e.pi, 'st'], 'offen')
           not in ('bestaetigt', 'abgelehnt')
       and not coalesce(not (p_conf2 ? e.wk) and jsonb_typeof(p_conf -> e.wk) = 'string'
                        and btrim(p_conf ->> e.wk) <> '', false)
  )
  select e.tag, e.wk, e.name, e.ma_id, e.beginn,
         min(public.kv_ts(p_wa ->> e.wk)) over (partition by e.tag, coalesce(e.ma_id, 'wk:' || e.wk)) as erst_gesendet,
         e.ma_zelle
    from offen e
$$;
revoke all on function public.bestaetigung_offen(timestamptz, jsonb, jsonb, jsonb) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- ④ Offen UND nicht durch eine gewährte Abwesenheit gedeckt ; Anker danach
-- ---------------------------------------------------------------------------
create or replace function public.bestaetigung_offen_anwesend(p_jetzt timestamptz, p_wa jsonb, p_conf2 jsonb, p_conf jsonb,
  p_antraege jsonb, p_freigaben jsonb)
returns table (tag text, wk text, name text, ma_id text, beginn timestamp, gesendet timestamptz)
language sql stable security definer set search_path = public, pg_temp as $$
  with abw as materialized (
    -- Tour 7 (e) : auch ungültige Daten — Text gegen Text, wie deckung.js (gezählt im Lauf)
    select a.von, a.bis, a.aid, a.nk from public.bestaetigung_abwesenheiten(p_antraege, p_freigaben) a
  ), o as (
    select x.*, to_char(x.beginn, 'YYYY-MM-DD') as iso, public.bestaetigung_trim(x.ma_zelle) as zid,
           public.bestaetigung_name_norm(x.name) as zk
      from public.bestaetigung_offen(p_jetzt, p_wa, p_conf2, p_conf) x
  )
  select o.tag, o.wk, o.name, o.ma_id, o.beginn, public.kv_ts(p_wa ->> o.wk)
    from o
   -- Tour 8 (m3) : Text gegen Text in Code-Einheiten wie JS (`<`, `>`), unabhängig von der Datenbank-Kollation
   where not exists (select 1 from abw a where a.aid <> '' and a.aid = o.zid
                       and o.iso collate "C" >= a.von collate "C" and o.iso collate "C" <= a.bis collate "C")
     and not exists (select 1 from abw a where a.aid = '' and a.nk <> '' and a.nk = o.zk
                       and o.iso collate "C" >= a.von collate "C" and o.iso collate "C" <= a.bis collate "C")
$$;
revoke all on function public.bestaetigung_offen_anwesend(timestamptz, jsonb, jsonb, jsonb, jsonb, jsonb) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- ⑤ Der Lauf (wie 120600, mit Abwesenheiten)
-- ---------------------------------------------------------------------------
create or replace function public.bestaetigung_erinnern(p_jetzt timestamptz default null)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_jetzt timestamptz := coalesce(p_jetzt, now());
  v_heute date := (coalesce(p_jetzt, now()) at time zone 'Europe/Berlin')::date;
  v_stunde int := extract(hour from (coalesce(p_jetzt, now()) at time zone 'Europe/Berlin'))::int;
  v_wa jsonb; v_conf2 jsonb; v_conf jsonb; v_text text; v_antr jsonb; v_frei jsonb;
  v_antr_unlesbar boolean := false; v_frei_unlesbar boolean := false; v_ungueltig int := 0;
  v_ohne jsonb; v_ohne_unlesbar boolean := false;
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
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g') into strict v_text from public.app_state a where a.key = 'state:wa';
    v_wa := v_text::jsonb;
    if jsonb_typeof(v_wa) <> 'object' then raise exception 'state:wa ist kein Objekt'; end if;
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g') into strict v_text from public.app_state a where a.key = 'state:conf2';
    v_conf2 := v_text::jsonb;
    if jsonb_typeof(v_conf2) <> 'object' then raise exception 'state:conf2 ist kein Objekt'; end if;
  exception when others then
    v_grund := left(sqlerrm, 300);
    perform public.log_event('bestaetigung_erinnerung.quelle_unlesbar', 'app_state', null,
      jsonb_build_object('grund', v_grund, 'stunde', v_stunde));
    return jsonb_build_object('lauf', 'quelle_unlesbar', 'grund', v_grund, 'journalisiert', true,
      'unlesbar_7_tage', (select count(*)::int from public.event_log e
                           where e.typ = 'bestaetigung_erinnerung.quelle_unlesbar' and e.am >= now() - interval '7 days'));
  end;
  -- Tour 9 (kv_spiegel.wa = « an ») : die Liste der beim Senden verwaisten Zellen lebt in
  --  state:wa_ohne ({ <wk>: « b0:t2:p1,… » }), NICHT mehr in state:wa (der Spiegel kvs_wa machte
  --  aus « ohne:<wk> » eine Zeile wochenplan_versand). Sie wird hier als « ohne:<wk> » in v_wa
  --  gelegt : bestaetigung_offen (eine Signatur) liest sie wie bisher. Fehlt sie → leer ;
  --  unlesbar oder kein Objekt → leer UND gesagt (ohne_liste_unlesbar), nie eine Ausnahme.
  begin
    select (select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:wa_ohne') into v_ohne;
    if v_ohne is not null and jsonb_typeof(v_ohne) <> 'object' then v_ohne := null; v_ohne_unlesbar := true; end if;
  exception when others then v_ohne := null; v_ohne_unlesbar := true;
  end;
  v_wa := (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) from jsonb_each(v_wa) x(k, v) where left(k, 5) <> 'ohne:')
          || coalesce((select jsonb_object_agg('ohne:' || k, v) from jsonb_each(v_ohne) x(k, v) where jsonb_typeof(v) = 'string'), '{}'::jsonb);
  begin
    select coalesce((select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:conf'), '{}'::jsonb) into v_conf;
    if jsonb_typeof(v_conf) <> 'object' then v_conf := '{}'::jsonb; end if;
  exception when others then v_conf := '{}'::jsonb;
  end;
  -- Abwesenheiten (Lehre des Clients bei gefallener Lesung, s. Kopf)
  begin
    select coalesce((select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:antraege'), '[]'::jsonb) into v_antr;
    if jsonb_typeof(v_antr) <> 'array' then v_antr := '[]'::jsonb; v_antr_unlesbar := true; end if;
  exception when others then v_antr := '[]'::jsonb; v_antr_unlesbar := true;
  end;
  begin
    select (select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:verwaltung') into v_frei;
    -- wie urlaubFreigabenLesen : fehlt, kein Objekt oder ohne urlaubFreigaben → gelesen, leer ;
    -- nur eine Lesung, die FÄLLT (Cast), heißt « unlesbar »
    v_frei := case when jsonb_typeof(v_frei) = 'object' and jsonb_typeof(v_frei -> 'urlaubFreigaben') = 'object'
                   then v_frei -> 'urlaubFreigaben' else '{}'::jsonb end;
  exception when others then v_frei := null; v_frei_unlesbar := true;
  end;
  select count(*)::int into v_ungueltig from public.bestaetigung_abwesenheiten(v_antr, v_frei) a where not a.gueltig;
  if v_ungueltig > 0 then
    perform public.log_event('bestaetigung_erinnerung.antrag_ungueltig', 'app_state', null,
      jsonb_build_object('anzahl', v_ungueltig, 'ids',
        (select coalesce(jsonb_agg(a.antrag_id), '[]'::jsonb) from (select a.antrag_id from public.bestaetigung_abwesenheiten(v_antr, v_frei) a
          where not a.gueltig limit 20) a)));
  end if;
  perform set_config('josan.intern', 'on', true);
  for x in
    select o.tag, o.ma_id, min(o.gesendet) as gesendet
      from public.bestaetigung_offen_anwesend(v_jetzt, v_wa, v_conf2, v_conf, v_antr, v_frei) o
     group by o.tag, o.ma_id, case when o.ma_id is null then o.wk end
  loop
    v_personen := v_personen + 1;
    if x.ma_id is null then v_ohne_ma := v_ohne_ma + 1; continue; end if;
    v_basis := 'bestaetigung-erinnerung:' || x.tag || ':' || x.ma_id || ':';
    update public.notifications n set zurueckgezogen_am = now()
     where n.zurueckgezogen_am is null and n.quelle_id like v_basis || '%' and n.created_at < x.gesendet
       and n.quelle_id <> v_basis || '2';
    get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
    v_tage := v_heute - (x.gesendet at time zone 'Europe/Berlin')::date;
    v_stufe := case when v_tage >= 3 then 2 when v_tage >= 1 then 1 else 0 end;
    select max((substring(n.quelle_id from ':(\d+)$'))::int) into v_alt from public.notifications n
     where n.zurueckgezogen_am is null and n.quelle_id like v_basis || '%';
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

  update public.notifications n set zurueckgezogen_am = now()
   where n.zurueckgezogen_am is null and n.typ = 'bestaetigung_erinnerung'
     and n.quelle_id like 'bestaetigung-erinnerung:%'
     and not exists (select 1 from public.bestaetigung_offen_anwesend(v_jetzt, v_wa, v_conf2, v_conf, v_antr, v_frei) o
                      where o.ma_id is not null
                        and n.quelle_id like 'bestaetigung-erinnerung:' || o.tag || ':' || o.ma_id || ':%');
  get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'personen', v_personen, 'erinnert', v_erinnert,
    'unveraendert', v_unver, 'zurueckgezogen', v_zurueck, 'ohne_ma', v_ohne_ma,
    'abwesenheit_ungueltig', v_ungueltig, 'antraege_unlesbar', v_antr_unlesbar, 'freigaben_unlesbar', v_frei_unlesbar,
    'ohne_liste_unlesbar', v_ohne_unlesbar);
end $$;
revoke all on function public.bestaetigung_erinnern(timestamptz) from public, anon, authenticated;
comment on function public.bestaetigung_erinnern(timestamptz) is
  'LAUF 4 · D4 (06.11.2026) : Erinnerung an offene Schicht-Bestätigungen aus den echten Daten (state:wa, state:conf2, Plan-Tabellen) — Stufe 1 ab Berliner Tag J+1 des Sendens, Stufe 2 ab J+3, höchstens zwei, nie nach Schichtbeginn, nie nachts ; eine durch eine GEWÄHRTE Abwesenheit gedeckte Schicht ist nicht offen (Regel von deckung.js, 20261106150200). Notschalter : read_from["bestaetigung:erinnerung_server"] = "aus".';

-- ---------------------------------------------------------------------------
-- ⑥ « Letzte Erinnerung gesendet am … » — nur {ma_id, stufe, am}, nur für die Dispo
-- ---------------------------------------------------------------------------
create or replace function public.bestaetigung_erinnerungen_woche(p_tag text)
returns table (ma_id text, stufe int, am timestamptz)
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v_drole text := public.app_state_drole();
begin
  if v_drole is null or not exists (select 1 from public.app_state_dispo_profil d where d.drole = v_drole)
     or not public.app_state_lese_recht('plan.select') then
    raise exception 'nicht berechtigt' using errcode = '42501';
  end if;
  if coalesce(p_tag, '') = '' or position(':' in p_tag) > 0 then return; end if;
  return query
    select distinct on (k.mid) k.mid, k.st, k.am
      from (select substring(n.quelle_id from length('bestaetigung-erinnerung:' || p_tag || ':') + 1
                             for length(n.quelle_id) - length('bestaetigung-erinnerung:' || p_tag || ':') - length(substring(n.quelle_id from ':(\d+)$')) - 1) as mid,
                   (substring(n.quelle_id from ':(\d+)$'))::int as st,
                   n.created_at as am
              from public.notifications n
             where n.typ = 'bestaetigung_erinnerung'
               and left(n.quelle_id, length('bestaetigung-erinnerung:' || p_tag || ':')) = 'bestaetigung-erinnerung:' || p_tag || ':'
               and n.quelle_id ~ ':\d+$') k
     where k.mid <> ''
     order by k.mid, k.am desc, k.st desc;
end $$;
revoke all on function public.bestaetigung_erinnerungen_woche(text) from public, anon;
grant execute on function public.bestaetigung_erinnerungen_woche(text) to authenticated, service_role;
comment on function public.bestaetigung_erinnerungen_woche(text) is
  'LAUF 4 · ma-erreichbarkeit (06.11.2026, 20261106150200) : die letzte Bestätigungs-Erinnerung je Person einer Woche — nur {ma_id, stufe, am}, nur für einen Dispo-Aufrufer mit plan.select (sonst 42501).';
