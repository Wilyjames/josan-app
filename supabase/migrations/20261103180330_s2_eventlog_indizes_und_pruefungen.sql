-- =============================================================================
-- LOT S2 (03.11.2026) — ZWEI NIE BENUTZTE INDIZES VON event_log, ZWEI
-- PRÜFUNGEN « NOT VALID » WERDEN GÜLTIG.
-- =============================================================================
-- ① INDIZES. Der Befund nannte drei Indizes von event_log_2026_10 mit
--   idx_scan = 0. Ein Partitions-Index ist Teil eines Index der Mutter : er
--   fällt nur mit ihr, also über ALLE Partitionen gemessen (pg_stat_user_
--   indexes, Summe der Kinder, Statistik seit Start, 03.11.2026) :
--     event_log_lebendig_idx        (am desc) where archiviert_am is null
--                                   Prod 0 · Staging 0      → GELÖSCHT
--     event_log_verlauf_domaene_idx (domaene, am desc, id desc) where verlauf
--                                   Prod 0 · Staging 0      → GELÖSCHT
--                                   (event_log_domaene_idx (domaene, am desc)
--                                   bedient dieselben Filter : 1 278 / 597 Scans)
--     event_log_verlauf_idem_idx    (idempotenz_key) where verlauf
--                                   Prod 1 · Staging 228    → BLEIBT (benutzt :
--                                   die Idempotenz von verlauf_anhaengen)
--   Rückweg : die zwei create index unten (ROLLBACK).
--
-- ② PRÜFUNGEN. Zwei Check-Constraints standen NOT VALID ; gemessen (Prod und
--   Staging, 03.11.2026) : 0 Zeilen verletzen sie. → validate constraint.
--     schicht_bestaetigungen.schicht_bestaetigung_ablehnung_grund      0 / 0
--     whatsapp_rueckmeldungen.rueckmeldung_verwerfen_grund            0 / 0
--   (realtime.messages.messages_payload_exclusive gehört Supabase : nicht
--   berührt.) Verletzt eine Zeile die Prüfung zum Zeitpunkt der Anwendung,
--   wird NICHT validiert : eine NOTICE nennt die Zahl, die Migration läuft
--   weiter (der Constraint bleibt NOT VALID, er gilt weiter für neue Zeilen).
--
-- ③ app_state_pkey / app_state_key_prefix_idx sind KEINE Dubletten :
--   key_prefix ist text_pattern_ops (LIKE 'x%' unter einer nicht-C-Kollation),
--   pkey (Gleichheit, Eindeutigkeit). Prod : 213 638 / 1 494 043 Scans. Nichts
--   geändert.
--
-- ROLLBACK :
--   create index if not exists event_log_lebendig_idx on public.event_log (am desc) where archiviert_am is null;
--   create index if not exists event_log_verlauf_domaene_idx
--     on public.event_log (domaene, am desc, id desc) where quelle_key = 'verlauf';
--   (validate lässt sich nicht zurücknehmen ; es ändert keine Zeile.)
-- Bank : src/__tests__/s2/s2-rechte-pglite.test.js
-- =============================================================================

drop index if exists public.event_log_lebendig_idx;
drop index if exists public.event_log_verlauf_domaene_idx;

do $s2$
declare
  r record;
  v_n bigint;
begin
  for r in
    select * from (values
      ('public.schicht_bestaetigungen'::text, 'schicht_bestaetigung_ablehnung_grund'::text,
       $q$select count(*) from public.schicht_bestaetigungen
           where not ((status <> 'abgelehnt'::public.zuweisung_status) or (nullif(btrim(grund), '') is not null))$q$),
      ('public.whatsapp_rueckmeldungen', 'rueckmeldung_verwerfen_grund',
       $q$select count(*) from public.whatsapp_rueckmeldungen
           where not ((status <> 'verworfen'::public.rueckmeldung_status) or (nullif(btrim(entscheid_grund), '') is not null))$q$)
    ) v(tab, con, probe)
  loop
    if not exists (select 1 from pg_constraint where conrelid = to_regclass(r.tab) and conname = r.con and not convalidated) then
      continue;
    end if;
    execute r.probe into v_n;
    if v_n = 0 then
      execute format('alter table %s validate constraint %I', r.tab, r.con);
      raise notice 'S2 : % . % gültig', r.tab, r.con;
    else
      raise notice 'S2 : % . % NICHT validiert — % Zeile(n) verletzen ihn', r.tab, r.con, v_n;
    end if;
  end loop;
end $s2$;
