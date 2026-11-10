-- =============================================================================
-- LOT L (sécurité, 11.11.2026) · 4 — state:monatsabschluss : un Mitarbeiter lit
-- le STATUT du mois, plus la photo de paie de ses collègues.
--
-- La RLS d'app_state ferme cette clé à un Mitarbeiter (lesematrix,
-- lohn.betraege_lesen). Mais la porte app_state_eigen_lesen (SECURITY DEFINER,
-- EXECUTE authenticated) la sert « en part » à TOUT compte connecté : la spec
-- (20261107152500) ne retire que les montants en € ; il reste, pour chaque
-- collègue, schnappschuss.lohn.jeMitarbeiter[] = { maId, name, netMin (minutes
-- payées), azkEinbehaltenStunden, … }. Mesuré (banc l4) : une session
-- Mitarbeiter obtient les minutes payées de chacun par
--   rpc('app_state_eigen_lesen', { p_key: 'state:monatsabschluss' }).
--
-- Correction : une part « ma » de la spec (le mécanisme existant de
-- app_state_eigen_spec_fuer, déjà utilisé pour state:chatindex, …) : la session
-- Mitarbeiter garde le statut de chaque mois (ce que lisent ses écrans :
-- bestaetigung/repository.js → `(abschluss[monat] || {}).status`) et ne reçoit
-- plus `schnappschuss`. Rien ne change pour un compte de bureau : la part de
-- base (et ses règles en €) reste mot pour mot celle en place — on AJOUTE la
-- clé « ma » à la spec existante (`||`), on ne la réécrit pas.
--
-- Idempotente. Aucune donnée métier touchée (une ligne de réglage).
-- ROLLBACK : update public.app_state_eigen_spec set spec = spec - 'ma'
--            where grundschluessel = 'state:monatsabschluss';
-- =============================================================================
update public.app_state_eigen_spec
   set spec = spec || jsonb_build_object('ma', jsonb_build_object(
         'schreiben', 'nein',
         'ohne', jsonb_build_array(jsonb_build_object(
           'recht', 'lohn.betraege_lesen',
           'pfade', jsonb_build_array(jsonb_build_array('*', 'schnappschuss')))))),
       notiz = coalesce(notiz, '') || ' · LOT L 11.11.2026 : part « ma » = le statut seul (sans schnappschuss).'
 where grundschluessel = 'state:monatsabschluss'
   and not (spec ? 'ma');
