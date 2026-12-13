-- =============================================================================
-- Z1 Q7c (13.12.2026) : search_path VIDE pour six fonctions SECURITY DEFINER des branches HF2 et HF5, posées en
-- « set search_path = public, pg_temp » :
--   · HF2 z1/hotfix-profil-1213 @ 62dc952f76 (et MESURE, identiques) : 20261213670000 glocke_empfaenger(text),
--     20261213670100 eigene_meldungs_kanaele() ;
--   · HF5 z1/hotfix-konten-1213 @ 3242832968 : 20261213680000 konten_hotfix_akte_von(uuid), konten_hotfix_garde(),
--     konto_akte_verknuepfen(uuid, text), konto_zweitkonto_deaktivieren(uuid).
-- Leurs corps nomment déjà chaque objet par son schéma (public.…, auth.uid(), et pg_catalog pour substr, unnest,
-- coalesce, gen_random_uuid) : seul le search_path change ; corps, droits, entrée et sortie restent.
-- NUMÉRO : postérieur à 680000 exprès (plage 720000–720900 de t6, attribuée par Z1 ; 690000 est à HF4). Un 6501xx passerait AVANT 670000 / 680000, dont le « create or replace »
-- remettrait « public, pg_temp ». Conditionnel : une fonction absente est sautée.
-- Aucune donnée lue ni écrite, aucune clé allumée, rien d'effacé.
-- ROLLBACK : supabase/rollback/20261213720000_q7c_search_path_hf2_hf5_inverse.sql.
-- BANC : src/__tests__/q7-securite-1213/q7c-branches-1213-pglite.test.js
-- =============================================================================
do $q7c$
declare f text;
begin
  foreach f in array array['glocke_empfaenger(text)', 'eigene_meldungs_kanaele()', 'konten_hotfix_akte_von(uuid)', 'konten_hotfix_garde()', 'konto_akte_verknuepfen(uuid, text)', 'konto_zweitkonto_deaktivieren(uuid)'] loop
    if to_regprocedure('public.' || f) is not null then
      execute format('alter function public.%s set search_path = ''''', f);
    end if;
  end loop;
end
$q7c$;
