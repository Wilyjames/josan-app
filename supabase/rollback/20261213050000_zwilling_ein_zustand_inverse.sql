-- INVERSE de 20261213050000_zwilling_ein_zustand (Z1, 13.12.2026).
-- Le vrai retour est la clé : zwilling:ein_zustand_1213 ≠ « an » → toutes les portes répondent 55000, le client ne les
-- appelle plus. Cet inverse ferme EN PLUS les portes appelables ; il n'efface rien (les faits et les sonneries restent).
revoke execute on function public.zwilling_fakten_melden(text, text[], jsonb) from authenticated;
revoke execute on function public.zwilling_ereignis_melden(text, text, text, text, date) from authenticated;
revoke execute on function public.zwilling_fakt_schliessen(text) from authenticated;
revoke execute on function public.zwilling_fakten_lesen() from authenticated;
-- étape 2b : zwilling_ereignisse_spiegeln() n'est appelable que par service_role (rien à fermer en plus) ; les faits
-- miroités restent, fermés ou ouverts, comme tout fait.
