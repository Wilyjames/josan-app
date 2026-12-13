-- =============================================================================
-- INVERSE de 20261213710300_zwilling_klassen_nachtrag_2.sql — JAMAIS JOUÉ D'OFFICE (acte à la main).
-- N'EFFACE RIEN, comme l'inverse de 20261213114400. Les trois lignes de catalogue ne changent aucun droit ni aucune
-- donnée : elles disent seulement à werksreset() ce qu'une sortie d'usine garde. Les retirer ferait de nouveau REFUSER
-- werksreset() (23514) pour tout profil, sans rien rendre ; l'inverse sûr est de les laisser. Si une classe devait
-- changer, une migration NEUVE la reclasse (update … set klasse = …, begruendung = …), avec son motif — jamais un delete.
-- =============================================================================
select 1;
