-- =============================================================================
-- INVERSE de 20261213630000_zwilling_messung_alles (MESURE pour Z1, 13.12.2026). N'efface rien.
-- Retire les droits d'appel des portes de la mesure (lecture, geste) ; les tables zwilling_messung_beginn et
-- zwilling_messung_geste et leurs lignes restent (aucun DELETE, aucun DROP). Le vrai retour est la clé
-- read_from["zwilling:messung_alles_1213"] (absente ou « aus » : rien n'est lu, rien n'est écrit).
-- =============================================================================
revoke execute on function public.zwilling_messung_lesen() from authenticated;
revoke execute on function public.zwilling_messung_lesen(text) from authenticated;
revoke execute on function public.zwilling_messung_geste_setzen(text, text) from authenticated;
revoke execute on function public.zwilling_messung_an() from authenticated;
