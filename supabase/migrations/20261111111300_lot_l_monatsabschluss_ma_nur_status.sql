-- =============================================================================
-- LOT L (sécurité, 11.11.2026) · 4 — state:monatsabschluss : un Mitarbeiter lit
-- le STATUT du mois, plus la photo de paie de ses collègues.
--
-- La RLS d'app_state ferme cette clé à un Mitarbeiter (lesematrix,
-- lohn.betraege_lesen). Mais la porte app_state_eigen_lesen (SECURITY DEFINER,
-- EXECUTE authenticated) la sert « en part » à TOUT compte connecté : la spec
-- (20261107152500) ne retire que les montants en € ; il reste, pour chaque
-- collègue, schnappschuss.lohn.jeMitarbeiter[] = { maId, name, netMin (minutes
-- payées), azkEinbehaltenStunden, … }. Mesuré (banc l4) : une session
-- Mitarbeiter obtient les minutes payées de chacun par
--   rpc('app_state_eigen_lesen', { p_key: 'state:monatsabschluss' }).
--
-- Correction : une part « ma » de la spec (le mécanisme existant de
-- app_state_eigen_spec_fuer, déjà utilisé pour state:chatindex, …) : la session
-- Mitarbeiter garde le statut de chaque mois (ce que lisent ses écrans :
-- bestaetigung/repository.js → `(abschluss[monat] || {}).status`) et ne reçoit
-- plus `schnappschuss`. Rien ne change pour un compte de bureau : la part de
-- base (et ses règles en €) reste mot pour mot celle en place — on AJOUTE la
-- clé « ma » à la spec existante (`||`), on ne la réécrit pas.
--
-- INTERRUPTEUR (ordre de A, 11.11 : aucun droit retiré sans interrupteur AUS) :
-- read_from.monatsabschluss_ma_nur_status = 'ein' → la part « ma » sert ;
-- absent / autre valeur (AUS, défaut) → la session Mitarbeiter reçoit, comme
-- avant, la spec de base sans « dispo ». Mécanisme : une spec peut désormais
-- nommer l'interrupteur de sa part « ma » (clé « ma_schalter ») ;
-- app_state_eigen_spec_fuer (corps de 20261029180600 repris mot pour mot, mêmes
-- attributs) ne sert la part « ma » que si cet interrupteur est 'ein'. Une spec
-- SANS « ma_schalter » (toutes les autres) se résout exactement comme avant.
-- « ma_schalter » ne sort jamais de la fonction (retiré des branches de base).
--
-- Idempotente. Aucune donnée métier touchée (une ligne de réglage).
-- ROLLBACK : bascule AUS (update public.app_config set value = value - 'monatsabschluss_ma_nur_status' where key = 'read_from') ;
--            en dernier recours : update public.app_state_eigen_spec set spec = spec - 'ma' - 'ma_schalter'
--            where grundschluessel = 'state:monatsabschluss';
-- =============================================================================
create or replace function public.app_state_eigen_spec_fuer(p_spec jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
begin
  if p_spec is null then return null; end if;
  if public.app_state_ma_sitzung() then
    return case when p_spec ? 'ma'
                     and (not (p_spec ? 'ma_schalter')
                          or coalesce((select c.value ->> (p_spec ->> 'ma_schalter') from public.app_config c
                                        where c.key = 'read_from'), '') = 'ein')
                then p_spec -> 'ma'
                else p_spec - 'dispo' - 'ma' - 'ma_schalter' end;
  end if;
  return case when p_spec ? 'dispo' then p_spec -> 'dispo' else p_spec - 'dispo' - 'ma' - 'ma_schalter' end;
end;
$$;

update public.app_state_eigen_spec
   set spec = spec || jsonb_build_object('ma', jsonb_build_object(
         'schreiben', 'nein',
         'ohne', jsonb_build_array(jsonb_build_object(
           'recht', 'lohn.betraege_lesen',
           'pfade', jsonb_build_array(jsonb_build_array('*', 'schnappschuss'))))),
         'ma_schalter', 'monatsabschluss_ma_nur_status'),
       notiz = coalesce(notiz, '') || ' · LOT L 11.11.2026 : part « ma » = le statut seul (sans schnappschuss), derrière read_from.monatsabschluss_ma_nur_status.'
 where grundschluessel = 'state:monatsabschluss'
   and not (spec ? 'ma');
