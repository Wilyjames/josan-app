-- =============================================================================
-- AUDIT 04.11.2026 · LOT B · AUD-BACK-G6-036 — `using (true)` : ZWEI WEITERE
-- TABELLEN NUR FÜR DISPO-SITZUNGEN.
-- =============================================================================
-- BEFUND (g6, scripts/audit-rls.mjs) : 17 SELECT-Policies `using (true)`.
--  Stand je Tabelle (gelesen 04.11.2026, Staging + Prod nur lesend) :
--  · sechs (ansicht_rechte, anzeige_standard, plan_spalten_rechte,
--    profilbilder, statistik_wirtschaftsregeln, verlauf_domaene_recht) sind
--    seit 20261031160700 durch die restriktive Policy c15_e22_14_nur_dispo
--    zu — Schalter e22_14 auf Staging UND Prod scharf (app_state_c15_schalter).
--    Der Bericht zählt die permissive Policy weiter mit ; sie gibt nichts mehr.
--  · offen, weil ein Bildschirm sie liest (grep src/ + supabase/functions) :
--    role_permissions, rechte_katalog (src/lib/rechte.js, jede Sitzung),
--    fahrzeuge (Fahrgemeinschaft, Kraftstoff, Fuhrpark), app_config
--    (Fuhrpark, Verwaltung, Lohn, Planung), dokument_typen (Verwaltung),
--    fahrgemeinschaft_regeln / unterkunft_regeln (src/lib/umzug/zeileA.js,
--    u8Domaenen.js), tabellen_klassen (≈ 80 Migrationen, darunter Funktionen
--    SECURITY INVOKER der Dokument-Ablage, die auch der MA ausführt) ;
--    profiles.auth_admin_liest_profile (Rolle supabase_auth_admin : der
--    Token-Hook braucht sie).
--  · NEU zu (kein Leser ausserhalb der Dispo) :
--    divergenz_marken — einziger Leser src/modules/diagnose/components/
--      DiagnoseView.jsx:429 (Ansicht « diagnose », nur Dispo-Profile) ; alle
--      SQL-Schreiber/Leser sind SECURITY DEFINER (k2, t11) ;
--    ln_ablehnungsgruende — KEIN Leser in src/ noch supabase/functions ; nur
--      der Fremdschlüssel ln_ablehnungen.grund_id (die FK-Prüfung braucht
--      kein SELECT-Recht).
--
-- WAS : je Tabelle EINE restriktive Policy audit_b_nur_dispo FOR SELECT TO
--  authenticated USING (not public.c15_e22_14_zu()) — dieselbe Prüfung, derselbe
--  Schalter wie die sechs (zu nur für MA und Konten ohne Dispo-Profil, wenn
--  e22_14 scharf ist ; service_role, ohne Anmeldung, jede Dispo-Sitzung :
--  wie heute). Eine restriktive Policy kann nur nehmen, nie geben.
--
-- NICHT GEÄNDERT : keine bestehende Policy, kein Recht, der Schalter, die
--  übrigen elf Tabellen (Grund oben).
--
-- ROLLBACK :
--   drop policy if exists audit_b_nur_dispo on public.divergenz_marken;
--   drop policy if exists audit_b_nur_dispo on public.ln_ablehnungsgruende;
-- Bank : src/__tests__/audit-b/b-lesen-nur-dispo-pglite.test.js
-- =============================================================================
do $do$
declare t text;
begin
  if to_regprocedure('public.c15_e22_14_zu()') is null then
    -- eine Welt ohne 20261031160700 (Bank ohne C15) : dort sind auch die sechs offen
    raise notice 'AUD-BACK-G6-036 : c15_e22_14_zu() fehlt (20261031160700) — übersprungen';
    return;
  end if;
  foreach t in array array['divergenz_marken', 'ln_ablehnungsgruende'] loop
    if to_regclass('public.' || t) is null then
      raise notice 'AUD-BACK-G6-036 : Tabelle % fehlt in dieser Welt', t;
      continue;
    end if;
    execute format('drop policy if exists audit_b_nur_dispo on public.%I', t);
    execute format('create policy audit_b_nur_dispo on public.%I as restrictive for select to authenticated using (not public.c15_e22_14_zu())', t);
  end loop;
end
$do$;
