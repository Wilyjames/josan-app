-- INVERSE de 20261213090000_zwilling_regler (Z1, étape 7, 13.12.2026).
-- Le vrai retour en arrière est la clé : zwilling:regler_1213 ≠ « an » → toutes les portes répondent 55000 (l'app d'hier).
-- Cet inverse ferme EN PLUS les portes appelables. Il n'efface rien : Fristen, Soll, niveaux d'autonomie, mesures,
-- scénarios et journal restent, avec leurs lignes.
revoke execute on function public.zwilling_regler_ziel(text) from authenticated;
revoke execute on function public.zwilling_regler_lesen() from authenticated;
revoke execute on function public.zwilling_frist_setzen(text, text, text, text, numeric, text, text) from authenticated;
revoke execute on function public.zwilling_regler_soll_setzen(text, numeric, text) from authenticated;
revoke execute on function public.zwilling_autonomie_lesen() from authenticated;
revoke execute on function public.zwilling_autonomie_setzen(text, int, text) from authenticated;
revoke execute on function public.zwilling_szenario_speichern(text, text, text, jsonb) from authenticated;
revoke execute on function public.zwilling_szenario_vorschau(text, jsonb) from authenticated;
revoke execute on function public.zwilling_szenario_annehmen(uuid) from authenticated;
revoke execute on function public.zwilling_szenario_verwerfen(uuid) from authenticated;
