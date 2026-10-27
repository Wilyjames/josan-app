-- =============================================================================
-- W4 · 27.10.2026 — LES DROITS DE LECTURE W4 PORTENT UN NOM.
--
-- Règle du Inhaber (27.10.2026) : tout droit se règle dans l'app ; aucune
-- liste de rôles dans une migration, une policy ou une RPC — seulement des
-- permissions nommées (union des rôles multiples, authorize()).
--
-- Cinq permissions nouvelles, données ici à tous les rôles serveur SAUF
-- mitarbeiter (= le partage d'avant W4 pour les profils Dispo, rien de moins) :
--   kraftstoff.daten_lesen  state:fuelreq en entier          (040300)
--   notation.daten_lesen    state:notation en entier         (040300)
--   fuhrpark.daten_lesen    state:fuhrpark en entier         (040300)
--   verwaltung.daten_lesen  state:verwaltung en entier       (040300)
--   verlauf.alle_lesen      le Verlauf de tous, pas que le sien (040200)
-- Sans elles, le compte lit SA part (app_state_eigen_lesen, 040100).
-- Retrait d'un droit = une ligne de role_permissions, rien d'autre.
-- =============================================================================

insert into public.role_permissions (rolle, permission)
select r.rolle::public.rolle, p.permission
  from unnest(array['administrator', 'geschaeftsfuehrung', 'teamleiter', 'einsatzplaner',
                    'einsatzleiter', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung',
                    'lohn', 'materialwirtschaft', 'ln_manager', 'unterkunft',
                    'fahrgemeinschaft', 'projektmanager', 'qualitaetsmanagement']) as r(rolle)
 cross join unnest(array['kraftstoff.daten_lesen', 'notation.daten_lesen', 'fuhrpark.daten_lesen',
                         'verwaltung.daten_lesen', 'verlauf.alle_lesen']) as p(permission)
on conflict do nothing;
