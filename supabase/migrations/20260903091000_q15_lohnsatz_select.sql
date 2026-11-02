-- =============================================================================
-- 20260903091000_q15_lohnsatz_select.sql
-- Q15 — LA PAIE SE COUPE EN DEUX ÉTAGES : LE SUIVI, ET LES TAUX.
-- 03.09.2026 — WILFRID TRANCHE (Q15) : « toutes les questions ont comme réponse
-- ta recommandation ». Recommandation appliquée telle quelle : l'Einsatzleitung
-- GARDE les euros du suivi, et ne voit PAS les taux horaires.
-- =============================================================================
--
--  CE QUI L'A FAIT NAÎTRE. Le 02.09, Q23 a ouvert `lohn.select` à
--  `einsatzleiter` — le Bloc 15 (mission 48) du Wortlaut lui promet le suivi
--  mot pour mot, et l'écran le lui montrait déjà en lecture seule pendant que
--  la base lui fermait la porte. Cette migration-là disait elle-même sa limite,
--  et la voici relue à la source (20260902190000, § « CE QU'ELLE NE FAIT PAS ») :
--  « elle ne découpe pas les clés de paie en deux étages (le suivi d'un côté,
--  les salaires de l'autre) ».
--
--  Or `public.app_state_ist_lohn` couvre `state:lohn%` par un LIKE — depuis le
--  n°370 (28.08), `state:lohnsaetze` porte les TAUX HORAIRES, et il tombe dans
--  ce LIKE. Une permission unique gouvernait donc deux choses de nature
--  différente : ce que coûte un chantier ce mois-ci (le suivi, que
--  l'Einsatzleitung doit voir pour piloter) et ce que gagne chaque personne à
--  l'heure (le barème, qui ne regarde que la paie et la direction). En ouvrant
--  le premier, Q23 a ouvert le second par la même porte.
--
--  CE QUE CETTE MIGRATION FAIT, ET LA DIFFICULTÉ QU'ELLE RÉSOUT. Elle crée
--  l'étage manquant : une permission NEUVE, `lohnsatz.select`, tenue aux TROIS
--  RÔLES D'HIER — ceux que la migration du 13.08 nommait quand `lohn.select`
--  était la seule serrure de la paie : `administrator`, `geschaeftsfuehrung`,
--  `lohn`. Personne ne perd rien : ces trois-là lisaient déjà les taux, ils
--  les lisent encore. Un seul rôle voit sa vue rétrécir — `einsatzleiter`, qui
--  a reçu la lecture de la paie il y a un jour, et qui n'a jamais eu les taux
--  avant-hier. Ce n'est donc pas un droit retiré : c'est la moitié de Q23 qui
--  n'avait pas encore été écrite.
--
--  L'ORDRE DES BRANCHES EST LA MIGRATION. `state:lohnsaetze` satisfait AUSSI
--  `app_state_ist_lohn` (le LIKE `state:lohn%`). La branche neuve doit donc
--  passer AVANT elle, sans quoi elle serait morte à l'écriture même : un CASE
--  rend la PREMIÈRE branche vraie. Les deux branches suivantes sortent
--  caractère pour caractère de 20260902140000 (n°403) — rien d'autre ne change
--  de comportement.
--
--  L'ÉCRITURE N'EST PAS TOUCHÉE, et il faut dire pourquoi plutôt que de le
--  laisser deviner : `app_state_schreibbar` juge déjà `state:lohnsaetze` par
--  `app_state_ist_lohn` → `lohn.write`, que portent EXACTEMENT
--  `administrator`, `geschaeftsfuehrung`, `lohn` (Q23, §2). La liste voulue et
--  la liste effective coïncident donc déjà au caractère près ; ajouter une
--  branche `lohnsatz.write` ne changerait aucun verdict et créerait une
--  seconde vérité à tenir. Si un jour l'écriture des taux doit se séparer de
--  l'écriture de la paie, c'est ICI que la branche s'ajoutera.
--
--  RÉSULTAT, EN UNE PHRASE : `einsatzleiter` lit `state:lohn` et
--  `state:nachweis` (le suivi Büro/Baustelle, avec ses euros — c'est le sens de
--  la décision de Wilfrid, pas un effet de bord) et ne lit PLUS
--  `state:lohnsaetze`. Les trois métiers de la paie lisent tout, comme hier.
--
--  CE QU'ELLE NE FAIT PAS : elle ne touche à aucune policy (app_state_lesen /
--  _aendern / _einfuegen consultent déjà `app_state_lesbar` par son nom : le
--  `create or replace` ci-dessous s'applique à elles sans les recréer — c'est
--  la même mécanique que le n°403 et Q23), et elle ne donne `lohnsatz.select`
--  à aucun profil neuf : les trois profils servis le même jour par la
--  migration 20260903090000 (unterkunft, fahrgemeinschaft, projektmanager)
--  n'en reçoivent RIEN, ni ici ni là-bas.
--
--  Idempotente : ON CONFLICT DO NOTHING, CREATE OR REPLACE. Double application
--  vérifiée au banc PGlite (scripts/db-test.mjs, section Y).
-- =============================================================================

-- 1) L'ÉTAGE NEUF. Les trois rôles d'hier, nommés — pas un de plus.
--    (13.08 : « Si cette répartition ne convient pas, c'est CETTE liste qu'il
--    faut changer — elle est ici, en clair, et nulle part ailleurs. »)
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'lohnsatz.select'),
  ('geschaeftsfuehrung', 'lohnsatz.select'),
  ('lohn',               'lohnsatz.select')
on conflict do nothing;

-- 2) LE PRÉDICAT DE LECTURE, avec sa branche en TÊTE. Les deux branches
--    suivantes sont celles du n°403, inchangées ; le `else true` aussi.
create or replace function public.app_state_lesbar(p_key text)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select case when p_key = 'state:lohnsaetze'          then public.authorize('lohnsatz.select')
              when public.app_state_ist_lohn(p_key)     then public.authorize('lohn.select')
              when public.app_state_ist_personal(p_key) then public.authorize('personal.select')
              else true end;
$$;
grant execute on function public.app_state_lesbar(text) to authenticated;

comment on function public.app_state_lesbar(text) is
  'Qui lit quelle clé du KV app_state. Trois étages, dans cet ordre — l''ordre EST la règle, un CASE rend la première branche vraie : state:lohnsaetze (les taux horaires) exige lohnsatz.select ; toute autre clé de paie (app_state_ist_lohn, LIKE state:lohn% + les six clés nommées le 13.08) exige lohn.select ; state:personalakte exige personal.select ; tout le reste est lisible par tout compte connecté. Q15, 03.09.2026 : la branche des taux est née parce que Q23 (02.09) a donné lohn.select à einsatzleiter pour le SUIVI et lui a ouvert les BARÈMES par la même porte. Écriture : voir app_state_schreibbar.';
