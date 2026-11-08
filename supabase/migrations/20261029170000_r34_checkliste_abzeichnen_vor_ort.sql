-- Freigabe des Inhabers: 27.10.2026, in der Koordinator-Sitzung (« Oui, les deux »).
-- r34 · 27.10.2026 — CHECKLISTE ABZEICHNEN : EINSATZLEITUNG ET LAGERIST.
-- Wortlaut, Note 29 (docs/ANFORDERUNGEN-WORTLAUT.md Z. 5221) : « chaque point
-- de la Baustellen-Checkliste se coche PAR LA PERSONNE QUI A CONTRÔLÉ … Pour la
-- checkliste, les emplacements sont Einsatzleitung, Sicherungsaufsicht et
-- Lagerist ». 20261028030900 n'a donné le domaine qu'aux porteurs de
-- `projekte` + QM. Ajout : einsatzleiter (Einsatzleitung) et
-- materialwirtschaft (Lagerist). La Sicherungsaufsicht est une FONCTION de
-- Mitarbeiter, pas un profil : hors role_permissions.
-- Aucun couplage de menu. Rejouable.
-- ROLLBACK :
--   delete from public.role_permissions where permission = 'schreiben.checkliste_abzeichnen'
--     and rolle in ('einsatzleiter', 'materialwirtschaft');
--   delete from public.app_state_bereich_standard where bereich = 'checkliste_abzeichnen'
--     and drole in ('einsatzleiter', 'material');
--   update public.rechte_katalog set standard = array_remove(array_remove(standard, 'einsatzleiter'), 'material')
--     where recht = 'schreiben.checkliste_abzeichnen';
-- =============================================================================

insert into public.role_permissions (rolle, permission) values
  ('einsatzleiter',      'schreiben.checkliste_abzeichnen'),
  ('materialwirtschaft', 'schreiben.checkliste_abzeichnen')
on conflict do nothing;

insert into public.app_state_bereich_standard (bereich, drole) values
  ('checkliste_abzeichnen', 'einsatzleiter'), ('checkliste_abzeichnen', 'material')
on conflict do nothing;

update public.rechte_katalog
   set standard = standard || array['einsatzleiter', 'material']::text[]
 where recht = 'schreiben.checkliste_abzeichnen'
   and not (standard @> array['einsatzleiter', 'material']::text[]);
