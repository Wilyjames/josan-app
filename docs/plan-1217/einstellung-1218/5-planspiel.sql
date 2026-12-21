-- EINSTELLUNG 1218 — PLANSPIEL innen : après la pose qui le contient
-- Généré par scripts/einstellung-1218/inventaire.mjs. NON APPLIQUÉ. Ordre : staging, smoke, prod.
-- 5 clé(s). Chaque ligne n'écrit que si la valeur diffère ; le retour est dans retour.sql.
begin;
-- planspiel:jumeau_live_1218 · PLANSPIEL · CODE PAS ENCORE EN PROD
update public.app_config set value = value || jsonb_build_object('planspiel:jumeau_live_1218', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planspiel:jumeau_live_1218' is distinct from to_jsonb('an'::text);
-- planspiel:pupitre_1217 · PLANSPIEL
update public.app_config set value = value || jsonb_build_object('planspiel:pupitre_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planspiel:pupitre_1217' is distinct from to_jsonb('an'::text);
-- planspiel:pupitre_motor_1217 · PLANSPIEL
update public.app_config set value = value || jsonb_build_object('planspiel:pupitre_motor_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planspiel:pupitre_motor_1217' is distinct from to_jsonb('an'::text);
-- planspiel:pupitre_regeln_1217 · PLANSPIEL
update public.app_config set value = value || jsonb_build_object('planspiel:pupitre_regeln_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planspiel:pupitre_regeln_1217' is distinct from to_jsonb('an'::text);
-- planspiel:pupitre_stopp_1217 · PLANSPIEL · CODE PAS ENCORE EN PROD
update public.app_config set value = value || jsonb_build_object('planspiel:pupitre_stopp_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'planspiel:pupitre_stopp_1217' is distinct from to_jsonb('an'::text);
commit;
