-- =============================================================================
--  07.11.2026 · coord/lohn-mineurs · MINEURS PAIE L-D7 (AUDIT-lohn, volet-droits D7)
--  LE BRUTTO LIBÉRÉ NE SE LIT QUE PAR lohn.betraege_lesen.
--
--  CE QUI A CHANGÉ. 20261031138200 (QCM C3 b, Inhaber 30.10.2026) rangeait state:lohnfreigabe parmi les clés
--  « sans euro par personne (restent tels quels) » : l'EL (lohn.select) la lisait entière, pour son suivi. Depuis
--  L-M8 (coord/paie-reelle, accepté par C.aud-lohn), chaque Freigabe garde le Brutto libéré (`brutto`, par
--  personne) : la clé porte désormais un euro par personne, lisible par l'EL et par son miroir lohn_kv_eintraege
--  (policy app_state_lesbar(quelle)).
--
--  LE GESTE — celui de 20261031138200 pour state:bueroabschluss, mot pour mot :
--   1) app_state_lesematrix : la clé ENTIÈRE se lit par lohn.betraege_lesen (master, chefin, lohn) — le miroir suit
--      (app_state_lesbar) ;
--   2) app_state_eigen_spec : qui porte lohn.select sans ce droit lit sa part par app_state_eigen_lesen, la même
--      valeur moins `*.brutto` — statut, mois, nom, auteur et date de la Freigabe restent (le suivi de l'EL) ;
--   3) client : src/lib/kvEigen.js EIGEN_SCHLUESSEL nomme la clé.
--  AUCUNE ligne de role_permissions ne change. Aucune donnée n'est écrite.
--
--  RÜCKWEG :
--   delete from public.app_state_lesematrix where grundschluessel = 'state:lohnfreigabe';
--   delete from public.app_state_eigen_spec where grundschluessel = 'state:lohnfreigabe';
--   le client : retirer la clé de EIGEN_SCHLUESSEL.
-- =============================================================================

insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
  ('state:lohnfreigabe', '{"lesen_mit": "lohn.select", "ohne": [{"pfade": [["*", "brutto"]], "recht": "lohn.betraege_lesen"}], "schreiben": "nein"}',
   'L-D7 / L-M8 07.11.2026 : sans lohn.betraege_lesen, la Freigabe sans le Brutto libéré ; statut, mois, auteur restent.')
on conflict (grundschluessel) do update set spec = excluded.spec, notiz = excluded.notiz;

insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('state:lohnfreigabe', 'lohn.betraege_lesen', true,
   'L-D7 / L-M8 07.11.2026 : la ligne entière (Brutto libéré par personne) ; lohn.select sans ce droit lit par app_state_eigen_lesen.')
on conflict (grundschluessel) do update set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz;
