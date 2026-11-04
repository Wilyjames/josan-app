-- =============================================================================
-- AUDIT 04.11.2026 · AUD-BACK-G6-005 — DER SERVER LIEST DIE UHRZEIT ANDERS ALS
-- DAS ECRAN.
-- =============================================================================
-- BEFUND (Staging, nur lesend) : 1 692 / 2 009 Schichten ohne von/bis — fast
--  alle ohne uhrzeit_text (kein Fehler : leerer Tag) ; 6 MIT uhrzeit_text aber
--  ohne von. Ursache : plan_woche_schreiben_kern und uebernahme_plan_woche
--  nehmen nur « HH:MM »-Vorkommen (regexp '([0-9]{1,2}:[0-9]{2})') ; der
--  Client (splitUhrzeit, src/lib/format.js:223) liest auch « 07.00-15.30 ».
--  Und ein « 25:00 » liess die ganze Schreibung der Woche mit 22007 fallen
--  (v_hm[1]::time).
--
-- WAS : public.plan_uhrzeit_teile(text) → text[] (0–2 « HH:MM ») :
--  ① die Regel des Clients : ^(\d{1,2}[:.]\d{2})\s*[-–]\s*(\d{1,2}[:.]\d{2})
--     (nach btrim), « . » → « : » ;
--  ② sonst wie bisher jedes « HH:MM »-Vorkommen (ein « ab 07:00 » gibt weiter
--     von ohne bis) ;
--  ③ nur gültige Uhrzeiten (00:00–23:59, 24:00) : eine ungültige wird
--     weggelassen statt die Woche fallen zu lassen.
--  Die zwei Funktionen werden aus ihrer GELTENDEN Fassung umgeschrieben (nur
--  der Ausdruck für v_hm ; Marke aud_g6_005), wie 20261104030100.
--
-- NICHT GEÄNDERT : keine bestehende Schicht (kein Nachzug : von/bis zu setzen
--  zählte die Version hoch und nähme den Bestätigungen ihren Haken ; die
--  nächste Schreibung des Kastens trägt die Zeit). Kein CHECK
--  (von is null) = (bis is null) : « ab 07:00 » ist ein gewollter Plan.
--
-- ROLLBACK : die Fassungen aus 20261103120600 / 20261011140000 erneut einspielen
--  (danach 20261104030100) ; drop function if exists public.plan_uhrzeit_teile(text);
-- Bank : src/__tests__/audit-g6/g6-uhrzeit-pglite.test.js
-- =============================================================================

create or replace function public.plan_uhrzeit_teile(p_text text)
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  with t as (select btrim(coalesce(p_text, '')) s),
  roh as (
    select coalesce(
      (select array[replace(m[1], '.', ':'), replace(m[2], '.', ':')]
         from t, regexp_match(t.s, '^([0-9]{1,2}[:.][0-9]{2})\s*[-–]\s*([0-9]{1,2}[:.][0-9]{2})') m where m is not null),
      (select coalesce(array_agg(m[1] order by n), '{}') from t, regexp_matches(t.s, '([0-9]{1,2}:[0-9]{2})', 'g') with ordinality x(m, n))) a)
  select coalesce(array_agg(lpad(split_part(z, ':', 1), 2, '0') || ':' || split_part(z, ':', 2) order by n), '{}')
    from roh, unnest(roh.a) with ordinality u(z, n)
   where n <= 2
     and (split_part(z, ':', 1)::int < 24 and split_part(z, ':', 2)::int < 60
          or split_part(z, ':', 1)::int = 24 and split_part(z, ':', 2)::int = 0)
$$;
revoke all on function public.plan_uhrzeit_teile(text) from public, anon;
grant execute on function public.plan_uhrzeit_teile(text) to authenticated, service_role;
comment on function public.plan_uhrzeit_teile(text) is
  'AUD-BACK-G6-005 (04.11.2026) : von/bis aus dem Uhrzeit-Text, Regel von splitUhrzeit (src/lib/format.js), nur gültige Zeiten.';

do $$
declare
  v_fn  text;
  v_def text;
  v_neu text;
  v_alt constant text := 'array(select m[1] from regexp_matches(v_uhr, ''([0-9]{1,2}:[0-9]{2})'', ''g'') as m)';
begin
  foreach v_fn in array array['plan_woche_schreiben_kern(text,jsonb,jsonb)', 'uebernahme_plan_woche(text)'] loop
    if to_regprocedure('public.' || v_fn) is null then
      raise notice 'AUD-BACK-G6-005 : % fehlt — übersprungen', v_fn;
      continue;
    end if;
    v_def := pg_get_functiondef(('public.' || v_fn)::regprocedure);
    if position('aud_g6_005' in v_def) > 0 then continue; end if;
    if position(v_alt in v_def) = 0 then
      raise exception 'AUD-BACK-G6-005 : die Uhrzeit-Zerlegung in % hat nicht die erwartete Form — nichts geändert', v_fn;
    end if;
    v_neu := replace(v_def, v_alt, 'public.plan_uhrzeit_teile(v_uhr) /* aud_g6_005 */');
    execute v_neu;
  end loop;
end $$;
