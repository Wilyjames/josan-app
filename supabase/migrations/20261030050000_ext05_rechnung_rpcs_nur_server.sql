-- =============================================================================
--  EXT-05b · 3.5 (28.10.2026) — DIE RECHNUNGS-RPC SIND NUR NOCH FÜR DEN SERVER.
--  Auftrag: Koordinator, PR #20, Option (a) « für Clients sperren ».
--
--  Befund (lesend, manifest-produktion.json): rechnung_zeitraum_zuordnen,
--  rechnung_nr_zuordnen, rechnung_zuordnen und rechnung_zuordnung_bestaetigen
--  sind für `authenticated` ausführbar (exec=authenticated,service_role).
--  rechnung_vorschlag_generieren ist seit A01 (20261026100000) schon zu; die
--  Schleife unten nimmt sie trotzdem mit, damit die Fünf an EINER Stelle stehen.
--  Jede dieser RPC schreibt rechnung_zuordnungen, ohne Monatssperre und ohne
--  Vermerk « nach Abschluss » — die Regel der App lebt im KV-Repository
--  (src/modules/ln/rechnungRepository.js), nicht hier.
--
--  Beleg, dass niemand sie mit Nutzer-JWT ruft (28.10.2026):
--   - src/: kein `.rpc("rechnung…")`; die dynamischen rpc(fn)-Helfer
--     (statistik, bestaetigung, kraftstoff, dokument) rufen andere Namen.
--   - supabase/functions/: kein Aufruf.
--   - scripts/ (ohne Bänke): nur ein Name in einer Probenliste des Schirms,
--     kein Aufruf.
--   - SQL: einzig der Trigger aus 20260717300002 ruft
--     rechnung_vorschlag_generieren; Trigger prüfen EXECUTE nicht beim
--     Auslösen, und A01 hat den Weg schon belegt.
--  service_role behält EXECUTE.
--
--  ALTBESTAND — NICHT LESEN, OHNE VORHER ZU REPARIEREN:
--  rechnung_zuordnungen und agg_kosten_baustelle sind Altbestand; kein
--  Bildschirm der App liest sie (die App rechnet aus dem KV `state:rechnreg`).
--  Der Trigger trg_45_erloes (20260718700000) bucht je Zuordnungszeile
--  `coalesce(new.betrag_anteil, r.betrag, 0)`: ohne betrag_anteil landet der
--  VOLLE Rechnungsbetrag auf JEDER Baustelle — eine Rechnung über zwei
--  Baustellen zählt ihren Erlös doppelt, und Gutschriften mindern nichts.
--  Diese Verdopplung muss behoben sein, BEVOR irgendein Bildschirm auf diese
--  Tabellen umgestellt wird. Keine SQL-Nachbildung der Regel hier (Auftrag).
--
--  Rejouierbar: revoke/grant sind idempotent, die Schleife läuft über alle
--  Überladungen nach Namen.
--
--  ROLLBACK (von Hand, SQL-Editor):
--   do $$ declare p regprocedure; begin
--     for p in select pr.oid::regprocedure from pg_proc pr
--                join pg_namespace n on n.oid = pr.pronamespace
--               where n.nspname = 'public' and pr.proname in (
--                 'rechnung_zeitraum_zuordnen', 'rechnung_nr_zuordnen',
--                 'rechnung_zuordnen', 'rechnung_zuordnung_bestaetigen')
--     loop execute format('grant execute on function %s to authenticated', p);
--     end loop; end $$;
--   (rechnung_vorschlag_generieren bleibt zu, wie seit A01.)
-- =============================================================================

do $$
declare
  p regprocedure;
  offen int;
  fehlt int;
begin
  for p in
    select pr.oid::regprocedure
      from pg_proc pr join pg_namespace n on n.oid = pr.pronamespace
     where n.nspname = 'public'
       and pr.proname in ('rechnung_zeitraum_zuordnen', 'rechnung_nr_zuordnen',
                          'rechnung_zuordnen', 'rechnung_zuordnung_bestaetigen',
                          'rechnung_vorschlag_generieren')
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', p);
    execute format('grant execute on function %s to service_role', p);
  end loop;

  -- Schutz: keine der Fünf bleibt für Clients offen, keine fehlt dem Server.
  select count(*) filter (where has_function_privilege('authenticated', pr.oid, 'EXECUTE')
                             or has_function_privilege('anon', pr.oid, 'EXECUTE')),
         count(*) filter (where not has_function_privilege('service_role', pr.oid, 'EXECUTE'))
    into offen, fehlt
    from pg_proc pr join pg_namespace n on n.oid = pr.pronamespace
   where n.nspname = 'public'
     and pr.proname in ('rechnung_zeitraum_zuordnen', 'rechnung_nr_zuordnen',
                        'rechnung_zuordnen', 'rechnung_zuordnung_bestaetigen',
                        'rechnung_vorschlag_generieren');
  if offen > 0 or fehlt > 0 then
    raise exception 'EXT-05b : % Rechnungs-RPC noch für Clients offen, % ohne service_role', offen, fehlt;
  end if;
end $$;
