-- =============================================================================
-- Vormals Nummer 20261030360200 (Datei ext28_dokument_lesen auf ext/storage-vorbereitung @ a3d36f7dc); umnummeriert fuer S1, da diese Nummer vor schon eingespielten Prod-Migrationen laege. Inhalt unveraendert.
-- 20261030360200 · EXT-28 D2 (VORBEREITET — nach 3.5.5, Inhaber-OK) —
-- UN DOCUMENT, PAS LE CATALOGUE.
-- =============================================================================
-- POURQUOI. `state:dokumente` est la seule domaine que la porte de lecture W4
-- refuse (kvLeseQuellen.js : « Wert zu groß ») : la recomposer coûte autant que
-- la lire. Les têtes vivent déjà côté serveur (dokumente_kopf_stand, EXT-17 ;
-- la liste blanche des têtes : EXT-27, H5 (a)). Ce qui manque pour ouvrir UNE
-- fiche sans tirer le catalogue entier, c'est une lecture par id.
--
-- CE QUI EST POSÉ (aucun droit ne change, rien n'est écrit) :
--   dokument_lesen(p_id text, p_demo boolean default false) → jsonb
--     { da, dokument, version, quelle }
--   · la clé : state:dokumente (ou demo:state:dokumente) ;
--   · le DROIT est celui du KV, mot pour mot :
--       app_state_lesbar(clé) → la fiche, la PREMIÈRE de cet id (comme le
--         miroir kvs_dokumente) ; depuis le miroir ausgangsdokumente.daten
--         quand kv_spiegel_an('dokumente') et que la fiche y est, sinon depuis
--         la valeur KV ;
--       sinon app_state_eigen_lesen(clé) (la part du compte, MA compris) →
--         la fiche de cette part ;
--       sinon rien (`da: false`, `quelle: verweigert`) ;
--   · `version` = app_state.version de la clé (celle que lit le client).
--   STABLE, SECURITY DEFINER, authenticated + service_role ; anon : rien.
--
-- LE CLIENT N'Y PASSE PAS tant que `read_from["kvs:dokumente"]` vaut `kv`
-- (défaut). Aucun interrupteur n'est posé ici.
--
-- REJOUABLE : create or replace ; grants idempotents.
-- ROLLBACK : drop function if exists public.dokument_lesen(text, boolean);
-- =============================================================================

create or replace function public.dokument_lesen(p_id text, p_demo boolean default false)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_key     text := case when coalesce(p_demo, false) then 'demo:state:dokumente' else 'state:dokumente' end;
  v_version bigint;
  v_doc     jsonb;
  v_quelle  text;
  v_teil    jsonb;
  v_liste   jsonb;
begin
  if p_id is null or btrim(p_id) = '' then
    return jsonb_build_object('da', false, 'quelle', 'ohne_id');
  end if;

  if public.app_state_lesbar(v_key) then
    select a.version into v_version from public.app_state a where a.key = v_key;
    if not found then return jsonb_build_object('da', false, 'quelle', 'kv'); end if;
    if not coalesce(p_demo, false) and public.kv_spiegel_an('dokumente') then
      select d.daten into v_doc from public.ausgangsdokumente d where d.id = p_id and d.daten is not null;
      if v_doc is not null then v_quelle := 'spiegel'; end if;
    end if;
    if v_doc is null then
      v_quelle := 'kv';
      begin
        select a.value::jsonb into v_liste from public.app_state a where a.key = v_key;
      exception when others then v_liste := null;
      end;
    end if;
  else
    v_teil := public.app_state_eigen_lesen(v_key);
    if v_teil is null then return jsonb_build_object('da', false, 'quelle', 'verweigert'); end if;
    v_quelle := 'eigen';
    v_version := (v_teil ->> 'version')::bigint;
    begin v_liste := (v_teil ->> 'value')::jsonb; exception when others then v_liste := null; end;
  end if;

  if v_doc is null and jsonb_typeof(v_liste) = 'array' then
    select e.x into v_doc
      from jsonb_array_elements(v_liste) with ordinality e(x, n)
     where jsonb_typeof(e.x) = 'object' and e.x ->> 'id' = p_id
     order by e.n
     limit 1;
  end if;

  return jsonb_build_object('da', v_doc is not null, 'dokument', v_doc, 'version', v_version, 'quelle', v_quelle);
end;
$function$;
comment on function public.dokument_lesen(text, boolean) is
  'EXT-28 D2 : une fiche de state:dokumente par id, sous le droit du KV (app_state_lesbar, sinon la part app_state_eigen_lesen) ; miroir ausgangsdokumente si allumé. Lecture seule.';

revoke all on function public.dokument_lesen(text, boolean) from public, anon;
grant execute on function public.dokument_lesen(text, boolean) to authenticated, service_role;
