-- =============================================================================
-- AUDIT 05.11.2026 · LOT E4 · NEU-SRV-01 — event_log.am = UHR DES BROWSERS,
-- NACH OBEN NICHT HART BEGRENZT : HÖCHSTENS now() + 5 MIN.
-- =============================================================================
-- BEFUND (Recensement 05.11., lesend) :
--  · Staging : 302 Zeilen quelle_key = 'verlauf' mit am vom 25. bis 30.11.2026
--    (Kampagnen-Konten p-rolle-* / p-vt2609-*, Bank mit vorgestellter Uhr).
--    ALLE tragen payload.uebernommen_aus (state:eventlog_tag_2026-11-26 …) :
--    sie kamen über verlauf_uebernahme_aus_kv (20261026200700 ⑤), deren
--    `am := coalesce(ts, now())` KEINE Grenze hat. Prod : 0 Zeilen.
--  · verlauf_anhaengen (20261031161400) begrenzt schon : ts ausserhalb von
--    [now() − 35 Tage ; now() + 10 min] → am = now() (Serverzeit), der
--    Original-ts bleibt in payload.ts_client. 10 min nach vorn = eine Zeile
--    darf bis zu 10 min « in der Zukunft » oben im Verlauf stehen.
--  · eventlog_kv_eintrag (der Spiegel Tabelle → state:eventlog) gibt den
--    Client-ts weiter, wenn er höchstens 10 min vorgeht.
--
-- WAS (Regel überall dieselbe : ein ts, der mehr als 5 min vorgeht, gilt
--  nicht — am = now(), wie es verlauf_anhaengen heute schon für > 10 min tut ;
--  damit gilt immer am ≤ now() + 5 min) :
--  ① verlauf_anhaengen : Grenze 10 → 5 min (Körper sonst Wort für Wort ;
--    ts_client bleibt im payload wie bisher).
--  ② eventlog_kv_eintrag : dieselbe Grenze (5 min) für den ts der KV-Kopie.
--  ③ verlauf_uebernahme_aus_kv : am = now(), wenn ts fehlt oder mehr als
--    5 min vorgeht ; der Original-ts geht NEU als payload.ts_client mit
--    (wie bei verlauf_anhaengen).
--  Jede Ersetzung wird am Körper geprüft (genau EINE Stelle) — sonst Fehler,
--  nichts wird still übersprungen.
--
-- NICHT GEÄNDERT : Signaturen, Rechte, die untere Grenze (35 Tage, Rückspiel),
--  die Spalten, die Policies, die Daten (die 302 Staging-Zeilen : Skript
--  docs/BUSINESS-AUDIT-20261105-E4/ ; ARCHIVIEREN, nie löschen).
--
-- ROLLBACK : dieselben drei Ersetzungen rückwärts (Funktion für Funktion,
--  create or replace aus 20261031161400 ① ② und 20261026200700 ⑤).
-- REJOUABLE : schon ersetzt → NOTICE, nichts geändert.
-- Bank : src/__tests__/audit-e4/e4-verlauf-am-begrenzt-pglite.test.js
-- =============================================================================

do $do$
declare
  r record;
  v_def text;
  v_neu text;
  v_n   int;
begin
  for r in
    select * from (values
      ('public.verlauf_anhaengen(jsonb)'::regprocedure,
       $a$v_ts > now() + interval '10 minutes'$a$, $a$v_ts > now() + interval '5 minutes'$a$),
      ('public.eventlog_kv_eintrag(public.event_log)'::regprocedure,
       $a$v_ts <= now() + interval '10 minutes'$a$, $a$v_ts <= now() + interval '5 minutes'$a$),
      ('public.verlauf_uebernahme_aus_kv(boolean)'::regprocedure,
       $a$(coalesce(v_ts, now()), coalesce(v_dom, 'app')$a$,
       $a$(case when v_ts is null or v_ts > now() + interval '5 minutes' then now() else v_ts end, coalesce(v_dom, 'app')$a$),
      ('public.verlauf_uebernahme_aus_kv(boolean)'::regprocedure,
       $a$'uebernommen_aus', z.key, 'domaene_roh'$a$,
       $a$'uebernommen_aus', z.key, 'ts_client', e ->> 'ts', 'domaene_roh'$a$)
    ) t(fn, alt, neu)
  loop
    v_def := pg_get_functiondef(r.fn);
    if position(r.neu in v_def) > 0 then
      raise notice 'E4 NEU-SRV-01 : % trägt die neue Fassung schon', r.fn;
      continue;
    end if;
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then
      raise exception 'E4 NEU-SRV-01 : % — erwartet genau 1 Stelle « % », gefunden %', r.fn, r.alt, v_n;
    end if;
    v_neu := replace(v_def, r.alt, r.neu);
    execute v_neu;
  end loop;
end
$do$;

-- die Rechte wie bisher (create or replace behält sie ; ausdrücklich, falls eine Welt abweicht)
revoke all on function public.verlauf_anhaengen(jsonb) from public, anon;
grant execute on function public.verlauf_anhaengen(jsonb) to authenticated, service_role;
revoke all on function public.eventlog_kv_eintrag(public.event_log) from public, anon, authenticated;
revoke all on function public.verlauf_uebernahme_aus_kv(boolean) from public, anon, authenticated, service_role;
