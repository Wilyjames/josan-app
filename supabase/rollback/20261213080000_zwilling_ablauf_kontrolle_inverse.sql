-- INVERSE de 20261213080000_zwilling_ablauf_kontrolle (Z1, étape 6). Le vrai retour est la clé
-- (zwilling:ablauf_kontrolle_1213 ≠ « an » → 55000, le client n'appelle rien). Ceci ferme EN PLUS la porte appelable.
-- Rien n'est effacé : la migration n'a créé aucune table.
revoke execute on function public.zwilling_ablauf_kontrolle() from authenticated;
