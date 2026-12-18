-- EINSTELLUNG 1218 — CONCEPT/V2, code en prod, sans précondition
-- Généré par scripts/einstellung-1218/inventaire.mjs. NON APPLIQUÉ. Ordre : staging, smoke, prod.
-- 9 clé(s). Chaque ligne n'écrit que si la valeur diffère ; le retour est dans retour.sql.
begin;
-- bestaetigung:erinnerung_ep_server · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('bestaetigung:erinnerung_ep_server', to_jsonb('an'::text)) where key = 'read_from' and value -> 'bestaetigung:erinnerung_ep_server' is distinct from to_jsonb('an'::text);
-- bestaetigung:zellname_fiche_1121 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('bestaetigung:zellname_fiche_1121', to_jsonb('an'::text)) where key = 'read_from' and value -> 'bestaetigung:zellname_fiche_1121' is distinct from to_jsonb('an'::text);
-- d8:arbzg_zeilen · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('d8:arbzg_zeilen', to_jsonb('an'::text)) where key = 'read_from' and value -> 'd8:arbzg_zeilen' is distinct from to_jsonb('an'::text);
-- dokumente:fristen_server · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('dokumente:fristen_server', to_jsonb('an'::text)) where key = 'read_from' and value -> 'dokumente:fristen_server' is distinct from to_jsonb('an'::text);
-- ln:unterschrift_server · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('ln:unterschrift_server', to_jsonb('an'::text)) where key = 'read_from' and value -> 'ln:unterschrift_server' is distinct from to_jsonb('an'::text);
-- unterkunft:fristen_server · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('unterkunft:fristen_server', to_jsonb('an'::text)) where key = 'read_from' and value -> 'unterkunft:fristen_server' is distinct from to_jsonb('an'::text);
-- unterweisung:fristen_server · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('unterweisung:fristen_server', to_jsonb('an'::text)) where key = 'read_from' and value -> 'unterweisung:fristen_server' is distinct from to_jsonb('an'::text);
-- vernetzung:pont_1218 · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('vernetzung:pont_1218', to_jsonb('an'::text)) where key = 'read_from' and value -> 'vernetzung:pont_1218' is distinct from to_jsonb('an'::text);
-- zeit:zf_mineurs · CONCEPT/V2
update public.app_config set value = value || jsonb_build_object('zeit:zf_mineurs', to_jsonb('an'::text)) where key = 'read_from' and value -> 'zeit:zf_mineurs' is distinct from to_jsonb('an'::text);
commit;
