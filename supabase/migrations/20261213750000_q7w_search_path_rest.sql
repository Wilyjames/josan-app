-- =============================================================================
-- 20261213750000 · Q7w — CONTRE-AUDIT : search_path VIDE pour les onze fonctions SECURITY DEFINER du 13.12 qui gardaient
-- « public, pg_temp » (balayage de TOUTES les migrations du jour, pas seulement des branches : t6, 13.12.2026).
-- Banc : src/__tests__/q7-securite-1213/q7w-search-path-rest-pglite.test.js. Rapport : docs/z1-rapports/q7-securite-1213.md.
-- Inverse : supabase/rollback/20261213750000_q7w_search_path_rest_inverse.sql (rend « public, pg_temp »).
--
-- Mêmes règles que 720000 : chaque corps nomme déjà ses objets par leur schéma (vérifié au catalogue : aucune table ni
-- fonction publique non qualifiée), le banc exécute les fonctions sous le réglage vide. Corps, droits, entrées et sorties :
-- inchangés. Aucune clé, aucune donnée touchée. Une fonction absente de l'arbre (branche non fusionnée) : rien n'est fait.
-- Aucune migration postérieure du jour ne re-pose ces fonctions (vérifié sur l'arbre fusionné).
-- Numéro 750000 (Z1) : postérieur à TOUTES les migrations des branches z1/* (730000…740200, 731400). Un `alter function … set
-- search_path` ne remplace aucun corps : chaque fonction garde son DERNIER corps de l'arbre fusionné, quel qu'il soit.
-- =============================================================================
do $q7w$
declare
  f text;
begin
  foreach f in array array[
    'public.arbzg_regelung_setzen(boolean)',                                 -- 20261213110700
    'public.tankbeleg_einreichen(uuid,uuid,numeric,numeric,text)',           -- 20261213200500 (N3)
    'public.konto_gueltig_sperre_nachziehen()',                              -- 20261213210000
    'public.sicherung_tabellen_schreiben_schlank(uuid)',                     -- 20261213500100 (N5)
    'public.sicherung_schlank_rotieren(date,integer,integer)',               -- 20261213500100 (N5)
    'public.sicherung_taeglich(date)',                                       -- 20261213500100 (N5)
    'public.wiederherstellung_tabellen(uuid,boolean)',                       -- 20261213500100 (N5)
    'public.dokument_sperrregel()',                                          -- 20261213500200 (N5)
    'public.app_state_datei_waisen_berechnen()',                             -- 20261213500300 (N5)
    'public.kv_zeilen_lesen(text[])',                                        -- 20261213500400 (N5)
    'public.kraftstoff_beleg_doppel_vorpruefen(jsonb)'                       -- 20261213600200 (N1)
  ] loop
    if to_regprocedure(f) is not null then
      execute format('alter function %s set search_path = %L', f, '');
    end if;
  end loop;
end
$q7w$;
