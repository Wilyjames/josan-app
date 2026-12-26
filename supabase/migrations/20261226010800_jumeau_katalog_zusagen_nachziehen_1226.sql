-- =============================================================================
-- 20261226010800_jumeau_katalog_zusagen_nachziehen_1226 · LOTS-RESTES — DELTA « dazu » après 20261216400000 (en prod, jamais
-- réécrite ; liste des deltas : scripts/adapt-jumeau-1216/deltas-1218.mjs). Même modèle que 20261220060000.
-- Le code : la dissection D6 lit le geste « Übernehmen » au-dessus de « Plan senden » (src/modules/bestaetigung/zusagenUmzug1226.js:40,
-- profil einsatzleiter, auch chefin et master) : le catalogue du code a UN Ablauf et UN pas de plus que la migration posée.
--  · jumeau_katalog_1216 : la ligne (d6_bestaetigung_zusagen_nachziehen, 1) est AJOUTÉE, telle que le générateur la tire du code.
-- Données du catalogue seulement ; aucune fonction, aucun schéma, aucune clé, aucune paie. Idempotente.
-- Inverse : supabase/rollback/20261226010800_jumeau_katalog_zusagen_nachziehen_1226_inverse.sql (la ligne part).
-- =============================================================================
do $zusagen_d6$
begin
  if to_regclass('public.jumeau_katalog_1216') is null then return; end if;
  insert into public.jumeau_katalog_1216 (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage) values
    ('d6_bestaetigung_zusagen_nachziehen', 'Zusagen nach einem Platzwechsel im Plan übernehmen', 1, 'Zusagen auf den neuen Platz übernehmen', 'einsatzleiter', array['chefin', 'master']::text[], null)
  on conflict do nothing;
end
$zusagen_d6$;
