-- =============================================================================
-- R3.5.1 · 28.10.2026 — state:dossiers ENTRE DANS LA MATRICE D'ÉCRITURE.
-- =============================================================================
-- Koordinator (PR #20, 12:44Z), tour Prod 3.5 : la session qm écrivait
-- state:dossiers à l'ouverture. Côté client, corrigé (domaine `dossier`, garde
-- torWache, constat `still`). CÔTÉ SERVEUR, MESURÉ (banc
-- src/__tests__/r351/dossiers-schreibrecht-pglite.test.js, rouge sans cette
-- migration) : state:dossiers n'avait AUCUNE ligne de matrice — les quinze
-- profils Dispo, qm compris, l'écrivaient par l'API.
-- Le domaine `dossier` reprend roles.js (SCHREIB_BEREICHE.dossier) : les
-- quatorze profils qui tiennent leurs dossiers, SANS qm (Inhaber 27.10,
-- « QM schreibt nirgends » hors de ses domaines). Personne d'autre ne perd ni
-- ne gagne un droit. Le Mitarbeiter n'écrit pas state:dossiers.
-- Depuis W4 (20261028030000, rechte_einheit) les détenteurs d'un domaine sont
-- role_permissions['schreiben.<bereich>'] : le droit entre au catalogue (mot pour
-- mot rechteKatalog() de src/lib/rechteKatalog.js) et chez les quatorze rôles.
-- Rejouable (on conflict do nothing). ROLLBACK :
--   delete from public.app_state_schreibmatrix where grundschluessel = 'state:dossiers';
--   delete from public.role_permissions where permission = 'schreiben.dossier';
--   delete from public.app_state_bereich_standard where bereich = 'dossier';
--   delete from public.rechte_katalog where recht = 'schreiben.dossier';
-- =============================================================================

do $do$
begin
  if to_regclass('public.rechte_katalog') is not null then
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('schreiben.dossier', 'schreiben', 'Allgemein', 'Entscheidungs-Dossiers',
       'Darf im Bereich „Entscheidungs-Dossiers“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.',
       array['master', 'chefin', 'einsatzleiter', 'teamleiter', 'verwaltung', 'lohn', 'lnb', 'kraftstoff',
             'fuhrpark', 'statistiker', 'projektmanager', 'unterkunft', 'fahrgemeinschaft', 'material']::text[],
       array['master', 'chefin']::text[])
    on conflict (recht) do nothing;
  end if;
  if to_regclass('public.app_state_bereich_standard') is not null then
    insert into public.app_state_bereich_standard (bereich, drole) values
      ('dossier', 'master'), ('dossier', 'chefin'), ('dossier', 'einsatzleiter'), ('dossier', 'teamleiter'),
      ('dossier', 'verwaltung'), ('dossier', 'lohn'), ('dossier', 'lnb'), ('dossier', 'kraftstoff'),
      ('dossier', 'fuhrpark'), ('dossier', 'statistiker'), ('dossier', 'projektmanager'), ('dossier', 'unterkunft'),
      ('dossier', 'fahrgemeinschaft'), ('dossier', 'material')
    on conflict do nothing;
  end if;
end
$do$;

insert into public.role_permissions (rolle, permission) values
  ('administrator', 'schreiben.dossier'), ('geschaeftsfuehrung', 'schreiben.dossier'),
  ('einsatzleiter', 'schreiben.dossier'), ('teamleiter', 'schreiben.dossier'),
  ('verwaltung', 'schreiben.dossier'), ('lohn', 'schreiben.dossier'),
  ('ln_manager', 'schreiben.dossier'), ('kraftstoff', 'schreiben.dossier'),
  ('fuhrpark', 'schreiben.dossier'), ('statistiker', 'schreiben.dossier'),
  ('projektmanager', 'schreiben.dossier'), ('unterkunft', 'schreiben.dossier'),
  ('fahrgemeinschaft', 'schreiben.dossier'), ('materialwirtschaft', 'schreiben.dossier')
on conflict do nothing;

insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
  ('state:dossiers', 'dossier')
on conflict do nothing;
