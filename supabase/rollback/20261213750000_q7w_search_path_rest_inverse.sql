-- INVERSE de 20261213750000_q7w_search_path_rest : rend « public, pg_temp » aux onze fonctions (le réglage d'avant).
-- N'efface rien : aucune table, aucune ligne, aucune fonction.
do $q7w$
declare
  f text;
begin
  foreach f in array array[
    'public.arbzg_regelung_setzen(boolean)',
    'public.tankbeleg_einreichen(uuid,uuid,numeric,numeric,text)',
    'public.konto_gueltig_sperre_nachziehen()',
    'public.sicherung_tabellen_schreiben_schlank(uuid)',
    'public.sicherung_schlank_rotieren(date,integer,integer)',
    'public.sicherung_taeglich(date)',
    'public.wiederherstellung_tabellen(uuid,boolean)',
    'public.dokument_sperrregel()',
    'public.app_state_datei_waisen_berechnen()',
    'public.kv_zeilen_lesen(text[])',
    'public.kraftstoff_beleg_doppel_vorpruefen(jsonb)'
  ] loop
    if to_regprocedure(f) is not null then
      execute format('alter function %s set search_path = public, pg_temp', f);
    end if;
  end loop;
end
$q7w$;
