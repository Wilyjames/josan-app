-- =============================================================================
-- INVERSE de 20261213640300_q6_ersatz_motor (Z1 HF3, 13.12.2026). N'efface rien : les portes se ferment, les fonctions
-- restent, aucune ligne touchée (les deux fonctions ne font que lire). Le vrai retour est la clé zwilling:q6_konzept_1213.
-- =============================================================================
revoke execute on function public.zwilling_ersatz_optionen(text, int, int, int) from authenticated;
revoke execute on function public.zwilling_ersatz_fuer_fakt(text) from authenticated;
revoke execute on function public.zwilling_ersatz_offene() from authenticated;
