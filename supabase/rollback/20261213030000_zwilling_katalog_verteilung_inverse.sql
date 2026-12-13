-- INVERSE de 20261213030000_zwilling_katalog_verteilung (Z1, 13.12.2026).
-- Le vrai retour en arrière est la clé : zwilling:katalog_verteilung_1213 ≠ « an » → toutes les portes répondent 55000 et
-- le client ne les appelle plus (l'app d'hier). Cet inverse ferme EN PLUS les portes appelables. Il n'efface rien :
-- les tables (catalogue, Vertretung, rattachement, journal) restent, avec leurs lignes et leur historique.
revoke execute on function public.zwilling_verteilung(text) from authenticated;
revoke execute on function public.zwilling_katalog_stand() from authenticated;
revoke execute on function public.zwilling_katalog_lesen() from authenticated;
revoke execute on function public.zwilling_katalog_setzen(text, text[], text) from authenticated;
revoke execute on function public.zwilling_vertretung_setzen(text, text) from authenticated;
revoke execute on function public.zwilling_meine_ablaeufe() from authenticated;
