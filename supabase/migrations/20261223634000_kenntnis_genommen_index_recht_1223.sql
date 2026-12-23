-- =============================================================================
-- 20261223634000 · SRV2-SCHNELL (23.12.2026) — « Zur Kenntnis genommen » REFUSÉ (403) POUR NEUF SORTES D'ALERTES
-- =============================================================================
-- CONSTAT (R16 de RECETTE, confirmé par COORD2 en production et en staging) : marquer SON alerte comme lue rend
--   42501 « permission denied for function netz_signal_einmal_von » pour les types fz_tuev, fz_fuehrerschein, fz_bedarf,
--   material_rueckgabe_faellig, material_bestand_niedrig, material_nicht_erhalten, kraftstoff_anfrage, tankbeleg_mahnung,
--   tankbeleg_fehlt. Cause : l'index notifications_netz_signal_einmal_idx (20261204200600 ⑤) calcule cette fonction à
--   chaque écriture de la ligne, avec les droits de la personne ; 20261204200600 ② en a retiré l'exécution.
-- CE QUE CE FICHIER POSE : l'exécution de CETTE fonction pour authenticated, rien d'autre. anon et PUBLIC restent dehors.
--   La fonction est un calcul de texte : IMMUTABLE, elle ne lit aucune table et rend un texte tiré de ses deux arguments.
--   Chacun ne touche que ses propres alertes : la règle de ligne notifications_update (empfaenger_id = auth.uid()) et le
--   gardien des colonnes trg_00_schutz ne changent pas. Aucune donnée, aucun corps, aucune clé.
-- INVERSE : supabase/rollback/20261223634000_kenntnis_genommen_index_recht_1223_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/kenntnis-genommen.test.js
-- =============================================================================
do $do$
declare v_f regprocedure := to_regprocedure('public.netz_signal_einmal_von(text,text)');
begin
  if v_f is null then raise notice '634000 : fonction absente — rien'; return; end if;
  if (select provolatile from pg_proc where oid = v_f) <> 'i' then
    raise exception '634000 : netz_signal_einmal_von n''est plus IMMUTABLE — à relire avant d''ouvrir ce droit';
  end if;
  grant execute on function public.netz_signal_einmal_von(text, text) to authenticated;
end
$do$;
