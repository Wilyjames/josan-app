-- EINSTELLUNG 1218 — HOTFIX/FIX, code en prod, sans précondition
-- Généré par scripts/einstellung-1218/inventaire.mjs. NON APPLIQUÉ. Ordre : staging, smoke, prod.
-- 2 clé(s). Chaque ligne n'écrit que si la valeur diffère ; le retour est dans retour.sql.
begin;
-- hotfix:chiffres_c5_1217 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:chiffres_c5_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:chiffres_c5_1217' is distinct from to_jsonb('an'::text);
-- hotfix:signal_trous_1217 · HOTFIX/FIX
update public.app_config set value = value || jsonb_build_object('hotfix:signal_trous_1217', to_jsonb('an'::text)) where key = 'read_from' and value -> 'hotfix:signal_trous_1217' is distinct from to_jsonb('an'::text);
commit;
