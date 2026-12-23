-- ZURÜCK zu 20261223673100_z5_glocke_datum_deutsch_1223 : der Ausdruck von gestern (ISO-Tag). Keine Daten.
-- Zuerst diese, dann erst der Rückweg von 20261223540000 : jener kennt nur seinen eigenen Rumpf.

do $z5gdr$
declare
  v_fn  regprocedure := to_regprocedure('public.glocke_kollegen_sachverhalt(text, text, text, text[], text)');
  v_def text;
  v_alt constant text := $f$nullif(regexp_replace(btrim(v_fg ->> 'datum'), '^(\d{4})-(\d{2})-(\d{2})$', '\3.\2.\1'), '')$f$;
  v_neu constant text := $f$nullif(btrim(v_fg ->> 'datum'), '')$f$;
begin
  if v_fn is null then raise exception 'glocke_datum_deutsch : glocke_kollegen_sachverhalt fehlt, nichts geändert' using errcode = 'P0001'; end if;
  v_def := pg_catalog.pg_get_functiondef(v_fn);
  if position(v_neu in v_def) > 0 and position(v_alt in v_def) = 0 then return; end if;   -- schon zurück
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'glocke_datum_deutsch : unbekannter Rumpf von glocke_kollegen_sachverhalt, nichts geändert' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);   -- create or replace : Eigentümer, Rechte, security definer und search_path bleiben
end
$z5gdr$;
