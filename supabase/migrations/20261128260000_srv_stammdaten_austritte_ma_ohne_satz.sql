-- =============================================================================
-- AUDIT APP · lot SRV (28.11.2026) — app:stammdaten : LE REGISTRE DES SORTIS DES AUTRES SANS TAUX NI DONNÉES DE PAIE
--  POUR LA SESSION MITARBEITER.
-- =============================================================================
-- MESURÉ EN PROD (lecture seule, 28.11.2026 ~11:15Z, quatre comptes Mitarbeiter simulés) : la part MA de
--  app:stammdaten — app_state_eigen_lesen, app_state_eigen_viele_lesen et la porte kv_tabellen_lesen — porte
--  l'objet `austritte` ENTIER : pour chaque homme sorti, `satz` (le taux du jour du départ, lohnsaetze),
--  `steuerklasse`, `vertrag`, `personalnr`, `datevPersonalnr`, `vertragVerlauf`. 26 sorties, dont 4 avec un taux.
--  La spec (« *fremd ») ne couvre que `mitarbeiter[*]` ; LOT L (20261111111920) a retiré `noten`/`loehne` des
--  AUTRES, pas `austritte`.
-- CE QUE CE FICHIER POSE : create or replace de app_state_ma_stammdaten_fremd_ohne(jsonb, text). Corps = la
--  définition lue en PROD (pg_get_functiondef, 28.11.2026, identique à 20261111111920), plus UNE branche :
--  une sortie d'un AUTRE (clé hors de ses ids) ne garde que `name` et `datum` — ce que lisent austrittsDatum,
--  ausgeschiedenerStamm (nom/jour) et funktionsliste ; la sienne reste entière. Une entrée qui n'est pas un
--  objet passe telle quelle.
-- INTERRUPTEUR : le MÊME que LOT L, read_from["stammdaten_ma_fremd_ohne"] = "ein" (EIN en prod le 28.11) — la
--  pose agit donc à l'instant. AUS : rien ne change. Aucune clé neuve.
-- ÉCRITURE : inchangée. La garde MA (app_state_ma_stammdaten) recompose la valeur depuis la ligne ENTIÈRE
--  (p_alt) et n'y reporte que les champs de sa propre fiche : `austritte` n'est jamais réécrit par le MA.
-- Droits : identiques (stable, invoker, search_path public, pg_temp ; revoke public/anon/authenticated).
-- Rejouable : create or replace ; aucune donnée touchée.
-- Banc : src/__tests__/t42-sql/srv-stammdaten-austritte-ma-pglite.test.js
-- ROLLBACK : rejouer la fonction de 20261111111920 (même signature, mêmes droits), ou la clé à « aus ».
-- =============================================================================

create or replace function public.app_state_ma_stammdaten_fremd_ohne(p_wert jsonb, p_id text)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $fn$
declare
  v_ids text[];
  v_aus jsonb := p_wert;
  f     text;
begin
  if jsonb_typeof(p_wert) is distinct from 'object' or not (p_wert ?| array['noten', 'loehne', 'austritte']) then
    return p_wert;
  end if;
  if coalesce((select c.value ->> 'stammdaten_ma_fremd_ohne' from public.app_config c
                where c.key = 'read_from'), '') <> 'ein' then
    return p_wert;                                                 -- AUS
  end if;
  v_ids := array_remove(array[nullif(btrim(coalesce(p_id, '')), '')], null) || coalesce(public.app_state_eigene_ids(), '{}'::text[]);
  foreach f in array array['noten', 'loehne'] loop
    if jsonb_typeof(p_wert -> f) = 'object' then
      v_aus := jsonb_set(v_aus, array[f], coalesce((select jsonb_object_agg(x.k, x.v)
                 from jsonb_each(p_wert -> f) x(k, v) where btrim(x.k) = any (v_ids)), '{}'::jsonb));
    end if;
  end loop;
  -- SRV 28.11 : le registre des sortis — d'un AUTRE, seulement le nom et le jour.
  if jsonb_typeof(p_wert -> 'austritte') = 'object' then
    v_aus := jsonb_set(v_aus, array['austritte'], coalesce((select jsonb_object_agg(x.k,
                 case when btrim(x.k) = any (v_ids) or jsonb_typeof(x.v) <> 'object' then x.v
                      else jsonb_strip_nulls(jsonb_build_object('name', x.v -> 'name', 'datum', x.v -> 'datum')) end)
               from jsonb_each(p_wert -> 'austritte') x(k, v)), '{}'::jsonb));
  end if;
  return v_aus;
end $fn$;
revoke all on function public.app_state_ma_stammdaten_fremd_ohne(jsonb, text) from public, anon, authenticated;
