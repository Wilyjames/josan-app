-- EINSTELLUNG 1218 — HOTFIX/FIX et CONCEPT/V2 dont le code n'est pas encore en prod : après la pose l
-- Généré par scripts/einstellung-1218/inventaire.mjs. NON APPLIQUÉ. Ordre : staging, smoke, prod.
-- 4 clé(s). Chaque ligne n'écrit que si la valeur diffère ; le retour est dans retour.sql.
begin;
-- concept:v2_signal_zustaende_1218 · CONCEPT/V2 · CODE PAS ENCORE EN PROD
update public.app_config set value = value || jsonb_build_object('concept:v2_signal_zustaende_1218', to_jsonb('an'::text)) where key = 'read_from' and value -> 'concept:v2_signal_zustaende_1218' is distinct from to_jsonb('an'::text);
-- concept:v2_ueberwachung_1218 · CONCEPT/V2 · CODE PAS ENCORE EN PROD
update public.app_config set value = value || jsonb_build_object('concept:v2_ueberwachung_1218', to_jsonb('an'::text)) where key = 'read_from' and value -> 'concept:v2_ueberwachung_1218' is distinct from to_jsonb('an'::text);
-- fix:leser_akteur_1218 · HOTFIX/FIX · CODE PAS ENCORE EN PROD · PRÉCONDITION : Cause** : la première carte des clés arrive avant que l'app pose l'acteur de la session (effet de session d'App.jsx) ;
update public.app_config set value = value || jsonb_build_object('fix:leser_akteur_1218', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fix:leser_akteur_1218' is distinct from to_jsonb('an'::text);
-- fix:material_gsmr_1218 · HOTFIX/FIX · CODE PAS ENCORE EN PROD
update public.app_config set value = value || jsonb_build_object('fix:material_gsmr_1218', to_jsonb('an'::text)) where key = 'read_from' and value -> 'fix:material_gsmr_1218' is distinct from to_jsonb('an'::text);
commit;
