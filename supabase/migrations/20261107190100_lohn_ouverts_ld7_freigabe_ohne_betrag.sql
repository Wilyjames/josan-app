-- =============================================================================
-- LOHN-OUVERTS · L-D7 (07.11.2026) — LA CLÉ DE SUIVI state:lohnfreigabe
-- PORTE DÉSORMAIS UN EURO PAR PERSONNE : L'EINSATZLEITUNG NE LE LIT PLUS.
-- =============================================================================
-- QCM C3 b (Inhaber 30.10) : l'EL voit heures, statuts et totaux, pas le
-- salaire de chacun. 20261031138200 rangeait state:lohnfreigabe parmi les clés
-- « sans euro par personne (restent tels quels) ». C'était vrai le 30.10 ;
-- depuis L-M8 (paie-reelle, 07.11 : src/modules/lohn/repository.js#freigeben)
-- chaque Freigabe garde le Brutto libéré (`brutto`). L'EL (lohn.select sans
-- lohn.betraege_lesen) le lisait en entier, et par la table miroir
-- lohn_kv_eintraege (policy app_state_lesbar).
--
-- LE GESTE (même forme que state:buerokonfig, 20261031138200) :
--  1) la ligne entière se lit par lohn.betraege_lesen (lesematrix, armée) ;
--     le miroir lohn_kv_eintraege suit (app_state_lesbar) ;
--  2) qui porte lohn.select sans ce droit lit sa part par
--     app_state_eigen_lesen : la même Freigabe moins `brutto` — statut, qui,
--     quand, reprise : tout le suivi reste ;
--  3) client : src/lib/kvEigen.js EIGEN_SCHLUESSEL nomme la clé.
-- Aucune ligne de role_permissions ne change.
-- Banc : src/modules/lohn/__tests__/audit/lohn-ouverts-ld7-el-freigabe-ohne-betrag-pglite.test.js
-- ROLLBACK :
--   delete from public.app_state_lesematrix where grundschluessel = 'state:lohnfreigabe';
--   delete from public.app_state_eigen_spec where grundschluessel = 'state:lohnfreigabe';
--   client : retirer la clé de EIGEN_SCHLUESSEL.
-- =============================================================================
insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
  ('state:lohnfreigabe', '{"lesen_mit": "lohn.select", "ohne": [{"pfade": [["*", "brutto"]], "recht": "lohn.betraege_lesen"}], "schreiben": "nein"}',
   'LOHN-OUVERTS L-D7 07.11.2026 : sans lohn.betraege_lesen, la Freigabe sans le Brutto libéré (L-M8) ; statut et suivi restent.')
on conflict (grundschluessel) do update set spec = excluded.spec, notiz = excluded.notiz;
insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('state:lohnfreigabe', 'lohn.betraege_lesen', true,
   'LOHN-OUVERTS L-D7 07.11.2026 : la ligne entière (Brutto libéré par personne) ; lohn.select sans ce droit lit par app_state_eigen_lesen.')
on conflict (grundschluessel) do update set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz;
