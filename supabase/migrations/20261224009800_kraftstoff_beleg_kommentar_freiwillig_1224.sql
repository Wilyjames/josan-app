-- =============================================================================
-- 20261224009800 (A4, 24.12.2026) — TANKBELEG ABLEHNEN UND TEILANNAHME : DER KOMMENTAR IST FREIWILLIG.
-- Antwort des Chefs vom 24.12. : der Kommentar mit mindestens 10 Zeichen wird freiwillig. Der Grund bleibt Pflicht.
-- Geändert : die eine Prüfung « mindestens 10 Zeichen » in den zwei Türen und die Bedingung kba_kommentar der Tabelle.
-- Rechte, Protokoll, Lohn, Sperren : unverändert. Keine Zeile wird geändert oder gelöscht.
-- Die Körper werden aus dem lebenden Stand genommen und nur an diesen Stellen ersetzt ; passt eine Stelle nicht, bricht alles ab.
-- Rejouable. Inverse : supabase/rollback/20261224009800_kraftstoff_beleg_kommentar_freiwillig_1224_inverse.sql
-- =============================================================================
do $mig$
declare
  f text; v_def text; v_neu text;
begin
  foreach f in array array['kraftstoff_beleg_ablehnen_protokollieren(text,text,text)', 'kraftstoff_beleg_teilannahme_protokollieren(text,text[],numeric,text,text)'] loop
    if to_regprocedure('public.' || f) is null then raise exception '009800 : % fehlt', f; end if;
    v_def := pg_get_functiondef(to_regprocedure('public.' || f));
    continue when position('Kommentar freiwillig (20261224009800)' in v_def) > 0;
    v_neu := regexp_replace(v_def,
      'if char_length\(btrim\(coalesce\(p_kommentar, ''''\)\)\) < 10 then\s+raise exception using errcode = ''22023'', message = ''Kommentar ist Pflicht \(mindestens 10 Zeichen\)'';\s+end if;',
      'p_kommentar := btrim(coalesce(p_kommentar, ''''));   -- Kommentar freiwillig (20261224009800)');
    if v_neu = v_def then raise exception '009800 : die Prüfung des Kommentars steht nicht in %', f; end if;
    execute v_neu;
  end loop;
end
$mig$;
alter table public.kraftstoff_beleg_ablehnung drop constraint if exists kba_kommentar;
