-- =============================================================================
-- W4 · RECHTE-EINHEIT (27.10.2026) — A14 : ABZEICHNEN D'UN POINT DE CHECKLISTE.
-- =============================================================================
-- Coordination 27.10.2026 : Inhaber « QM behält seine Kontrollen » + Note 29
-- du Wortlaut (« la personne qui a contrôlé peut cocher elle-même ») → un
-- domaine étroit `checkliste_abzeichnen` = porteurs d'aujourd'hui de
-- `projekte` (administrator, GF, statistiker, projektmanager) + QM. NI `akte`
-- (les 15 profils) NI `audit_mappe` (exclurait les porteurs de projekte).
-- Code : aktenRepository.punktGeprueft juge ce domaine (darfSchreiben) ;
-- roles.js SCHREIB_BEREICHE le déclare ; la dérivation de la matrice le lit
-- (HANDGARDE, vérifiée sur la source).
-- Serveur : state:akten = projekte ∪ checkliste_abzeichnen (le serveur ne voit
-- que la clé : il ne refuse jamais plus que la porte).
-- ROLLBACK :
--   delete from public.app_state_schreibmatrix where grundschluessel = 'state:akten' and bereich = 'checkliste_abzeichnen';
--   delete from public.app_state_bereich_standard where bereich = 'checkliste_abzeichnen';
--   delete from public.role_permissions where permission = 'schreiben.checkliste_abzeichnen';
-- =============================================================================

insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
  ('schreiben.checkliste_abzeichnen', 'schreiben', 'Allgemein', 'Checkliste abzeichnen', 'Darf im Bereich „Checkliste abzeichnen“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'statistiker', 'projektmanager', 'qm']::text[], array['master', 'chefin']::text[])
on conflict (recht) do nothing;

insert into public.role_permissions (rolle, permission) values
  ('administrator',        'schreiben.checkliste_abzeichnen'),
  ('geschaeftsfuehrung',   'schreiben.checkliste_abzeichnen'),
  ('statistiker',          'schreiben.checkliste_abzeichnen'),
  ('projektmanager',       'schreiben.checkliste_abzeichnen'),
  ('qualitaetsmanagement', 'schreiben.checkliste_abzeichnen')
on conflict do nothing;

insert into public.app_state_bereich_standard (bereich, drole) values
  ('checkliste_abzeichnen', 'master'), ('checkliste_abzeichnen', 'chefin'),
  ('checkliste_abzeichnen', 'statistiker'), ('checkliste_abzeichnen', 'projektmanager'),
  ('checkliste_abzeichnen', 'qm')
on conflict do nothing;

insert into public.app_state_schreibmatrix (grundschluessel, bereich)
values ('state:akten', 'checkliste_abzeichnen')
on conflict do nothing;
