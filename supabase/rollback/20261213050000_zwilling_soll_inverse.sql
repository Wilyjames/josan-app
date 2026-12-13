-- INVERSE de 20261213050000_zwilling_soll (Z1, 13.12.2026). Le vrai retour est la clé (zwilling:stundenkette_1213 ≠ « an »
-- → 55000). Cet inverse ferme EN PLUS les portes appelables ; il n'efface rien (tables et journal restent).
revoke execute on function public.zwilling_soll_lesen() from authenticated;
revoke execute on function public.zwilling_soll_setzen(text, text, numeric, text, jsonb) from authenticated;
