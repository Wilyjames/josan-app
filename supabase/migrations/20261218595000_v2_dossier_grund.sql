-- =============================================================================
-- 20261218595000_v2_dossier_grund (compte 2, C2-PATCHS-SQL, 19.12.2026) — CORRECTIF F40 S1 : LE MOTIF D'ABSENCE SOUS « grund ».
-- Relecture : docs/plan-1217/audit/RELECTURE-C1-POSE-M.md S1 (banc PGlite S1 + JS B6, branche reprise/c2-relecture-c1-pose-m-1219).
-- Bug : public.v2_dossier_verbotene_schluessel (20261218490000:69-82, corps repris en 20261218540000) ne connaît pas la clé « grund » :
--   { quellen: { abwesenheit: { "anna-a": { grund: "Krankheit" } } } } est stocké, puis relu par tout le Büro.
-- Correctif : le corps de 20261218540000 À L'IDENTIQUE (paie, motif d'absence, ligne G6), plus deux lignes :
--   · une clé « abwesenheit » / « abwesenheiten » dont la VALEUR est un objet ou une liste (des absences par personne) est refusée ;
--     le nom de source « Abwesenheiten » : "gelesen" (valeur texte, ausgangAus de v2/anschluss) reste permis ;
--   · une clé qui finit par « grund » est refusée dans un CONTEXTE D'ABSENCE : sous une clé qui contient « abwes » (à toute
--     profondeur), ou à côté d'une clé qui contient « abwes » dans le même objet. Hors de ce contexte, « grund » reste permis :
--     c'est le champ d'explication ordinaire de la V2 (« R-B: nicht zulässig », « Variante gewählt », …).
--   Refuser « grund » ou « abwesenheit » partout (proposition du rapport) casserait tous les dossiers réels (source « Abwesenheiten »,
--   explications « grund » des variantes) : la règle retenue est donc liée au contexte. Même règle en JS (dossier/speicher.js).
-- Signature, volatilité (stable), droits et appelant inchangés. Aucune porte de droits redéfinie, aucune table créée, aucune donnée
-- touchée. Inverse : supabase/rollback/20261218595000_v2_dossier_grund_inverse.sql (le corps de 20261218540000).
-- =============================================================================

create or replace function public.v2_dossier_verbotene_schluessel(p jsonb)
returns boolean language sql stable set search_path = '' as $$
  with recursive t(v, abw) as (
    select coalesce(p, '{}'::jsonb), false
    union all
    select c.v, c.abw from t, lateral (
      select e.value as v, (t.abw or e.key ~* 'abwes') as abw
        from jsonb_each(case when jsonb_typeof(t.v) = 'object' then t.v else '{}'::jsonb end) e
      union all
      select a.value, t.abw from jsonb_array_elements(case when jsonb_typeof(t.v) = 'array' then t.v else '[]'::jsonb end) a
    ) c
  )
  select exists (select 1 from t, jsonb_object_keys(case when jsonb_typeof(t.v) = 'object' then t.v else '{}'::jsonb end) k
                  where k ~* '(lohn|gehalt|paie|stundensatz|lohnsatz|brutto|netto|verdienst|abwesenheitsgrund|abwesenheit_grund|abwesenheitsart|krank|urlaub|motiv)'
                     or (k ~* '(wohnort|wohnadresse|wohnsitz|heimatort|anschrift|privatadresse)'   -- G6
                         and coalesce((select value ->> 'v2audit:g6_wohnort_1218' from public.app_config where key = 'read_from'), '') = 'an')
                     or (lower(k) in ('abwesenheit', 'abwesenheiten') and jsonb_typeof(t.v -> k) in ('object', 'array'))   -- S1
                     or (k ~* 'grund$'                                                                                   -- S1
                         and (t.abw or exists (select 1 from jsonb_object_keys(t.v) k2 where k2 ~* 'abwes'))));
$$;
revoke all on function public.v2_dossier_verbotene_schluessel(jsonb) from public, anon, authenticated;
