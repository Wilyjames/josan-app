-- =============================================================================
-- W2 (27.10.2026) — state:azkkorrektur ne se LIT plus que par la paie
-- =============================================================================
-- BEFUND (Feature-Agent, vérifié) : app_state_lesbar finit par « else true » ;
-- state:azkkorrektur n'est ni une clé `state:lohn%` ni dans la liste de
-- app_state_ist_lohn, ni dans app_state_lesematrix → tout compte connecté la
-- lit par REST (projektmanager compris). Elle porte, par ligne, maId, name,
-- monat, stunden, grund, akteur : de la donnée personnelle de paie.
--
-- QUI LA LIT DANS LE CODE (mesuré) : un seul écran, NachweisTab
-- (modules/lohn/components, l'onglet « Nachweis » de LohnBereich), ouvert par
-- les vues `lohn` (DISPO_ALLOW : master, chefin, lohn). Il lit À CÔTÉ
-- state:nachweis, déjà réservé à lohn.select (app_state_ist_lohn). QUI
-- L'ÉCRIT : azkKorrekturRepository, torWache("lohn") — mêmes profils.
-- lohn.select (Production) : lohn, geschaeftsfuehrung, administrator,
-- einsatzleiter, qualitaetsmanagement — l'audience de state:nachweis, donc
-- aucun écran de lecteur ne se vide.
--
-- LE GESTE : une ligne ARMÉE de app_state_lesematrix (le mécanisme fait pour
-- cela, 20261016091000). PAS app_state_ist_lohn : cette liste juge aussi
-- l'ÉCRITURE (app_state_schreibbar → lohn.write), et l'écriture de cette clé
-- reste celle de la matrice d'écriture (20261022233000, domaine lohn).
-- EFFET SUR L'ÉCRITURE, mesuré au banc : la matrice d'écriture de cette clé
-- n'est pas armée → app_state_schreibbar retombe sur app_state_lesbar ; un
-- projektmanager pouvait donc aussi l'ÉCRIRE. Désormais seuls les profils
-- lohn.select le peuvent — les écrivains réels (torWache("lohn") : master,
-- chefin, lohn) en font tous partie.
--
-- ROLLBACK :
--   delete from public.app_state_lesematrix where grundschluessel = 'state:azkkorrektur';
-- =============================================================================

insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('state:azkkorrektur', 'lohn.select', true,
   'W2 27.10.2026 : corrections AZK (maId, name, monat, stunden, grund, akteur). Lue par NachweisTab seul (vues lohn : master, chefin, lohn), a cote de state:nachweis (lohn.select). Armee : meme audience que state:nachweis.')
on conflict (grundschluessel) do update
  set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz;
