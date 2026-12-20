-- =============================================================================
-- AUDIT L6 · VAGUE 2 (30.11.2026) — LA PASSATION : LE SERVEUR MÈNE LA RELANCE DU TANKBELEG ET LE
-- BESOIN D'UNTERKUNFT ; LES NAVIGATEURS SE TAISENT. Décision de la propriétaire (vague 2 :
-- « Suis toutes tes recommandations ») ; recommandation commune des lots L6 et L8.
-- =============================================================================
-- CONSTAT (prod, lecture seule, 30.11) : waechter_uhr.aktiv = true, uebernommen = {} ; le job
--  « waechter-uhr » (*/5) tourne ; les meneurs existent (ks_beleg_mahnungen_fuehren, uk_bedarf_fuehren,
--  greffés A17, waechter:glocken_recht = an) ; les deux CHECK admettent les deux familles
--  (waechter_uhr_nur_gefuehrte : <@ [ks-beleg-mahnung, uk-bedarf] ; waechter_uhr_familien : <@ les quatre).
--  La relance ne naît donc QUE si un profil a l'écran ouvert (KraftstoffWaechter.jsx:74,
--  UnterkunftWaechter.jsx:248).
-- CE QUE FAIT CETTE MIGRATION : un UPDATE de configuration (pas un DELETE) :
--    uebernommen := array['ks-beleg-mahnung', 'uk-bedarf'] (seulement si différent).
--  Le navigateur se tait EXACTEMENT à cette condition : notifications/waechterUhr.js#serverFuehrt
--  (aktiv ET la famille dans uebernommen), lu par waechter_uhr_stand(). aktiv n'est PAS touché :
--  une base où l'horloge est arrêtée garde ses navigateurs (serverFuehrt = faux).
--  uk-leerstand et uk-freigabe restent au navigateur (aucun meneur serveur).
-- PRÉALABLE : 20261130161000 (la règle serveur du Beleg alignée sur le navigateur).
-- ROLLBACK : supabase/rollback/20261130161100_waechter_passation_ks_uk_bedarf_inverse.sql
--   (update public.waechter_uhr set uebernommen = '{}' where id = 1 — les navigateurs reprennent).
-- Banc : src/__tests__/audit-l6/l6-v2-passation-pglite.test.js (② passation)
-- =============================================================================
update public.waechter_uhr
   set uebernommen = array['ks-beleg-mahnung', 'uk-bedarf']::text[]
 where id = 1
   and uebernommen is distinct from array['ks-beleg-mahnung', 'uk-bedarf']::text[];
