-- Inverse von 20261224009800 : der Kommentar ist wieder Pflicht (mindestens 10 Zeichen). Schon gespeicherte kurze Kommentare bleiben (not valid).
do $inv$
declare
  f text; v_def text; v_neu text;
begin
  foreach f in array array['kraftstoff_beleg_ablehnen_protokollieren(text,text,text)', 'kraftstoff_beleg_teilannahme_protokollieren(text,text[],numeric,text,text)'] loop
    continue when to_regprocedure('public.' || f) is null;
    v_def := pg_get_functiondef(to_regprocedure('public.' || f));
    continue when position('Kommentar freiwillig (20261224009800)' in v_def) = 0;
    v_neu := replace(v_def, 'p_kommentar := btrim(coalesce(p_kommentar, ''''));   -- Kommentar freiwillig (20261224009800)',
      'if char_length(btrim(coalesce(p_kommentar, ''''))) < 10 then
    raise exception using errcode = ''22023'', message = ''Kommentar ist Pflicht (mindestens 10 Zeichen)'';
  end if;');
    if v_neu = v_def then raise exception '009800 inverse : % passt nicht', f; end if;
    execute v_neu;
  end loop;
end
$inv$;
alter table public.kraftstoff_beleg_ablehnung drop constraint if exists kba_kommentar;
alter table public.kraftstoff_beleg_ablehnung add constraint kba_kommentar check (char_length(btrim(kommentar)) >= 10) not valid;
