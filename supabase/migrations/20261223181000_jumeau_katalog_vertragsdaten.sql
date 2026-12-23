-- =============================================================================
-- 20261223181000_jumeau_katalog_vertragsdaten · C2-REGISTRE, 23.12.2026 — DELTA « dazu » après 20261216400000 (en prod, jamais réécrite ;
-- liste des deltas : scripts/adapt-jumeau-1216/deltas-1218.mjs), sur le modèle de 20261220060000.
-- Le code a un geste de plus : « Vertragsdaten speichern » (src/modules/projekte/vertragsdaten.js, écran ProjektAuftrag.jsx, clé
-- planspiel:konzept_auftrag_daten_1222). Le catalogue du jumeau reçoit la ligne, telle que le générateur la tire du code.
-- Données du catalogue seulement ; aucune fonction, aucun schéma, aucune clé, aucune paie. Idempotente.
-- Inverse : supabase/rollback/20261223181000_jumeau_katalog_vertragsdaten_inverse.sql (la ligne part).
-- =============================================================================
do $vertragsdaten$
begin
  if to_regclass('public.jumeau_katalog_1216') is null then return; end if;
  insert into public.jumeau_katalog_1216 (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage) values
    ('projekte_vertragsdaten', 'Vertragsdaten', 1, 'Vertragsdaten: Vertragsdaten Speichern', 'projektmanager', array['statistiker']::text[], null)
  on conflict do nothing;
end
$vertragsdaten$;
