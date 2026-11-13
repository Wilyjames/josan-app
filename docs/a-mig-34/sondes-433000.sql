-- Sondes 20261113433000 (L-D7 v2, Brutto de state:lohnfreigabe derrière un droit neuf) — A.mig, 13.11.2026.
-- Lecture seule, une fois, par M4 à la pose. La migration s'ARRÊTE (P0001) si une ligne state:lohnfreigabe est déjà là :
-- si GARDES_433000.lignes_absentes est faux, NE PAS POSER ; montrer AVANT_433000_LIGNES à A.mig pour une fusion.
select 'GARDES_433000' as sonde,
  not exists (select 1 from public.app_state_lesematrix where grundschluessel = 'state:lohnfreigabe')
    and not exists (select 1 from public.app_state_eigen_spec where grundschluessel = 'state:lohnfreigabe') as lignes_absentes,
  not exists (select 1 from public.rechte_katalog where recht = 'lohn.freigabe_brutto_lesen') as droit_neuf_absent,
  exists (select 1 from public.rechte_katalog where recht = 'lohn.select') as lohn_select_au_catalogue,
  not exists (select 1 from supabase_migrations.schema_migrations where version in ('20261113433000', '20261107155100')) as jamais_posee;
select 'AVANT_433000_LIGNES' as sonde,
  (select string_agg(permission || '/' || scharf::text, ',') from public.app_state_lesematrix where grundschluessel = 'state:lohnfreigabe') as lesematrix,
  (select string_agg(spec::text, ',') from public.app_state_eigen_spec where grundschluessel = 'state:lohnfreigabe') as eigen_spec,
  (select string_agg(rolle::text, ',' order by rolle::text) from public.role_permissions where permission = 'lohn.select') as rollen_lohn_select;
select 'APRES_433000' as sonde,
  exists (select 1 from public.rechte_katalog where recht = 'lohn.freigabe_brutto_lesen') as droit_au_catalogue,
  (select coalesce(array_agg(rolle::text order by rolle::text), '{}') from public.role_permissions where permission = 'lohn.freigabe_brutto_lesen')
    = (select coalesce(array_agg(rolle::text order by rolle::text), '{}') from public.role_permissions where permission = 'lohn.select') as memes_roles_que_lohn_select,
  exists (select 1 from public.app_state_lesematrix where grundschluessel = 'state:lohnfreigabe' and permission = 'lohn.freigabe_brutto_lesen' and scharf) as lesematrix_posee,
  exists (select 1 from public.app_state_eigen_spec where grundschluessel = 'state:lohnfreigabe'
            and spec -> 'ohne' -> 0 ->> 'recht' = 'lohn.freigabe_brutto_lesen' and spec ->> 'lesen_mit' = 'lohn.select') as eigen_spec_posee,
  exists (select 1 from supabase_migrations.schema_migrations where version = '20261113433000') as v433000_posee;
