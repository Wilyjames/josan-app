-- =============================================================================
-- 20261223652000_jumeau_katalog_vertragsdaten_1223 · GARDES 23.12.2026 — DELTA « dazu » après 20261216400000 (en prod, jamais réécrite ;
-- liste des deltas : scripts/adapt-jumeau-1216/deltas-1218.mjs). Écrite, NON POSÉE.
-- La dissection D2 a rangé le geste « Art des Auftrags und Vertragspriorität setzen » (projekte/components/ProjektAuftrag.jsx, porte
-- projekte/vertragsdaten.js, clé planspiel:konzept_auftrag_daten_1222) au pas 7 de l'Ablauf « Projekt aufsetzen » : le catalogue du code a
-- UN pas de plus que la migration posée. Sur le modèle de 20261220060000 :
--  · jumeau_katalog_1216 : la ligne (projekte_ablauf_projekt_aufsetzen, 7) est AJOUTÉE, telle que le générateur la tire du code.
-- Données du catalogue seulement ; aucune fonction, aucun schéma, aucun droit, aucune clé, aucune paie. Idempotente.
-- Inverse : supabase/rollback/20261223652000_jumeau_katalog_vertragsdaten_1223_inverse.sql (la ligne part).
-- =============================================================================
do $vertragsdaten$
begin
  if to_regclass('public.jumeau_katalog_1216') is null then return; end if;
  insert into public.jumeau_katalog_1216 (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage) values
    ('projekte_ablauf_projekt_aufsetzen', 'Projekt aufsetzen: anlegen, Baustellen zuordnen, Soll, Preise, Machbarkeit', 7, 'Art des Auftrags und Vertragspriorität setzen', 'projektmanager', array['master', 'chefin']::text[], null)
  on conflict do nothing;
  -- 20261223181000 (posée en préproduction) faisait du même geste un Ablauf à part : une seule place dans le catalogue
  delete from public.jumeau_katalog_1216 k where k.ablauf_id = 'projekte_vertragsdaten';
end
$vertragsdaten$;
