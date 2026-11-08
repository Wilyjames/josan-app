-- =============================================================================
-- LOT S2 (03.11.2026) · M7 — ZWEI FUNKTIONEN, DIE KEIN CLIENT RUFT, UND DAS
-- SCHEMA net.
-- =============================================================================
-- ① tankbeleg_doppel_sha(text) und c12_doppelte_konten() : SECURITY DEFINER,
--   EXECUTE für authenticated (Prod + Staging 03.11.2026).
--   · tankbeleg_doppel_sha rechnet die sha256 der OCTETS einer beliebigen
--     Datei 'file:<id>' — mit den Rechten des Eigentümers : ein Konto konnte
--     so den Inhalt einer Datei, die es nicht lesen darf, gegen eine Vermutung
--     prüfen. Gerufen nur aus tankbeleg_doppel_pruefen (SECURITY DEFINER,
--     Eigentümer postgres : der Aufruf läuft als postgres, der Entzug ändert
--     dort nichts) und von der Korrektur nur-produktion/20261028_… (Eigentümer).
--   · c12_doppelte_konten listet JEDE Akte mit mehreren Konten und deren
--     Konto-ids. Kein Aufruf in src/ oder supabase/functions/ (src/lib/
--     d1Bereinigung.js ist ein JS-Spiegel, kein RPC) ; die Liste geht an den
--     Inhaber (service_role / Eigentümer).
--   → revoke execute from authenticated (service_role behält ; anon hatte nie).
--
-- ② Schema net (pg_net) : USAGE für anon UND authenticated, und jede Funktion
--   (http_get, http_post, http_delete …) EXECUTE für PUBLIC (Grant von
--   supabase_admin). Ein Konto konnte also per /rest/v1/rpc nicht, aber per
--   jeder eigenen SQL-Funktion INVOKER (oder einer künftigen) beliebige
--   Anfragen vom Server aus schicken. Kein Client-Pfad braucht net : die
--   Aufrufer (push_uhr_ticken, waechter_uhr_ticken) sind SECURITY DEFINER des
--   Eigentümers und laufen aus pg_cron.
--   → revoke usage on schema net from anon, authenticated ; revoke execute
--     der net-Funktionen from public, anon, authenticated.
--   ACHTUNG : die Rechte wurden von supabase_admin vergeben ; postgres kann sie
--   nur entziehen, wenn es diese Rolle erben darf. Sonst gibt Postgres eine
--   WARNING und entzieht nichts — darum prüft der Block danach und meldet in
--   einer NOTICE, was wirklich gilt (nach der Anwendung ablesen !).
--
-- ROLLBACK :
--   grant execute on function public.tankbeleg_doppel_sha(text) to authenticated;
--   grant execute on function public.c12_doppelte_konten() to authenticated;
--   grant usage on schema net to anon, authenticated;
--   (die net-Funktionen : grant execute on all functions in schema net to public)
-- Bank : src/__tests__/s2/s2-rechte-pglite.test.js
-- =============================================================================

do $s2$
declare
  f regprocedure;
  g text;
begin
  -- ① (eine Welt ohne die Funktion — z. B. eine Bank ohne ihre Migration — wird übersprungen)
  foreach g in array array['public.tankbeleg_doppel_sha(text)', 'public.c12_doppelte_konten()'] loop
    if to_regprocedure(g) is null then
      raise notice 'S2 M7 : % fehlt — übersprungen', g;
      continue;
    end if;
    execute format('revoke execute on function %s from public, anon, authenticated', g);
    execute format('grant execute on function %s to service_role', g);
  end loop;

  if to_regnamespace('net') is null then
    raise notice 'S2 M7 : Schema net fehlt — nichts zu tun';
    return;
  end if;
  begin
    revoke usage on schema net from anon, authenticated;
  exception when insufficient_privilege then
    raise notice 'S2 M7 : USAGE auf net nicht entziehbar (%)', sqlerrm;
  end;
  for f in select p.oid::regprocedure from pg_proc p where p.pronamespace = 'net'::regnamespace loop
    begin
      execute format('revoke execute on function %s from public, anon, authenticated', f);
    exception when insufficient_privilege then
      raise notice 'S2 M7 : % nicht entziehbar (%)', f, sqlerrm;
    end;
  end loop;
  raise notice 'S2 M7 : net USAGE anon=% authenticated=% · http_post EXECUTE authenticated=%',
    has_schema_privilege('anon', 'net', 'USAGE'), has_schema_privilege('authenticated', 'net', 'USAGE'),
    coalesce((select bool_or(has_function_privilege('authenticated', p.oid, 'EXECUTE'))
                from pg_proc p where p.pronamespace = 'net'::regnamespace and p.proname = 'http_post'), false);
end $s2$;
