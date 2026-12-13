-- INVERSE de 20261213140000_zwilling_leitstand_voll (Z1, 13.12.2026). Le vrai retour est la clé (zwilling:leitstand_voll_1213 et
-- zwilling:fristen_wirken_1213 ≠ « an » → 55000). Cet inverse ferme EN PLUS les portes appelables ; il n'efface rien
-- (tables, historique hebdomadaire, pièces d'autonomie et mesures restent).
revoke execute on function public.zwilling_kette_woche_schreiben(date, jsonb) from authenticated;
revoke execute on function public.zwilling_kette_woche_lesen() from authenticated;
revoke execute on function public.zwilling_leitstand_soll_setzen(text, text, numeric, text, jsonb) from authenticated;
revoke execute on function public.zwilling_autonomie_melden(text, text, text) from authenticated;
revoke execute on function public.zwilling_autonomie_einheitlich() from authenticated;
revoke execute on function public.zwilling_fristen_wirksam() from authenticated;
