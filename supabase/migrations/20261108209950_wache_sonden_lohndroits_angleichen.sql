-- =============================================================================
-- WACHE-SONDEN T26 · les sondes trg_17_lohndroits sur dokumente_wache_probe (07.11.2026, B.m4,
-- JETON de A gut7 / ayfl).
--
-- ARTEFACT D'ORDRE DU TRAIN 25 : en Production, 20261107192700 (ln_l123_probe_lotb_angleichen)
-- a été posé AVANT 20261107152700 (trg_17_lohndroits_kraftstoff_konto) et 20261107152900
-- (trg_17_lohndroits_lohnabzug_monat). La sonde s'est donc réalignée quand ces deux gardes
-- n'existaient pas encore : la Production porte les gardes sur app_state, pas leurs copies
-- probe_trg_17_lohndroits_* sur dokumente_wache_probe (dokumente_probe_paritaet() → fehlt).
-- La reconstruction rejoue dans l'ordre numérique et les a, d'où deux écarts « akzeptiert »
-- dans supabase/baseline/manifest-abweichungen.json, qui passent ici en « ausstehend 209950 ».
--
-- GESTE : rejouer dokumente_probe_wachen_angleichen(), gardé, comme 20261107100000 et
-- 20261107192700. Rejouable. Aucune garde n'est touchée : la fonction ne fait que recopier les
-- déclencheurs BEFORE UPDATE de app_state sur la table sonde (20261103171100). En Production,
-- elle ajoute les deux sondes manquantes ; à la reconstruction, elle ne change rien.
-- Numéro APRÈS 20261108209900 (déjà en Production) : aucun nouvel artefact d'ordre.
--
-- ROLLBACK : aucun nécessaire (la sonde ne porte aucune donnée et ne juge que sur appel) ;
-- au besoin, select public.dokumente_probe_wachen_angleichen(); rétablit l'état aligné.
-- Banc : src/__tests__/lauf4/wache-sonden-t26-pglite.test.js (ordre de la Production).
-- =============================================================================
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
