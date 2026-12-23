-- =============================================================================
-- 20261223673100_z5_glocke_datum_deutsch_1223 · Z5 (Konto 4), 23.12.2026
-- Eine Glocke von Kollege zu Kollege (Fahrgemeinschaft bestätigt, geändert, Fahrer ausgefallen …) schreibt der Server selbst.
-- Sie sagte « Probe Gbf am 2026-12-24 ». Jetzt « am 24.12.2026 ». Ein Wert, der kein ISO-Tag ist, bleibt wie er ist.
-- Nur dieser eine Ausdruck in glocke_kollegen_sachverhalt wird ersetzt ; alles andere bleibt Wort für Wort, auch der Zusatz von 540000.
-- Keine Tabelle, keine Daten, kein Recht. Schon geschriebene Glocken bleiben. Wiederholbar ; hält bei unbekanntem Rumpf an.
-- ZURÜCK : supabase/rollback/20261223673100_z5_glocke_datum_deutsch_1223_inverse.sql · BANK : src/__tests__/glocke-datum-deutsch-pglite.test.js
-- NUR GESCHRIEBEN : COORD2 setzt sie.
-- =============================================================================

do $z5gd$
declare
  v_fn  regprocedure := to_regprocedure('public.glocke_kollegen_sachverhalt(text, text, text, text[], text)');
  v_def text;
  v_alt constant text := $f$nullif(btrim(v_fg ->> 'datum'), '')$f$;
  v_neu constant text := $f$nullif(regexp_replace(btrim(v_fg ->> 'datum'), '^(\d{4})-(\d{2})-(\d{2})$', '\3.\2.\1'), '')$f$;
begin
  if v_fn is null then raise exception 'glocke_datum_deutsch : glocke_kollegen_sachverhalt fehlt, nichts geändert' using errcode = 'P0001'; end if;
  v_def := pg_catalog.pg_get_functiondef(v_fn);
  if position(v_neu in v_def) > 0 and position(v_alt in v_def) = 0 then return; end if;   -- schon gesetzt
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'glocke_datum_deutsch : unbekannter Rumpf von glocke_kollegen_sachverhalt, nichts geändert' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);   -- create or replace : Eigentümer, Rechte, security definer und search_path bleiben
end
$z5gd$;
