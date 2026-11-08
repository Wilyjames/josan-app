-- =============================================================================
-- ZUG 5 · KOLLISION (04.11.2026) — LA PROBE DE LOT B SUIT LES DÉCLENCHEURS DU JOUR.
-- =============================================================================
-- BEFUND : LOT B (20261103171100) copie les déclencheurs BEFORE UPDATE de
--  app_state sur public.dokumente_wache_probe (dokumente_probe_wachen_angleichen)
--  AU MOMENT de 171100. Ensuite LOT G (20261103176000 : WHEN, _weg, _neu) et
--  l'audit G4b (20261104070000 : trg_18_app_state_nachtrag_entscheiden) changent
--  ces déclencheurs : la probe juge avec les gardes d'avant
--  (dokumente_probe_paritaet : fehlt/zuviel non vides ; bancs lot-b/lotb-wachen-probe,
--  lotb-nachzug ②). L'en-tête de 171100 le prescrit : après tout changement des
--  déclencheurs de app_state, rappeler dokumente_probe_wachen_angleichen().
-- WAS : ce rappel, après toutes les migrations du 03./04.11 (rejouable).
-- NICHT GEÄNDERT : les déclencheurs de app_state, les fonctions de LOT B.
-- ROLLBACK : sans objet (la probe suit les déclencheurs du moment) ; toute
--  migration future qui touche un déclencheur de app_state rappelle la fonction.
-- =============================================================================
do $do$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  else
    raise notice 'ZUG5 : dokumente_probe_wachen_angleichen fehlt (Welt ohne LOT B)';
  end if;
end
$do$;
