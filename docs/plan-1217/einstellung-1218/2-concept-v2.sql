-- EINSTELLUNG 1218 — CONCEPT/V2, code en prod, sans précondition
-- Généré par scripts/einstellung-1218/inventaire.mjs. NON APPLIQUÉ. Ordre : staging, smoke, prod.
-- 1 clé(s). Chaque ligne n'écrit que si la valeur diffère ; le retour est dans retour.sql.
begin;
-- d8:arbzg_zeilen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('d8:arbzg_zeilen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'd8:arbzg_zeilen' is distinct from to_jsonb('an'::text);
commit;
