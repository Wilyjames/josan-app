-- =============================================================================
-- 20261222188300 · C4-PLAN-SOFORT (23.12.2026) — LA TABLE DES PRÉVISIONS DATÉES DIT SA CLASSE.
-- ÉCRITE SEULEMENT : COORD2 la pose en staging, puis en prod.
--
-- CONSTAT (banc src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js) : public.planspiel_prognose_datiert, créée par
--   20261222188100, n'a pas de ligne dans tabellen_klassen. La sortie d'usine refuse alors tout, avec son nom (23514).
-- POURQUOI UNE MIGRATION NEUVE : 20261222188100 est posée (staging et prod, 23.12.) ; une migration posée ne se modifie pas.
-- LA CLASSE : « system », comme audit_kette : une prévision gardée est une preuve, elle ne s'efface jamais. « betrieb » ferait
--   échouer la sortie d'usine, qui efface les tables de saisie : le déclencheur de la table le refuse (55000).
-- NE CHANGE PAS : aucune table, fonction, règle de droit ni donnée. Ni nom, ni montant, ni paie. REJOUABLE.
-- INVERSE : supabase/rollback/20261222188300_planspiel_prognose_datiert_klasse_1223_inverse.sql (jamais joué d'office).
-- BANC : src/modules/zwillingRegler/q2rest/__tests__/prognose-datiert-klasse-1223-pglite.test.js
-- =============================================================================
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('planspiel_prognose_datiert', 'system', 'C4 (23.12.2026) : datierte Prognosen der Stundenkette mit ihren Annahmen, nur anhängen. Ein Nachweis : nie geändert, nie gelöscht.', null, 0)
on conflict (tabelle) do nothing;
