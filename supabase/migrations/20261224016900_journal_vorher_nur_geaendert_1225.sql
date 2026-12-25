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
-- WAS :
--  ① audit_payload_voll(payload) : baut alt wieder ganz auf. Für alte Zeilen und
--     für jede andere Form gibt sie den Wert unverändert zurück.
--  ② audit_zeile() : alt = nur die geänderten Spalten.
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

do $$
declare
  f record;
  v_def text;
begin
  for f in select * from (values
      ('public.audit_zeile()', 'v_payload := jsonb_build_object(''alt'', to_jsonb(old), ''neu'', to_jsonb(new));',
       'v_payload := jsonb_build_object(''alt'', (select coalesce(jsonb_object_agg(a.key, a.value), ''{}''::jsonb) from jsonb_each(to_jsonb(old)) a'
       || E'\n                                            where a.value::text is distinct from (v_zeile -> a.key)::text), ''neu'', v_zeile);   -- 1225 : nur geändert'),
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
