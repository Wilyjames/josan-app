-- =============================================================================
-- JOURNAL SCHLANKER (25.12.2026, K7) — bei einer Änderung steht unter « alt » nur
-- noch, was sich geändert hat. « neu » bleibt die ganze Zeile. NUR NEUE ZEILEN.
-- =============================================================================
-- CONSTAT : audit_zeile() schreibt bei jedem UPDATE die ganze Zeile zweimal
--  (alt + neu, Spaltennamen inbegriffen), auf rund 150 Tabellen. Unter 2 KB
--  verdichtet Postgres nichts : daher rund 900 Bytes je Zeile in event_log
--  (Produktion 25.12. : 189 260 Zeilen, 170,8 Mo Zeilen).
--
-- NICHTS GEHT VERLOREN : eine Spalte, die unter alt fehlt, war gleich wie unter
--  neu. Die ganze alte Zeile = neu || alt = audit_payload_voll(payload) -> 'alt'.
--  Verglichen wird der TEXT jedes Werts (1.0 und 1.00 gelten als verschieden) :
--  der Rückbau ist Zeichen für Zeichen der von heute.
--
-- GROSSE OBJEKTE (COORD, 25.12., gemessen in Produktion : 13,82 von 14,27 Mo in
--  7 Tagen sind 261 Zeilen app_config.update ; jede geschaltete clé schrieb
--  read_from GANZ, zweimal) : ist eine Spalte in alt und neu ein jsonb-Objekt und
--  grösser als 4 KB, stehen unter alt UND neu nur die geänderten Schlüssel.
--  "teil" nennt die Spalte und die md5 des GANZEN Objekts vorher und nachher.
--  Der ganze Stand = die Zeile von heute (oder die gelöschte, die ganz im Journal
--  steht), Änderung für Änderung zurückgerechnet : audit_zeile_verlauf(). Jeder
--  Schritt wird an der md5 geprüft ; stimmt eine nicht (die Tabelle wurde am
--  Journal vorbei geändert), sagt « geprueft » = false, statt etwas zu behaupten.
--
-- WAS :
--  ① audit_payload_voll(payload) : baut alt wieder ganz auf. Für alte Zeilen und
--     für jede andere Form gibt sie den Wert unverändert zurück.
--  ② audit_zeile() : alt = nur die geänderten Spalten ; grosse Objekte wie oben
--     (audit_objekt_diff, audit_payload_schlank).
--  ③ Die zwei Leser von alt aus audit_zeile lesen durch ① : audit_med_verdeckt
--     (sonst würde sie MEHR verdecken als heute) und audit_g6_funktionen_aus_spur.
--
-- NICHT GEÄNDERT : keine vorhandene Zeile (die Beweiskette audit_kette hält sie),
--  kein Recht, keine Policy, kein Index ; das Verlauf liest nur quelle_key =
--  'verlauf' und diese Zeilen kommen nicht aus audit_zeile.
-- REJOUABLE. ROLLBACK : supabase/rollback/20261224016900_…_inverse.sql (die bis
--  dahin schlank geschriebenen Zeilen bleiben über ① lesbar).
-- Banc : src/__tests__/w4/journal-vorher-1225-pglite.test.js
-- =============================================================================

create or replace function public.audit_payload_voll(p_payload jsonb)
returns jsonb language sql immutable parallel safe set search_path to 'pg_catalog'
as $$
  select case when jsonb_typeof(p_payload) = 'object' and jsonb_typeof(p_payload -> 'alt') = 'object' and jsonb_typeof(p_payload -> 'neu') = 'object'
              then p_payload || jsonb_build_object('alt', (p_payload -> 'neu') || (p_payload -> 'alt'))
              else p_payload end
$$;
revoke all on function public.audit_payload_voll(jsonb) from public, anon;
grant execute on function public.audit_payload_voll(jsonb) to authenticated, service_role;


-- Was in a anders ist als in b (oder in b fehlt), mit den Werten von a.
create or replace function public.audit_objekt_diff(a jsonb, b jsonb)
returns jsonb language sql immutable parallel safe set search_path to 'pg_catalog'
as $$
  select coalesce(jsonb_object_agg(x.key, x.value), '{}'::jsonb) from jsonb_each(a) x where x.value::text is distinct from (b -> x.key)::text
$$;
revoke all on function public.audit_objekt_diff(jsonb, jsonb) from public, anon, authenticated;

create or replace function public.audit_payload_schlank(p_alt jsonb, p_neu jsonb)
returns jsonb language plpgsql immutable parallel safe set search_path to 'public', 'pg_catalog'
as $$
declare
  v_alt  jsonb := public.audit_objekt_diff(p_alt, p_neu);
  v_neu  jsonb := p_neu;
  v_teil jsonb := '{}'::jsonb;
  c text; n jsonb; a jsonb;
begin
  for c, n in select x.key, x.value from jsonb_each(p_neu) x where jsonb_typeof(x.value) = 'object' loop
    a := p_alt -> c;
    continue when jsonb_typeof(a) is distinct from 'object' or greatest(pg_column_size(n), pg_column_size(a)) <= 4096;
    v_teil := v_teil || jsonb_build_object(c, jsonb_build_object('alt', md5(a::text), 'neu', md5(n::text)));
    v_neu := v_neu || jsonb_build_object(c, public.audit_objekt_diff(n, a));
    if v_alt ? c then v_alt := v_alt || jsonb_build_object(c, public.audit_objekt_diff(a, n)); end if;
  end loop;
  return jsonb_build_object('alt', v_alt, 'neu', v_neu) || case when v_teil = '{}'::jsonb then '{}'::jsonb else jsonb_build_object('teil', v_teil) end;
end;
$$;
revoke all on function public.audit_payload_schlank(jsonb, jsonb) from public, anon, authenticated;

