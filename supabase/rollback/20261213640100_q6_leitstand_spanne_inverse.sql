-- =============================================================================
-- INVERSE de 20261213640100_q6_leitstand_spanne (Z1 HF3, 13.12.2026). N'efface rien.
-- Ferme la porte : zwilling_kette_woche_spanne n'est plus exécutable par le bureau (les fonctions restent, aucune ligne
-- touchée). Le vrai retour est la clé zwilling:q6_konzept_1213 (AUS : la porte d'hier zwilling_kette_woche_lesen).
-- =============================================================================
revoke execute on function public.zwilling_kette_woche_spanne(int) from authenticated;
