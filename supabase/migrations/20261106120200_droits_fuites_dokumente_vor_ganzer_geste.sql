-- =============================================================================
-- DROITS-FUITES · 4 (06.11.2026) — LA RÉÉCRITURE DE state:dokumente PASSE PAR
-- LA GARDE DU PORTIER.
-- =============================================================================
-- CONSTAT (audit SQL prod, lecture seule, 06.11.) : dokumente_vor_ganzer_geste
-- (20261103171100:651, SECURITY DEFINER, exécutable par authenticated)
-- déclenche dokumente_blob_nachziehen_intern — la réécriture du texte de
-- state:dokumente depuis ses lignes — sans le contrôle de rôle du portier
-- dokumente_blob_nachziehen (même fichier, l. 626).
--
-- LE GESTE : la MÊME garde que le portier, en tête : une session client (claims
-- posés, hors service_role) qui n'écrit pas la clé (app_state_schreibbar) ou
-- qui est une session Mitarbeiter (app_state_ma_sitzung) : 42501. Le droit
-- n'est pas retiré : dokumente_entfernen (INVOKER) et dokument_version_archivieren
-- (DEFINER, déjà gardé) l'appellent comme avant ; leurs appelants légitimes
-- écrivent la clé. Le reste du corps : mot pour mot 20261103171100.
--
-- Banc : src/__tests__/droits-fuites/ajouts-3-6-pglite.test.js (rouge sans ce fichier).
-- ROLLBACK : rejouer dokumente_vor_ganzer_geste de 20261103171100_lotb_dokumente_blob_nachzug.sql.
-- =============================================================================

do $do$
begin
  if to_regprocedure('public.dokumente_blob_nachziehen_intern(text)') is null then
    raise notice 'DROITS-FUITES 4 : dokumente_blob_nachziehen_intern fehlt in dieser Welt, unveraendert';
    return;
  end if;
  execute $fn$
create or replace function public.dokumente_vor_ganzer_geste(p_key text, p_version bigint)
returns bigint
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_vor    bigint;
  r        jsonb;
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
begin
  if p_key is distinct from 'state:dokumente' then return p_version; end if;
  -- DROITS-FUITES 4 (06.11.2026) : la garde du portier dokumente_blob_nachziehen.
  if v_claims <> '' and coalesce(v_claims::jsonb ->> 'role', '') <> 'service_role'
     and (not coalesce(public.app_state_schreibbar(p_key), false) or public.app_state_ma_sitzung()) then
    raise exception 'Keine Berechtigung — dokumente_vor_ganzer_geste' using errcode = '42501';
  end if;
  perform 1 from public.dokumente_blob_stand s where s.key = p_key and s.veraltet;
  if not found then return p_version; end if;
  select a.version into v_vor from public.app_state a where a.key = p_key;
  r := public.dokumente_blob_nachziehen_intern(p_key);   -- innerhalb einer bewachten Geste : ohne eigene Prüfung
  if coalesce((r ->> 'nachgezogen')::boolean, false) and p_version is not distinct from v_vor then
    return (r ->> 'version')::bigint;
  end if;
  return p_version;
end;
$$
$fn$;
  revoke all on function public.dokumente_vor_ganzer_geste(text, bigint) from public, anon;
  grant execute on function public.dokumente_vor_ganzer_geste(text, bigint) to authenticated, service_role;
end
$do$;
