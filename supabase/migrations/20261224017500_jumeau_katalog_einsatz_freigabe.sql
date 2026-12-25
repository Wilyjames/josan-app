-- =============================================================================
-- 20261224017500_jumeau_katalog_einsatz_freigabe · LOTS-RESTES, 25.12.2026 — DELTA « dazu » après 20261216400000 (en prod, jamais
-- réécrite ; liste des deltas : scripts/adapt-jumeau-1216/deltas-1218.mjs), sur le modèle de 20261223181000.
-- Le geste « Einsatz-Freigabe-Entscheidung zurücknehmen » (src/modules/verwaltung/repository.js) existait sans écran de l'app ; Wily l'atteint
-- maintenant. Le catalogue du jumeau reçoit cet Ablauf et son pas, tels que le générateur les tire du code.
-- Données du catalogue seulement ; aucune fonction, aucun schéma, aucune clé, aucune paie. Idempotente.
-- Inverse : supabase/rollback/20261224017500_jumeau_katalog_einsatz_freigabe_inverse.sql (la ligne part).
-- =============================================================================
do $einsatzfreigabe$
begin
  if to_regclass('public.jumeau_katalog_1216') is null then return; end if;
  insert into public.jumeau_katalog_1216 (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage) values
    ('d4_verwaltung_einsatz_freigabe', 'Einsatz-Freigabe für Urlaub entscheiden', 1, 'Einsatz-Freigabe-Entscheidung zurücknehmen', 'einsatzleiter', array['chefin', 'master']::text[], null)
  on conflict do nothing;
end
$einsatzfreigabe$;
