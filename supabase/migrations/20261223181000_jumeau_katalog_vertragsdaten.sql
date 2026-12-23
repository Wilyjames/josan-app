-- =============================================================================
-- 20261223181000_jumeau_katalog_vertragsdaten · C2-REGISTRE, 23.12.2026 — DELTA « dazu » après 20261216400000 (en prod, jamais réécrite ;
-- liste des deltas : scripts/adapt-jumeau-1216/deltas-1218.mjs), sur le modèle de 20261220060000.
-- Le code a un geste de plus : « Vertragsdaten speichern » (src/modules/projekte/vertragsdaten.js, écran ProjektAuftrag.jsx, clé
-- planspiel:konzept_auftrag_daten_1222). C'est le pas 7 de « Projekt aufsetzen » (h98, en production) : le catalogue du jumeau
-- reçoit ce pas, tel que le générateur le tire du code. Une première écriture de ce fichier en faisait un Ablauf à part
-- (« projekte_vertragsdaten ») ; là où elle a été jouée, cette ligne part.
-- Données du catalogue seulement ; aucune fonction, aucun schéma, aucune clé, aucune paie. Idempotente.
-- Inverse : supabase/rollback/20261223181000_jumeau_katalog_vertragsdaten_inverse.sql (la ligne part).
-- =============================================================================
do $vertragsdaten$
begin
  if to_regclass('public.jumeau_katalog_1216') is null then return; end if;
  delete from public.jumeau_katalog_1216 k where k.ablauf_id = 'projekte_vertragsdaten' and k.nr = 1;
  insert into public.jumeau_katalog_1216 (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage) values
    ('projekte_ablauf_projekt_aufsetzen', 'Projekt aufsetzen: anlegen, Baustellen zuordnen, Soll, Preise, Machbarkeit', 7, 'Art des Auftrags und Vertragspriorität setzen', 'projektmanager', array['master', 'chefin']::text[], null)
  on conflict do nothing;
end
$vertragsdaten$;
