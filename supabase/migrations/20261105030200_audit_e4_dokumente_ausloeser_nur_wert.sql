-- =============================================================================
-- AUDIT 05.11.2026 · LOT E4 · AUD-BACK-G6-019 — dokument_setzen : VIER
-- AUSLÖSER VON app_state FEUERN NUR NOCH, WENN « value » GESCHRIEBEN WIRD.
-- =============================================================================
-- BEFUND (Prod lesend 05.11. ; PGlite mit allen Migrationen, 3 Mo / 390 Fiches,
--  Bank src/__tests__/audit-e4/e4-dokument-setzen-messung-pglite.test.js) :
--  · pg_stat_statements Prod : dokument_setzen 682 Aufrufe seit 27.10.,
--    Ø 902 ms, max 7,1 s, Ø 1,996 Mo WAL je Aufruf = der GANZE Text von
--    state:dokumente (heute 3 060 660 Octets) wird neu geschrieben (TOAST).
--    Ursache 1 = der Weg vor LOT B. Seit 04.11. 11:07 UTC (Zug 8) ist der
--    Nachzug in Prod EIN (read_from["dokumente:blob"] = nachzug ;
--    dokumente_direkt_bereit : Kopf-, Zeilen-Stand, Form auf v6097 = wahr) :
--    die Dispo schreibt die Fiche über dokumente_fiches_direkt, der Text
--    bleibt. Der kumulierte Mittelwert mischt vorher/nachher (track = top,
--    kein Reset lesend möglich) ; seit dem Zug : 20 Dateien-Ereignisse Dispo,
--    1 MA im Verlauf.
--  · Der direkte Weg kostet in PGlite ≈ 100–130 ms ; davon ≈ 95 ms die
--    Auslöser von app_state auf dem « version + 1 »-UPDATE (ohne Auslöser
--    15–19 ms). Jeder plpgsql-Auslöser, der für state:dokumente feuert,
--    entpackt OLD/NEW (3 Mo) — ≈ 11 ms je Auslöser in PGlite —, auch wenn er
--    danach sofort zurückkehrt. Vier davon kehren bei unverändertem Wert
--    ohne jede Wirkung zurück (erste Prüfung ihres Körpers) :
--      trg_19_app_state_dokumente_notbremse  (BEFORE UPDATE OR DELETE)
--      trg_93_app_state_listen_papierkorb    (AFTER  UPDATE OR DELETE)
--      trg_93_dokumente_papierkorb           (AFTER  UPDATE OR DELETE)
--      trg_95_kv_spiegel                     (AFTER  INSERT OR UPDATE)
--  · Ursache 2 (NICHT hier behoben, siehe Bericht) : die MA-Sitzung
--    (dokument_ma_setzen) geht bewusst den Weg von heute (LOT B, « vorerst ») :
--    der ganze Text + trg_99 gleicht gegen die Zeilen ab, ≈ 1,1 s in PGlite,
--    wenn der Text veraltet ist.
--
-- WAS : die vier Auslöser werden « UPDATE OF value » (create or replace
--  trigger, Name, Zeitpunkt, WHEN, Funktion, Reihenfolge unverändert ; aus
--  pg_get_triggerdef der Basis gebaut). Eine Schreibung, die value nicht
--  setzt (der direkte Weg : version, updated_at), ruft sie nicht mehr auf ;
--  jede Schreibung MIT value (PostgREST-Upsert, Türen, Dienst) wie bisher.
--  Gleich, weil jede der vier Funktionen bei UPDATE mit
--  new.value = old.value ohne Wirkung zurückkehrt ; die BEFORE-Wachen, die
--  new.value umschreiben (trg_14, trg_15, trg_15z, trg_17, trg_99), leiten
--  den Wert aus (old, new) ab und geben bei new = old den alten zurück.
--  ② kv_spiegel_ausloeser_bauen() (baut trg_95_kv_spiegel neu, wenn eine
--  Spiegel-Quelle dazukommt) baut ihn ebenso mit « update of value » —
--  sonst fiele ① beim nächsten Neubau still zurück.
--
-- NICHT GEÄNDERT : die Funktionen, die übrigen Auslöser (trg_96_kv_lese_form
--  urteilt auch über die Version ; trg_96_kv_zeilen_form, trg_97_dokumente_kopf_stand,
--  trg_99 erkennen die Marke der Tür selbst), Policies, Rechte, Daten.
--
-- WELTEN : ein Auslöser, der fehlt oder schon « UPDATE OF » trägt → NOTICE ;
--  eine Form, die die Ersetzung nicht trifft → Fehler (nie still).
-- ROLLBACK : derselbe Block rückwärts (« UPDATE OF value » → « UPDATE ») :
--   do $r$ declare d text; t text; begin
--     foreach t in array array['trg_19_app_state_dokumente_notbremse','trg_93_app_state_listen_papierkorb',
--                              'trg_93_dokumente_papierkorb','trg_95_kv_spiegel'] loop
--       select pg_get_triggerdef(oid) into d from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = t;
--       execute replace(replace(d, 'CREATE TRIGGER', 'CREATE OR REPLACE TRIGGER'), ' UPDATE OF value', ' UPDATE');
--     end loop; end $r$;
--   und in kv_spiegel_ausloeser_bauen « update of value on » → « update on ».
-- REJOUABLE : ja.
-- =============================================================================

