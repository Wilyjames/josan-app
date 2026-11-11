-- =============================================================================
-- TRAIN 30 (11.11.2026) — LA MATRICE D'ÉCRITURE SUIT LE CODE POUR state:warueck :
-- LA PAIRE (state:warueck, verwaltung).
-- =============================================================================
-- CONSTAT (tête 2a8b95bc09) :
--  · b10b2767aa (revue bestaetigung 11.11, A1) : le repli client du renommage
--    (src/modules/bestaetigung/namenUmhaengen.js, offeneRueckUmhaengen) écrit
--    state:warueck sous seriellesRepository(…, { wache: torWache("verwaltung") }).
--    _matrix-aus-dem-code.js dérive donc la paire state:warueck|verwaltung, à
--    côté de bestaetigung et plan (20261016090000, l. 493-494).
--  · Aucune migration ne la sème : josan-v2-001 ⑥ (« le semis du SQL ne peut
--    pas dériver du code ») est ROUGE.
-- WAS : UNE ligne de app_state_schreibmatrix : (state:warueck, verwaltung).
--  Le standard du domaine « verwaltung » est déjà semé (20261016090000) ; rien
--  d'autre n'est touché : aucune fonction, aucun déclencheur, aucune policy,
--  aucune ligne de role_permissions, aucune part de app_state_teilrecht.
-- RECHTE : aucun droit retiré ; aucun droit ouvert EN PRATIQUE. La matrice
--  juge en OU (app_state_matrix_urteil, 20261028030000) : un porteur de
--  schreiben.verwaltung passe désormais la RLS de state:warueck, mais la garde
--  des parts (trg_16_app_state_teilrecht, 20261027050000) ne lui connaît aucune
--  part de cette clé (bestaetigung, plan, sicherung) et le refuse comme hier :
--  42501 « kein Schreibbereich für state:warueck » (hier : 0 ligne, RLS).
--  Mesuré en PGlite avant/après, profil verwaltung : renommer, ajouter, retirer,
--  valider un retour — refusés avant comme après ; l'Einsatzleitung écrit
--  avant comme après. Donner à la Verwaltung la part « renommer un retour en
--  attente » serait un élargissement : décision du propriétaire, PAS ici
--  (voir 20261111310000, F30).
--  À SAVOIR : avec app_state_ma_schalter.teil_scharf = false (levier de la
--  phase 2 des parts), cette ligne laisserait un porteur de schreiben.verwaltung
--  écrire state:warueck en entier. Ne pas désarmer ce levier sans retirer la ligne.
-- SPERRE : aucune au-delà du verrou de ligne d'un INSERT ; ni DDL, ni réécriture.
-- REJOUABLE : on conflict do nothing.
-- ROLLBACK : retirer la ligne (state:warueck, verwaltung) de
--  public.app_state_schreibmatrix (geste de coordinateur, jamais dans une migration).
-- Banc : src/__tests__/bugs947/l15/josan-v2-001-app-state-rechte-serverseitig.test.js ⑥
-- =============================================================================

insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
  ('state:warueck', 'verwaltung')
on conflict (grundschluessel, bereich) do nothing;
