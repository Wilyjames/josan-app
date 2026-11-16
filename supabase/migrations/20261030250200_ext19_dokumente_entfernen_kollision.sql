-- =============================================================================
-- EXT-19 · 28.10.2026 — HOTFIX 3.5.1 · LA GESTE DE SUPPRESSION SUIT LA CONVENTION
-- DE LA MAISON POUR LA COLLISION.
-- =============================================================================
-- Koordinator → EXT-19 (#28, 13:42Z) : la suite complète 3.5.1 rougit sur
-- wortlaut-532 ⑪ — « plus une seule fonction de la maison ne lève » le code de
-- serialization_failure (PostgREST 14 rejoue alors la transaction sans fin, CPU
-- 21.10) ; `dokumente_entfernen` (20261030250100, en Prod) le levait quand la
-- ligne bougeait entre sa lecture et son update.
-- CE QUI CHANGE : ce cas rend { ok: false, grund: 'kollision' }, comme la lecture
-- périmée en tête de la fonction et comme dokument_setzen. Rien n'est écrit : pas
-- d'update, donc ni miroir (trg_95) ni Papierkorb (trg_93, APRÈS) ; les drapeaux
-- locaux sont déjà effacés. Le client (storage.js `sEntfernen`) relit et retente
-- une fois, puis lève une collision (k.kollision) — sSeriell rejoue sur l'état frais.
-- Le reste du corps : 20261030250100 mot pour mot. 250100 n'est pas modifiée.
-- Rejouable : create or replace. ROLLBACK : rejouer dokumente_entfernen de
-- 20261030250100_ext19_dokumente_loesch_geste.sql.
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
  -- la ligne a bougé entre la lecture et l'update : rien n'est écrit (ni liste, ni miroir, ni
  -- Papierkorb — trg_93 est APRÈS l'update), la même réponse que la lecture périmée plus haut.
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  return jsonb_build_object('ok', true, 'version', v_ver, 'entfernt', to_jsonb(v_weg));
end;
$$;
revoke all on function public.dokumente_entfernen(text, text[], bigint, text) from public, anon;
grant execute on function public.dokumente_entfernen(text, text[], bigint, text) to authenticated, service_role;
