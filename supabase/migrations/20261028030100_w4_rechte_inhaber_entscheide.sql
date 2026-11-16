-- =============================================================================
-- W4 « RECHTE-EINHEIT » (27.10.2026) — LES DÉCISIONS DU INHABER, COMME DONNÉES.
-- =============================================================================
-- La migration précédente (20261028030000) a semé les droits d'AUJOURD'HUI, 1:1.
-- Celle-ci pose ensuite, par de simples lignes de role_permissions (réglables
-- dans l'app, sans code), les cinq décisions transmises par la coordination :
--
--  ① « Verdienst € je Person » : nur Administrator, Geschäftsführung, Lohn.
--  ② « Mitarbeiter sieht keine eigenen €-Beträge » : la rôle `mitarbeiter`
--     perd `sonder.verdienst_eigen`. L'Administrator garde la ligne : un droit
--     n'est jamais VIDE (rechte_setzen le refuse) — une ligne absente ferait
--     retomber l'écran sur le standard du code, c'est-à-dire sur l'ancien droit.
--  ④ « La modification des droits dans l'app doit être EXCLUSIVEMENT réservée
--     à l'admin » (Inhaber, 27.10.2026) : `rechte.write` = Administrator seul.
--     Geschäftsführung et Teamleiter le perdent (l'ordre du 24.10 « paramétrable
--     pour le teamleiter » est remplacé) ; `rechte_setzen` refuse de toucher ce
--     droit. Les règles d'exploitation passent à `sonder.betriebsregeln` (1:1).
--  ③ « Fuhrpark pflegt Führerscheine » : `sonder.fuehrerschein_pflegen` porte
--     la rôle fuhrpark (déjà vrai au 27.10 par `schreiben.fuhrpark` ; posé ici
--     en droit nommé pour la fonction serveur de DB-2).
--
-- ROLLBACK : insert into public.role_permissions (rolle, permission) values
--   ('mitarbeiter', 'sonder.verdienst_eigen'), ('geschaeftsfuehrung', 'rechte.write'),
--   ('teamleiter', 'rechte.write') on conflict do nothing;
--   (① et ③ ne retirent rien d'existant au 27.10.)
-- =============================================================================

-- ① ---------------------------------------------------------------------------
delete from public.role_permissions
 where permission = 'sonder.verdienst_je_person'
   and rolle not in ('administrator', 'geschaeftsfuehrung', 'lohn');
insert into public.role_permissions (rolle, permission) values
  ('administrator', 'sonder.verdienst_je_person'),
  ('geschaeftsfuehrung', 'sonder.verdienst_je_person'),
  ('lohn', 'sonder.verdienst_je_person')
on conflict do nothing;

-- ② ---------------------------------------------------------------------------
insert into public.role_permissions (rolle, permission) values
  ('administrator', 'sonder.verdienst_eigen')
on conflict do nothing;
delete from public.role_permissions
 where permission = 'sonder.verdienst_eigen' and rolle = 'mitarbeiter';

-- ③ ---------------------------------------------------------------------------
insert into public.role_permissions (rolle, permission) values
  ('fuhrpark', 'sonder.fuehrerschein_pflegen')
on conflict do nothing;

-- ④ ---------------------------------------------------------------------------
insert into public.role_permissions (rolle, permission) values
  ('administrator', 'rechte.write')
on conflict do nothing;
delete from public.role_permissions
 where permission = 'rechte.write' and rolle <> 'administrator';

-- ⑤ ---------------------------------------------------------------------------
-- Coordination 27.10.2026 : `personal.gesundheit_lesen` (lot RLS-Lesen) aussi
-- au Teamleiter et à l'Einsatzleitung — pas au QM. La saat du lot voisin et
-- celle-ci s'additionnent (on conflict do nothing) : l'ordre ne compte pas.
insert into public.role_permissions (rolle, permission) values
  ('administrator', 'personal.gesundheit_lesen'),
  ('geschaeftsfuehrung', 'personal.gesundheit_lesen'),
  ('verwaltung', 'personal.gesundheit_lesen'),
  ('teamleiter', 'personal.gesundheit_lesen'),
  ('einsatzleiter', 'personal.gesundheit_lesen')
on conflict do nothing;
