-- =============================================================================
-- 20261218540000_v2_dossier_wohnort (plan 1217, AUDIT §19 lot G6, 18.12.2026) — AUCUNE VILLE D'UN MITARBEITER DANS UN DOSSIER STOCKÉ.
-- Concept 19.1 A9 (« le strict nécessaire » ; F7 : « ne jamais conserver : … ville d'un Mitarbeiter ») ; règle du Chef « jamais de
-- ville pour un Mitarbeiter ». Clé v2audit:g6_wohnort_1218 (app_config.read_from), AUS par défaut.
--  · public.v2_dossier_verbotene_schluessel redéfinie (corps de 20261218490000 À L'IDENTIQUE, plus une ligne) : clé AN, une clé JSON
--    qui nomme le lieu de vie d'une personne (wohnort, wohnadresse, wohnsitz, heimatort, anschrift, privatadresse), à toute
--    profondeur du diagnostic, du mandat ou des options, est refusée comme la paie (22023 dans zwilling_entscheidung_speichern).
--    Le lieu d'une Baustelle (« ort », « baustelle », « adresse » d'un chantier) reste permis : seul le lieu de VIE est visé.
--  · Clé AUS : le même résultat qu'en 20261218490000 (la ligne ajoutée vaut false).
--  La fonction passe de « immutable » à « stable » (elle lit la clé) ; signature, droits et appelant inchangés.
-- Aucune porte de droits redéfinie, aucune donnée touchée. Inverse : supabase/rollback/20261218540000_v2_dossier_wohnort_inverse.sql
-- (le corps de 20261218490000).
-- =============================================================================

create or replace function public.v2_dossier_verbotene_schluessel(p jsonb)
returns boolean language sql stable set search_path = '' as $$
  with recursive t(v) as (
    select coalesce(p, '{}'::jsonb)
    union all
    select c.v from t, lateral (
      select e.value as v from jsonb_each(case when jsonb_typeof(t.v) = 'object' then t.v else '{}'::jsonb end) e
      union all
      select a.value from jsonb_array_elements(case when jsonb_typeof(t.v) = 'array' then t.v else '[]'::jsonb end) a
    ) c
  )
  select exists (select 1 from t, jsonb_object_keys(case when jsonb_typeof(t.v) = 'object' then t.v else '{}'::jsonb end) k
                  where k ~* '(lohn|gehalt|paie|stundensatz|lohnsatz|brutto|netto|verdienst|abwesenheitsgrund|abwesenheit_grund|abwesenheitsart|krank|urlaub|motiv)'
                     or (k ~* '(wohnort|wohnadresse|wohnsitz|heimatort|anschrift|privatadresse)'   -- G6
                         and coalesce((select value ->> 'v2audit:g6_wohnort_1218' from public.app_config where key = 'read_from'), '') = 'an'));
$$;
revoke all on function public.v2_dossier_verbotene_schluessel(jsonb) from public, anon, authenticated;