do $do$
declare
  t   text;
  d   text;
  n   text;
begin
  foreach t in array array['trg_19_app_state_dokumente_notbremse', 'trg_93_app_state_listen_papierkorb',
                           'trg_93_dokumente_papierkorb', 'trg_95_kv_spiegel'] loop
    select pg_get_triggerdef(g.oid) into d
      from pg_trigger g
     where g.tgrelid = 'public.app_state'::regclass and g.tgname = t and not g.tgisinternal;
    if d is null then
      raise notice 'E4 G6-019 : % fehlt in dieser Welt — nichts geändert', t;
      continue;
    end if;
    if position(' UPDATE OF ' in d) > 0 then
      raise notice 'E4 G6-019 : % trägt schon UPDATE OF', t;
      continue;
    end if;
    -- pg_get_triggerdef nennt die Ereignisse in fester Reihenfolge : INSERT OR DELETE OR UPDATE
    n := regexp_replace(d,
           '^CREATE TRIGGER (\S+ (?:BEFORE|AFTER) (?:INSERT OR )?(?:DELETE OR )?)UPDATE ON public\.app_state ',
           'CREATE OR REPLACE TRIGGER \1UPDATE OF value ON public.app_state ');
    if n = d then
      raise exception 'E4 G6-019 : unerwartete Form von % : %', t, left(d, 160);
    end if;
    execute n;
  end loop;
end
$do$;

-- ② ---------------------------------------------------------------------------
do $do$
declare
  v_def text;
  v_alt text := $a$create trigger trg_95_kv_spiegel after insert or update on public.app_state $a$;
  v_neu text := $a$create trigger trg_95_kv_spiegel after insert or update of value on public.app_state $a$;
  v_n   int;
begin
  if to_regprocedure('public.kv_spiegel_ausloeser_bauen()') is null then
    raise notice 'E4 G6-019 : kv_spiegel_ausloeser_bauen fehlt — nichts geändert';
    return;
  end if;
  v_def := pg_get_functiondef('public.kv_spiegel_ausloeser_bauen()'::regprocedure);
  if position(v_neu in v_def) > 0 then
    raise notice 'E4 G6-019 : kv_spiegel_ausloeser_bauen trägt schon update of value';
    return;
  end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then
    raise exception 'E4 G6-019 : kv_spiegel_ausloeser_bauen — erwartet genau 1 Stelle, gefunden %', v_n;
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
revoke all on function public.kv_spiegel_ausloeser_bauen() from public, anon, authenticated, service_role;
