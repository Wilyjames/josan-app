-- =============================================================================
-- EXT-03 · 28.10.2026 — state:auditmappen ENTRE DANS LA MATRICE D'ÉCRITURE.
-- =============================================================================
-- MESURÉ (banc src/__tests__/ext03/auditmappen-schreibrecht-pglite.test.js,
-- rouge sans cette migration) : la clé des Audit-Mappen (clause 396, l'outil
-- du Qualitätsmanager, data/repositories/auditMappe.js) n'avait AUCUNE ligne
-- dans app_state_schreibmatrix. La matrice se taisait, la clé retombait sur
-- la lecture : chacun des quinze profils Dispo pouvait vider ou réécrire les
-- Mappen du QM par l'API.
-- Le domaine existe déjà : roles.js `audit_mappe` (master, chefin, qm), et
-- `schreiben.audit_mappe` au catalogue et dans role_permissions depuis
-- 20261028030000. Ici on ne fait que RATTACHER la clé à ce domaine ; aucun
-- droit n'est créé ni retiré. Rejouable.
-- ROLLBACK :
--   delete from public.app_state_schreibmatrix where grundschluessel = 'state:auditmappen' and bereich = 'audit_mappe';
--   delete from public.app_state_bereich_standard where bereich = 'audit_mappe';
-- =============================================================================

insert into public.app_state_bereich_standard (bereich, drole) values
  ('audit_mappe', 'master'), ('audit_mappe', 'chefin'), ('audit_mappe', 'qm')
on conflict do nothing;

insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
  ('state:auditmappen', 'audit_mappe')
on conflict do nothing;
