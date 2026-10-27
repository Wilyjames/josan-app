-- =============================================================================
-- VORSCHLAG, NICHT ANGEWENDET — wartet auf die Freigabe des Inhabers.
-- Einzuspielen durch den Koordinator als
--   supabase/migrations/20261029170000_r34_checkliste_abzeichnen_vor_ort.sql
-- danach: Manifest prüfen (node scripts/db-manifest.mjs vergleich), npm run test:db,
-- Register-Kette, src/lib/roles.js Z. 1575 `checkliste_abzeichnen.standard`
-- zeilenneutral um "einsatzleiter", "material" ergänzen.
-- =============================================================================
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

-- -----------------------------------------------------------------------------
-- TEST-VORSCHLAG (PGlite, wie die vorhandenen *-pglite.test.js), Erwartungen:
--   · authorize('schreiben.checkliste_abzeichnen') ist true für einsatzleiter
--     und materialwirtschaft, weiter false für mitarbeiter, lohn, kraftstoff ;
--   · zweimal eingespielt : gleiche Zeilenzahl in role_permissions (rejouable) ;
--   · rechte_katalog.standard enthält 'einsatzleiter' und 'material' genau einmal ;
--   · Client : hatRecht("schreiben.checkliste_abzeichnen", "einsatzleiter") true
--     nach Laden der Matrix ; aktenRepository.punktGeprueft akzeptiert drole
--     einsatzleiter und material, lehnt mitarbeiter ab.
-- -----------------------------------------------------------------------------
