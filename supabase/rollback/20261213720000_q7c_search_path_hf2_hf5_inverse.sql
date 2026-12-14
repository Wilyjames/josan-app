-- INVERSE de 20261213720000_q7c_search_path_hf2_hf5.sql — n'efface rien : rend « public, pg_temp » aux six fonctions
-- (leur réglage de 670000 / 670100 / 680000). Conditionnel comme l'aller.
do $q7c$
declare f text;
begin
  foreach f in array array['glocke_empfaenger(text)', 'eigene_meldungs_kanaele()', 'konten_hotfix_akte_von(uuid)', 'konten_hotfix_garde()', 'konto_akte_verknuepfen(uuid, text)', 'konto_zweitkonto_deaktivieren(uuid)'] loop
    if to_regprocedure('public.' || f) is not null then
      execute format('alter function public.%s set search_path = public, pg_temp', f);
    end if;
  end loop;
end
$q7c$;
