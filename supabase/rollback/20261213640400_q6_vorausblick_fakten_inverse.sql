-- =============================================================================
-- INVERSE de 20261213640400_q6_vorausblick_fakten (Z1 HF3, 13.12.2026). N'efface rien : les portes se ferment, les
-- fonctions restent ; les préavis déjà émis (zwilling_fakten « vorwarnung:% ») restent dans la file, jamais effacés —
-- ils se ferment d'eux-mêmes à leur frist. Le vrai retour est la clé zwilling:q6_konzept_1213.
-- =============================================================================
revoke execute on function public.zwilling_vorausblick_fakten(int) from authenticated;
revoke execute on function public.zwilling_vorwarnung_melden() from authenticated;
