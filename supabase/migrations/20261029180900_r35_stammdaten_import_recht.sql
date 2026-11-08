-- =============================================================================
-- r35 (28.10.2026, Inhaber-Entscheid via Koordination, Option A) — DER
-- STAMMDATEN-IMPORT HAT EIN BENANNTES RECHT : schreiben.stammdaten_import.
-- =============================================================================
-- « Teamleiter garde l'import ; seul qm le perd. » GEMESSEN (PGlite, voller
-- Stand) : der Excel-/SharePoint-Import schreibt die Planwochen
-- (plan_woche_schreiben → plan.write) UND app:stammdaten (stammdatenSchreiben,
-- der ganze Blob). Der Teamleiter hat plan.write, aber weder schreiben.plan noch
-- schreiben.verwaltung : seit W4 (030000) war sein Import auf dem Server ein
-- HALBER Import (Wochen ja, Stammdaten verweigert).
--
-- Das Recht öffnet die Schlüssel app:stammdaten (Schreibmatrix, Bereich
-- « stammdaten_import ») und darin die Feldgruppen « stamm » und « mitarbeiter »
-- (wie plan / verwaltung). Die übrigen Feldgruppen bleiben bei ihren Rechten
-- (email → mitarbeiter.write, funktionen → funktionen.write, lohn → lohn.write,
-- dokumentregel, config) : ein Import, der sie ändert, wird dort benannt verweigert.
-- Standard : master, chefin, teamleiter (Katalog, roles.js SCHREIB_BEREICHE) ;
-- qm NICHT. Einstellbar in « ALLE RECHTE ». Bank : r35-q4-qm-nur-lesend-pglite.
--
-- Wiederholbar (on conflict / Bedingung). KEINE Daten außer Rechten.
-- ROLLBACK :
--   update public.app_state_feldgruppe set bereiche = array_remove(bereiche, 'stammdaten_import')
--    where grundschluessel = 'app:stammdaten';
--   delete from public.app_state_schreibmatrix where bereich = 'stammdaten_import';
--   delete from public.app_state_bereich_standard where bereich = 'stammdaten_import';
--   delete from public.role_permissions where permission = 'schreiben.stammdaten_import';
--   delete from public.rechte_katalog where recht = 'schreiben.stammdaten_import';
-- =============================================================================

-- Gardé par to_regclass : les bancs « ROUGE sans la migration … » rejouent la
-- chaîne sans certaines tables (précédent 20261029110200).
do $$
begin
  if to_regclass('public.rechte_katalog') is not null then
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('schreiben.stammdaten_import', 'schreiben', 'Personal & Kosten', 'Stammdaten-Import (Excel, SharePoint)',
       'Darf im Bereich „Stammdaten-Import (Excel, SharePoint)“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.',
       array['master', 'chefin', 'teamleiter']::text[], array['master', 'chefin']::text[])
    on conflict (recht) do nothing;
    insert into public.role_permissions (rolle, permission) values
      ('administrator', 'schreiben.stammdaten_import'),
      ('geschaeftsfuehrung', 'schreiben.stammdaten_import'),
      ('teamleiter', 'schreiben.stammdaten_import')
    on conflict do nothing;
  end if;
  if to_regclass('public.app_state_bereich_standard') is not null then
    insert into public.app_state_bereich_standard (bereich, drole) values
      ('stammdaten_import', 'master'), ('stammdaten_import', 'chefin'), ('stammdaten_import', 'teamleiter')
    on conflict do nothing;
  end if;
  if to_regclass('public.app_state_schreibmatrix') is not null then
    insert into public.app_state_schreibmatrix (grundschluessel, bereich) values ('app:stammdaten', 'stammdaten_import')
    on conflict do nothing;
  end if;
  if to_regclass('public.app_state_feldgruppe') is not null then
    update public.app_state_feldgruppe
       set bereiche = bereiche || array['stammdaten_import']::text[]
     where grundschluessel = 'app:stammdaten'
       and gruppe in ('stamm', 'mitarbeiter')
       and not ('stammdaten_import' = any (bereiche));
  end if;
end $$;
