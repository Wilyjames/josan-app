-- EINSTELLUNG 1218 — clés dont le code complet n'arrive qu'avec la pose m
-- Généré par scripts/einstellung-1218/inventaire.mjs. NON APPLIQUÉ. Ordre : staging, smoke, prod.
-- 1 clé(s). Chaque ligne n'écrit que si la valeur diffère ; le retour est dans retour.sql.
begin;
-- vernetzung:pont_1218 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:pont_1218', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:pont_1218' is distinct from to_jsonb('an'::text);
commit;
