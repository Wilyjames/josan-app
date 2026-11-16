-- =============================================================================
-- SRV-APP-STATE-DECLENCHEURS · étape 2 (A, 20261106T215748Z) — LA MATRICE
-- D'ÉCRITURE SUIT LE CODE POUR state:dispomsgs.
-- =============================================================================
-- CONSTAT (train 23, dcccbfb32) :
--  · src/modules/dispoteam/nachrichtenRepository.js écrit state:dispomsgs sous
--    seriellesRepository(…, { wache: torWache("nachrichten") }) ; tous ses
--    écrivains passent par cette porte : _matrix-aus-dem-code.js dérive la paire
--    state:dispomsgs|nachrichten.
--  · Aucune migration ne la sème : josan-v2-001 ⑥ (« le semis du SQL ne peut pas
--    dériver du code ») est ROUGE sur le train 23. En prod, la matrice n'a aucune
--    ligne state:dispomsgs.
-- WAS : la paire (state:dispomsgs, nachrichten) dans app_state_schreibmatrix, et
--  le standard du domaine « nachrichten » dans app_state_bereich_standard
--  (roles.js SCHREIB_BEREICHE.nachrichten.standard = ALLE_PROFILE, les 15 profils
--  de app_state_dispo_profil). Le contenu est celui de 150400 ④bis (dispoteam,
--  coord/dispoteam-modern), qui sème la même chose avec « on conflict do
--  nothing » : les deux migrations commutent, l'ordre de pose est libre.
-- EFFET SUR LES ÉCRITURES : aucun aujourd'hui pour le client. La garde serveur
--  par domaine juge state:dispomsgs comme la porte du code (standard = tous les
--  profils Dispo) ; trg_00_dispomsgs_garde (150400), s'il est posé, ferme avant.
--  Aucun déclencheur ni aucune fonction n'est touché ; aucun objet de droits-fuites.
-- REJOUABLE : on conflict do nothing ; le standard n'est semé que si la table existe.
-- ROLLBACK :
--   delete from public.app_state_schreibmatrix where grundschluessel = 'state:dispomsgs' and bereich = 'nachrichten';
--   (le standard « nachrichten » reste : il est celui de roles.js, partagé par
--    les autres clés du domaine s'il y en a.)
-- Banc : src/__tests__/bugs947/l15/josan-v2-001-app-state-rechte-serverseitig.test.js ⑥
--        + src/__tests__/srv-app-state-declencheurs/schreibmatrix-dispomsgs-pglite.test.js
-- =============================================================================

insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
  ('state:dispomsgs', 'nachrichten')
on conflict (grundschluessel, bereich) do nothing;

do $do$
begin
  if to_regclass('public.app_state_bereich_standard') is not null then
    insert into public.app_state_bereich_standard (bereich, drole)
    select 'nachrichten', d from unnest(array['master', 'chefin', 'einsatzleiter', 'teamleiter', 'verwaltung', 'lohn', 'lnb',
      'kraftstoff', 'fuhrpark', 'statistiker', 'projektmanager', 'unterkunft', 'fahrgemeinschaft', 'material', 'qm']) d
    on conflict do nothing;
  end if;
end
$do$;
