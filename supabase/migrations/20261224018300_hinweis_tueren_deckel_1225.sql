-- =============================================================================
-- 20261224018300_hinweis_tueren_deckel_1225 · FONCTIONS-1 (25.12.2026, concept 1 n° 6)
-- CONSTAT : deux propositions du 23.12. avaient le plafond 2 parce que leur geste n'avait pas d'exécuteur (20261223421000, 20261223423000). Le code lui en donne un
--   (src/lib/vernetzung/wirkung/alleTueren1225.js, clé vernetzung:alle_tueren_1225) : « Aushang noch nicht von allen bestätigt » rappelle après un oui (3) ;
--   « Nachtrag ohne Nachweis » devient une tâche du LN-Management, avec Rückgängig (4). Le plafond du serveur doit suivre.
-- ICI : le plafond de ces deux Abläufe, RIEN D'AUTRE. Le niveau RÉGLÉ (zwilling_ablauf_stufe) n'est pas touché : il reste à 2 tant que le Chef ne le monte pas.
--   Un niveau déjà enregistré AU-DESSUS du plafond d'avant : cet Ablauf n'est pas changé et un avis le dit. Un plafond déjà assez haut : rien. Rejouable.
--   Clé vernetzung:auto_max_1217 AUS : aucune donnée écrite. La ligne d'avant est gardée dans zwilling_plafonds_vorher (20261224011100).
-- Clé du code éteinte : aucun effet, les deux gestes gardent leur plafond 2 dans le code.
-- INVERSE : supabase/rollback/20261224018300_hinweis_tueren_deckel_1225_inverse.sql · BANC : src/__tests__/alle-tueren-1225/hinweis-deckel-pglite.test.js
-- =============================================================================
do $hoch$
declare
  v record;
  v_alt int;
  v_stufe int;
begin
  if to_regclass('public.zwilling_ablauf_deckel') is null or to_regclass('public.zwilling_ablauf_stufe') is null or to_regclass('public.zwilling_plafonds_vorher') is null
     or to_regprocedure('public.vernetzung_auto_max_an()') is null then return; end if;
  if not public.vernetzung_auto_max_an() then raise notice 'vernetzung:auto_max_1217 AUS : aucune donnée écrite'; return; end if;
  for v in select x.id, x.deckel from (values ('D2.anschlaege.erinnern', 3), ('projekte.ablauf.nachtragKreislauf', 4)) x(id, deckel)
            join public.zwilling_ablauf_kette k on k.ablauf_id = x.id and not k.paie group by x.id, x.deckel loop
    select d.deckel into v_alt from public.zwilling_ablauf_deckel d where d.ablauf_id = v.id;
    continue when coalesce(v_alt, 0) >= v.deckel;
    select s.stufe into v_stufe from public.zwilling_ablauf_stufe s where s.ablauf_id = v.id;
    if v_alt is not null and coalesce(v_stufe, 0) > v_alt then raise notice '% : niveau % déjà enregistré au-dessus du plafond %. Plafond non levé.', v.id, v_stufe, v_alt; continue; end if;
    insert into public.zwilling_plafonds_vorher (art, id, vorher)
    values ('deckel', v.id, (select to_jsonb(d) from public.zwilling_ablauf_deckel d where d.ablauf_id = v.id))
    on conflict (art, id) do nothing;
    insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene) values (v.id, v.deckel, 'projekte')
    on conflict (ablauf_id) do update set deckel = excluded.deckel;
  end loop;
end $hoch$;
