-- =============================================================================
-- 20261226011400 · COMPLIANCE-RADAR : EINE AUDIT-PROBE IST GEMACHT, DIE KARTE DER LAGE ERFÄHRT ES SOFORT (Z4, 26.12.2026).
--   Bisher : public.audit_probe_ablage klingelte nicht ; die Karte zeigte das Ergebnis erst nach dem Neuladen.
--   Drei Auslöser wie bei 20261224024000, mit derselben Funktion und demselben Schlüssel (echtzeit:tabellen_1226), Thema « tabellen » (nur das Büro).
--   Die Nachricht trägt nur den Namen der Tabelle : keine Baustelle, kein Ergebnis. Gelesen wird danach durch audit_probe_lage(), mit dem Recht der Person.
--   Dieselbe Person prüft noch einmal, dasselbe Ergebnis : es klingelt nicht (nur gemessen_am ändert sich).
--   Kein Recht, keine Zeile, keine Funktion ändert sich. Noch einmal ausführbar. Fehlt die Klingel oder die Tabelle : nichts geschieht.
--   Inverse : supabase/rollback/20261226011400_radar_klingel_1226_inverse.sql.   Bank : src/data/__tests__/radar-klingel-1226-pglite.test.js
-- =============================================================================
do $$
begin
  if to_regclass('public.audit_probe_ablage') is null or to_regprocedure('public.tabellen_klingel_melden()') is null then return; end if;
  drop trigger if exists trg_98_klingel_ein on public.audit_probe_ablage;
  drop trigger if exists trg_98_klingel_neu on public.audit_probe_ablage;
  drop trigger if exists trg_98_klingel_weg on public.audit_probe_ablage;
  create trigger trg_98_klingel_ein after insert on public.audit_probe_ablage referencing new table as neu for each statement execute function public.tabellen_klingel_melden('tabellen', 'audit_probe_ablage');
  create trigger trg_98_klingel_neu after update on public.audit_probe_ablage referencing old table as alt new table as neu for each statement execute function public.tabellen_klingel_melden('tabellen', 'audit_probe_ablage');
  create trigger trg_98_klingel_weg after delete on public.audit_probe_ablage referencing old table as alt for each statement execute function public.tabellen_klingel_melden('tabellen', 'audit_probe_ablage');
end $$;
