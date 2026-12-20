-- =============================================================================
-- 20261220060000_jumeau_katalog_lernen_d6 · ROUGES 1220 (voie B, ordre n°84) — DELTA « dazu » après 20261216400000
-- (en prod, jamais réécrite ; liste des deltas : scripts/adapt-jumeau-1216/deltas-1218.mjs).
-- Le code : la dissection D6 (docs/ablaeufe-1216/dissection/D6.json) lit le geste « Lektion übernehmen oder ablehnen »
-- (src/modules/v2/anschluss/LernenKarte.jsx:41, profil chefin, auch master) : le catalogue du code a UN Ablauf et UN pas
-- de plus que la migration posée. Sur le modèle de 20261218460000, dans l'autre sens :
--  · jumeau_katalog_1216 : la ligne (d6_v2_lernen_lektion_entscheiden, 1) est AJOUTÉE, telle que le générateur la tire du code.
-- Données du catalogue seulement (lues sous concept:jumeau_ablaeufe_1216, que cette migration n'écrit pas) ; aucune fonction,
-- aucun schéma, aucune clé, aucune paie. Idempotente (une ligne déjà présente n'est pas touchée).
-- Inverse : supabase/rollback/20261220060000_jumeau_katalog_lernen_d6_inverse.sql (la ligne part).
-- =============================================================================
do $lernen_d6$
begin
  if to_regclass('public.jumeau_katalog_1216') is null then return; end if;
  insert into public.jumeau_katalog_1216 (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage) values
    ('d6_v2_lernen_lektion_entscheiden', 'Lektion aus dem Dossier übernehmen oder ablehnen', 1, 'Lektion übernehmen oder ablehnen', 'chefin', array['master']::text[], null)
  on conflict do nothing;
end
$lernen_d6$;
