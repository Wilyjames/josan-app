-- =============================================================================
-- INVERSE de 20261218531000_v2_klassen_nachtrag.sql — JAMAIS JOUÉ D'OFFICE (acte à la main).
-- N'EFFACE RIEN. Les deux lignes de catalogue ne changent aucun droit ni aucune donnée : elles disent seulement à
-- werksreset() ce qu'une sortie d'usine garde ou vide. Les retirer ferait de nouveau REFUSER werksreset() (23514) pour
-- tout profil, sans rien rendre en échange ; l'inverse sûr est donc de les laisser. Si une classe devait changer, une
-- migration NEUVE la reclasse (update … set klasse = …, begruendung = …), avec son motif — jamais un delete.
-- Même choix que supabase/rollback/20261213114400_zwilling_klassen_nachtrag_inverse.sql.
-- =============================================================================
select 1;
