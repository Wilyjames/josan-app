-- INVERSE de 20261213631000_zwilling_messung_fakt_stunden (MESURE 76, 13.12.2026). N'efface rien : la table et ses lignes
-- restent ; plus personne ne dépose ni ne lit (droits retirés) ; le navigateur garde sa mesure locale, comme hier.
revoke execute on function public.zwilling_messung_stunden_setzen(jsonb) from authenticated;
revoke execute on function public.zwilling_messung_im_spiel(text) from authenticated;
