-- INVERSE de 20261213100000_zwilling_schliessen (Z1, 13.12.2026). Aucune fonction existante n'a été réécrite : il n'y a
-- aucun corps d'hier à remettre. Le vrai retour est la clé (zwilling:schliessen_katalog_1213 ≠ « an » → 55000, le client
-- revient à la règle d'hier). Cet inverse ferme en plus la porte ; il n'efface rien.
revoke execute on function public.zwilling_darf_schliessen(text, int) from authenticated;