-- Ein Ereignis ganz machen. p_danach = die GANZE Zeile direkt nach dem Ereignis.
create or replace function public.audit_payload_ganz(p_payload jsonb, p_danach jsonb)
returns jsonb language plpgsql immutable parallel safe set search_path to 'public', 'pg_catalog'
as $$
declare
  v_neu jsonb := p_payload -> 'neu';
  v_alt jsonb;
  c text;
begin
  if jsonb_typeof(p_payload -> 'teil') is distinct from 'object' then return public.audit_payload_voll(p_payload); end if;
  v_alt := v_neu || (p_payload -> 'alt');
  for c in select jsonb_object_keys(p_payload -> 'teil') loop
    v_alt := v_alt || jsonb_build_object(c, ((p_danach -> c) - array(select jsonb_object_keys(v_neu -> c))) || coalesce(p_payload -> 'alt' -> c, '{}'::jsonb));
    v_neu := v_neu || jsonb_build_object(c, p_danach -> c);
  end loop;
  return jsonb_build_object('alt', v_alt, 'neu', v_neu);
end;
$$;
revoke all on function public.audit_payload_ganz(jsonb, jsonb) from public, anon, authenticated;

-- Die Geschichte EINER Zeile, jede Änderung mit ganzem alt und neu, neueste zuerst.
--  select * from audit_zeile_verlauf('app_config', '{"key":"read_from"}', now() - interval '7 days');
--  Nur service_role : hier kämen Spalten vorbei, die das Journal für andere verdeckt.
create or replace function public.audit_zeile_verlauf(p_tabelle text, p_zeile jsonb, p_seit timestamptz)
returns table (id bigint, am timestamptz, typ text, payload jsonb, geprueft boolean)
language plpgsql stable security definer set search_path to 'public', 'pg_temp'
as $$
declare
  v_stand jsonb;
  e record;
  v jsonb;
begin
  if p_tabelle !~ '^[a-z_][a-z0-9_]*$' or to_regclass('public.' || p_tabelle) is null or coalesce(p_zeile, '{}'::jsonb) = '{}'::jsonb then
    raise exception 'audit_zeile_verlauf : Tabelle oder Zeile unbekannt' using errcode = '22023';
  end if;
  execute format('select to_jsonb(t) from public.%I t where to_jsonb(t) @> $1 limit 1', p_tabelle) into v_stand using p_zeile;
  for e in select l.id, l.am, l.typ, l.payload from public.event_log l
            where l.tabelle = p_tabelle and l.am >= p_seit and l.typ in (p_tabelle || '.insert', p_tabelle || '.update', p_tabelle || '.delete')
              and case when l.typ like '%.update' then l.payload -> 'neu' else l.payload end @> p_zeile
            order by l.am desc, l.id desc
  loop
    if e.typ like '%.update' then
      v := public.audit_payload_ganz(e.payload, v_stand);
      geprueft := not exists (select 1 from jsonb_each(coalesce(e.payload -> 'teil', '{}'::jsonb)) t
                               where md5((v -> 'neu' -> t.key)::text) is distinct from t.value ->> 'neu' or md5((v -> 'alt' -> t.key)::text) is distinct from t.value ->> 'alt');
      v_stand := v -> 'alt';
    else
      v := e.payload; geprueft := true;
      v_stand := case when e.typ like '%.delete' then e.payload end;
    end if;
    id := e.id; am := e.am; typ := e.typ; payload := v;
    return next;
  end loop;
end;
$$;
revoke all on function public.audit_zeile_verlauf(text, jsonb, timestamptz) from public, anon, authenticated;
grant execute on function public.audit_zeile_verlauf(text, jsonb, timestamptz) to service_role;

do $$
declare
  f record;
  v_def text;
begin
  for f in select * from (values
      ('public.audit_zeile()', 'v_payload := jsonb_build_object(''alt'', to_jsonb(old), ''neu'', to_jsonb(new));',
       'v_payload := public.audit_payload_schlank(to_jsonb(old), v_zeile);   -- 1225 : nur geändert'),
      ('public.audit_med_verdeckt(jsonb)', 'p_payload -> ''alt''], null);', 'public.audit_payload_voll(p_payload) -> ''alt''], null);   -- 1225'),
      ((select p.oid::regprocedure::text from pg_proc p where p.proname = 'audit_g6_funktionen_aus_spur' and p.pronamespace = 'public'::regnamespace limit 1), '.payload -> ''alt'' -> ''funktionen''', null)
    ) x(fn, anker, ersatz)
  loop
    continue when f.fn is null;   -- die Reparatur-Funktion ist nicht überall gesetzt
    if to_regprocedure(f.fn) is null then raise exception 'JOURNAL 1225 : % fehlt', f.fn; end if;
    v_def := pg_get_functiondef(to_regprocedure(f.fn));
    if f.ersatz is null then
      -- e.payload / s.payload : jede Stelle liest alt über audit_payload_voll
      if position('audit_payload_voll' in v_def) = 0 then
        if position(f.anker in v_def) = 0 then raise exception 'JOURNAL 1225 : Anker in % fehlt', f.fn; end if;
        execute regexp_replace(v_def, '\m([es])\.payload -> ''alt'' -> ''funktionen''', 'public.audit_payload_voll(\1.payload) -> ''alt'' -> ''funktionen''', 'g');
      end if;
    elsif position('1225' in v_def) = 0 then
      if (length(v_def) - length(replace(v_def, f.anker, ''))) / length(f.anker) <> 1 then
        raise exception 'JOURNAL 1225 : Anker in % nicht genau einmal da', f.fn;
      end if;
      execute replace(v_def, f.anker, f.ersatz);
    end if;
  end loop;
end $$;
