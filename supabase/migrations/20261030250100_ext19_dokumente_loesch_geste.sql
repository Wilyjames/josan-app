-- =============================================================================
-- EXT-19 · 28.10.2026 — HOTFIX 3.5.2 · LA GESTE DE SUPPRESSION DE state:dokumente.
-- =============================================================================
-- La Notbremse (trg_19, 20261030250000) refuse toute écriture d'un client qui
-- retire une fiche de state:dokumente. Retirer reste un DROIT (Teilrecht
-- `dateien` sur un document ouvert, config.write — ext03/dokumente-je-tuer) :
-- il passe désormais par CETTE porte, et par elle seule.
--
-- dokumente_entfernen(p_key, p_ids, p_version, p_grund) :
--   · SECURITY INVOKER : la RLS de app_state et trg_16 (parts) jugent
--     l'appelant comme aujourd'hui — rien n'est relâché ;
--   · ne retire QUE les ids nommés : la liste est recousue ici, en TEXTE (les
--     fiches restantes gardent leur texte à l'octet), au compare-and-swap de la
--     version lue ;
--   · pose, autour de SON update seulement (local, effacés après) :
--       `josan.dokumente_schrumpfen_erlaubt = 'ja'`  → la Notbremse (trg_19) laisse passer ;
--       `josan.dokumente_entfernen = ["id", …]`      → les ids retirés ;
--       `josan.papierkorb_grund = p_grund`            → le motif (si donné ; sinon celui de l'appelant) ;
--   · PAPIERKORB (EXT-21, #30, 12:23Z) : `trg_93_dokumente_papierkorb` (AFTER,
--     SECURITY DEFINER, avant trg_95) lit `josan.dokumente_entfernen` et
--     `josan.papierkorb_grund` et dépose ces fiches (texte à l'octet, ligne du
--     miroir) dans la même transaction. Cette RPC n'appelle PAS
--     `papierkorb_ablegen` (service_role seul : l'appel lèverait 42501).
--   Rend { ok, version, entfernt } ou { ok: false, grund: 'kollision' }.
-- Rejouable : create or replace. ROLLBACK :
--   drop function if exists public.dokumente_entfernen(text, text[], bigint, text);
-- =============================================================================

create or replace function public.dokumente_entfernen(p_key text, p_ids text[], p_version bigint, p_grund text default null)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_ids  text[];
  v_alt  text;
  v_neu  text;
  v_weg  text[];
  v_ver  bigint;
begin
  if p_key is null or p_key not in ('state:dokumente', 'demo:state:dokumente') then
    raise exception 'dokumente_entfernen : clé non admise (%)', p_key using errcode = '22023';
  end if;
  v_ids := array(select distinct x from unnest(coalesce(p_ids, '{}')) x where coalesce(x, '') <> '');
  if coalesce(array_length(v_ids, 1), 0) = 0 then
    raise exception 'dokumente_entfernen : aucun id nommé' using errcode = '22023';
  end if;
  if p_version is null then
    raise exception 'dokumente_entfernen : version attendue manquante' using errcode = '22023';
  end if;
  select a.value into v_alt from public.app_state a where a.key = p_key and a.version = p_version;
  if not found then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  v_alt := coalesce(v_alt, '[]');
  if json_typeof(v_alt::json) <> 'array' then
    raise exception 'dokumente_entfernen : la clé ne porte pas une liste' using errcode = '22023';
  end if;
  select '[' || coalesce(string_agg(e::text, ',' order by o) filter (where not coalesce(json_typeof(e) = 'object' and (e ->> 'id') = any (v_ids), false)), '') || ']',
         coalesce(array_agg(distinct e ->> 'id') filter (where coalesce(json_typeof(e) = 'object' and (e ->> 'id') = any (v_ids), false)), '{}')
    into v_neu, v_weg
    from json_array_elements(v_alt::json) with ordinality t(e, o);
  if coalesce(array_length(v_weg, 1), 0) = 0 then
    return jsonb_build_object('ok', true, 'version', p_version, 'entfernt', '[]'::jsonb);
  end if;
  perform set_config('josan.dokumente_schrumpfen_erlaubt', 'ja', true);
  perform set_config('josan.dokumente_entfernen', to_json(v_weg)::text, true);
  if p_grund is not null then perform set_config('josan.papierkorb_grund', p_grund, true); end if;   -- sinon : celui que l'appelant a posé
  update public.app_state a
     set value = v_neu, version = p_version + 1, updated_at = now()
   where a.key = p_key and a.version = p_version
  returning a.version into v_ver;
  perform set_config('josan.dokumente_schrumpfen_erlaubt', '', true);
  perform set_config('josan.dokumente_entfernen', '', true);
  if p_grund is not null then perform set_config('josan.papierkorb_grund', '', true); end if;
  if v_ver is null then
    raise exception 'dokumente_entfernen : la ligne a bougé pendant la suppression' using errcode = '40001';
  end if;
  return jsonb_build_object('ok', true, 'version', v_ver, 'entfernt', to_jsonb(v_weg));
end;
$$;
revoke all on function public.dokumente_entfernen(text, text[], bigint, text) from public, anon;
grant execute on function public.dokumente_entfernen(text, text[], bigint, text) to authenticated, service_role;
