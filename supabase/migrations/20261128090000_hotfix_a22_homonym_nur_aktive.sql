-- =============================================================================
-- 20261128090000 · HOTFIX (propriétaire, 28.11.2026 : « les gens ne voient plus leurs Schichten, même la
--   Bestätigung a un problème ») — LE JUGE DES HOMONYMES NE COMPTE PLUS LES FICHES INACTIVES.
-- =============================================================================
-- CONSTAT (prod, lecture seule, 28.11 ~09:20Z) : app_state_a22_name_ok (433730) déclare un nom « porté par deux
--   fiches » dès que deux lignes public.mitarbeiter NON SUPPRIMÉES portent ce nom normalisé — actives ou non.
--   Six Mitarbeiter ont, à côté de leur fiche active, une ou plusieurs anciennes fiches INACTIVES (aktiv = false,
--   octobre) au même nom, sans aucun compte (0 profil). Sous read_from["ma:homonym_kein_namensrueckfall"] = "an"
--   (prod depuis 23.11), app_state_ma_wkarte_sicht met alors p_name à null et rend la part de state:wa VIDE :
--   le client lit « jamais envoyé » pour toutes ses semaines → ses Schichten disparaissent (zellUrteil
--   « unsichtbar ») et la Bestätigung reste fermée (zelleBestaetigbar). Même cause pour la part NK (kvd_nk_sicht).
-- LE GESTE : la même fonction, une seule condition de plus — « and m.aktiv ». Deux fiches ACTIVES au même nom
--   restent un homonyme (fail-closed inchangé) ; une ancienne fiche inactive, sans compte, ne prive plus
--   l'homme actif de SES marques d'envoi. Aucune donnée touchée ; aucun déclencheur ; droits inchangés.
-- CHAMP : app_state_a22_name_ok n'est appelée que par app_state_ma_wkarte_sicht et app_state_ma_kvd_nk_sicht.
--   Aucune table ni fonction de paie lue ou écrite.
-- ROLLBACK : rejouer le corps de 20261113433730 lignes 37-50 (sans « and m.aktiv »).
-- BANC : src/__tests__/t42-sql/a22-homonym-nur-aktive-pglite.test.js.
-- =============================================================================

create or replace function public.app_state_a22_name_ok(p_name text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'ma:homonym_kein_namensrueckfall' from public.app_config c
                    where c.key = 'read_from'), '') <> 'an'
      or (select count(*) from public.mitarbeiter m
           where m.deleted_at is null
             and m.aktiv
             and public.app_state_ma_namensschluessel(m.name) = public.app_state_ma_namensschluessel(p_name)) <= 1;
$$;
revoke all on function public.app_state_a22_name_ok(text) from public, anon, authenticated;
