-- =============================================================================
-- EXT-19 · 28.10.2026 — HOTFIX 3.5.2 · LA SCHRUMPF-WACHE DE state:dokumente.
-- =============================================================================
-- VORFALL PROD (Koordinator, PR #20, 11:44Z ; Inhaber : rien n'a été supprimé) :
-- `state:dokumente` 578 → 451 fiches, écrit en ENTIER (v5150, 3,39 Mo) depuis
-- une session 3.4 (administrator) ; le miroir (trg_95, kvs_dokumente) a
-- supprimé 127 lignes de `ausgangsdokumente`. La garde des parts (trg_16,
-- 20261030030300) ne protège pas : pour master/administrator, retirer est
-- permis.
--
-- LA RÈGLE (toutes les rôles, master/administrator compris) : une écriture de
-- `state:dokumente` (et de sa clé demo:) — PATCH entier, `set`, une porte
-- `app_state_*_schreiben`, le rejeu de la file hors ligne — NE RETIRE AUCUNE
-- FICHE. Seule la geste nommée `dokumente_entfernen(clé, ids, version)` retire,
-- et seulement les ids qu'elle nomme. Sinon : SQLSTATE PDS01, message clair,
-- l'instruction est annulée, le miroir n'est jamais appelé.
--
-- OÙ : trg_94_dokumente_schrumpf_wache, BEFORE UPDATE OR DELETE sur app_state,
-- limité aux deux clés (clause WHEN : les autres clés ne paient rien). Les
-- déclencheurs AVANT passent par ordre de nom : trg_15 (Mitarbeiter, peut
-- recoudre NEW) et trg_16 (parts) jugent d'abord ; la Schrumpf-Wache voit donc
-- la ligne qui sera RÉELLEMENT écrite. trg_95 (miroir) et trg_97 (EXT-17,
-- dokumente_kopf_stand) sont APRÈS : un refus ici annule l'instruction, ni
-- l'un ni l'autre ne s'exécute. trg_16 / trg_95 / trg_97 ne sont pas touchés.
--
-- CE QUI N'EST PAS JUGÉ :
--   · le service (claims vides ou role service_role) : maintenance, comme trg_16 ;
--   · dokument_setzen (une fiche, R3.3 P3) : la ligne écrite est l'ancienne
--     où UNE fiche est remplacée ou ajoutée en fin — même test d'octets que
--     trg_16 (20261030030300), sans déplier la liste. Si un déclencheur AVANT
--     a recousu la ligne, le test tombe et la différence par id juge ;
--   · une ancienne valeur qui n'est pas une liste (rien à protéger).
-- COÛT (banc ext19/dokumente-schrumpf-wache-pglite, 1 200 fiches ≈ 7 ko) :
-- dokument_setzen ≈ 0 ms (octets) ; PATCH entier ≈ 45–55 ms (les deux listes
-- dépliées en ids seuls, json_to_recordset).
--
-- Rejouable : create or replace / drop trigger if exists.
-- ROLLBACK : drop trigger if exists trg_94_dokumente_schrumpf_wache on public.app_state ;
--            drop function if exists public.app_state_dokumente_schrumpf_wache() ;
--            drop function if exists public.dokumente_entfernen(text, text[], bigint) ;
--            drop function if exists public.app_state_dokumente_weg(text, text).
-- =============================================================================

-- Les ids de l'ancienne liste qui manquent à la nouvelle (+ les fiches sans id
-- perdues, comptées). Ids seuls : chaque fiche n'est ni recopiée ni triée.
create or replace function public.app_state_dokumente_weg(p_alt text, p_neu text)
returns table (ids text[], ohne_id int)
language plpgsql
stable
set search_path to 'public', 'pg_temp'
as $function$
-- La forme se lit au PREMIER caractère (left(…, 64)) : json_typeof(x::json)
-- déplierait chaque liste de plusieurs Mo une fois de plus (mesuré : +50 ms).
-- Un texte qui commence par « [ » sans être du JSON lève dans json_to_recordset.
declare
  v_neu_liste boolean := left(ltrim(left(coalesce(p_neu, ''), 64)), 1) = '[';
begin
  if left(ltrim(left(coalesce(p_alt, ''), 64)), 1) <> '[' then
    return query select '{}'::text[], 0;   -- pas une liste : rien à protéger
    return;
  end if;
  begin
    return query
      with a as materialized (select nullif(r.id, '') i from json_to_recordset(p_alt::json) r(id text)),
           n as materialized (select nullif(r.id, '') i from json_to_recordset(case when v_neu_liste then p_neu else '[]' end::json) r(id text))
      select coalesce(array(select a.i from a where a.i is not null except select n.i from n where n.i is not null), '{}'),
             greatest(0, (select count(*) from a where a.i is null) - (select count(*) from n where n.i is null))::int;
  exception when others then
    -- un élément qui n'est pas un objet : la lecture élément par élément
    return query
      with a as materialized (select nullif(case when json_typeof(e) = 'object' then e ->> 'id' end, '') i
                                from json_array_elements(p_alt::json) e),
           n as materialized (select nullif(case when json_typeof(e) = 'object' then e ->> 'id' end, '') i
                                from json_array_elements(case when v_neu_liste then p_neu else '[]' end::json) e)
      select coalesce(array(select a.i from a where a.i is not null except select n.i from n where n.i is not null), '{}'),
             greatest(0, (select count(*) from a where a.i is null) - (select count(*) from n where n.i is null))::int;
  end;
end $function$;
revoke all on function public.app_state_dokumente_weg(text, text) from public, anon, authenticated;

create or replace function public.app_state_dokumente_schrumpf_wache()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_claims  text := coalesce(current_setting('request.jwt.claims', true), '');
  v_neu     text;
  v_teil    text;
  v_hat_alt text;
  v_t_alt   text;
  v_t_neu   text;
  v_ids     text[];
  v_ohne    int;
  v_erlaubt text[];
  v_rest    text[];
begin
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if tg_op = 'UPDATE' then
    if old.value is not distinct from new.value then return new; end if;
    v_neu := new.value;
    -- dokument_setzen : l'ancienne ligne, UNE fiche remplacée ou ajoutée en fin
    -- (même test d'octets que trg_16, 20261030030300 ; rien n'est déplié).
    v_teil := nullif(current_setting('josan.dokument_teil', true), '');
    v_hat_alt := nullif(current_setting('josan.dokument_teil_hat_alt', true), '');
    v_t_alt := current_setting('josan.dokument_teil_alt', true);
    v_t_neu := current_setting('josan.dokument_teil_daten', true);
    if v_teil is not null and v_hat_alt in ('t', 'f') and old.value is not null
       and octet_length(new.value) = octet_length(old.value) + octet_length(v_t_neu)
           - (case when v_hat_alt = 't' then octet_length(v_t_alt)
                   when octet_length(old.value) < 16 and btrim(old.value) = '[]' then 0 else -1 end) then
      return new;
    end if;
  else
    v_neu := null;   -- DELETE : la ligne entière part
  end if;

  begin
    select w.ids, w.ohne_id into v_ids, v_ohne from public.app_state_dokumente_weg(old.value, v_neu) w;
  exception when others then
    -- une ancienne valeur illisible n'a pas de fiches à protéger ; une nouvelle
    -- illisible ne passerait pas le miroir : on refuse sans rien écrire.
    begin
      perform old.value::json;
    exception when others then
      return case when tg_op = 'DELETE' then old else new end;
    end;
    raise exception 'Dokumente-Schutz: % ist nicht lesbar — es wird nichts geschrieben, bitte neu laden', old.key
      using errcode = 'PDS01';
  end;
  if coalesce(array_length(v_ids, 1), 0) = 0 and coalesce(v_ohne, 0) = 0 then
    return case when tg_op = 'DELETE' then old else new end;
  end if;

  -- La geste nommée : dokumente_entfernen pose les ids qu'elle retire (local).
  begin
    v_erlaubt := array(select json_array_elements_text(nullif(current_setting('josan.dokumente_entfernen', true), '')::json));
  exception when others then
    v_erlaubt := '{}';
  end;
  if tg_op = 'UPDATE' and coalesce(v_ohne, 0) = 0 then
    v_rest := array(select unnest(v_ids) except select unnest(v_erlaubt));
    if coalesce(array_length(v_rest, 1), 0) = 0 then return new; end if;
  else
    v_rest := v_ids;
  end if;
  raise exception 'Dokumente-Schutz: dieses Speichern würde % Dokument(e) aus % entfernen (z. B. %) — abgelehnt, nichts wurde gelöscht. Bitte neu laden; Löschen nur über die Lösch-Geste.',
      coalesce(array_length(v_rest, 1), 0) + coalesce(v_ohne, 0), old.key,
      coalesce(array_to_string(v_rest[1:3], ', '), 'ohne id')
    using errcode = 'PDS01',
          detail = json_build_object('weg', coalesce(array_length(v_rest, 1), 0) + coalesce(v_ohne, 0), 'ids', to_json(v_rest[1:20]))::text,
          hint = 'neu laden';
end $function$;
revoke all on function public.app_state_dokumente_schrumpf_wache() from public, anon, authenticated;

drop trigger if exists trg_94_dokumente_schrumpf_wache on public.app_state;
create trigger trg_94_dokumente_schrumpf_wache
  before update or delete on public.app_state
  for each row
  when (old.key in ('state:dokumente', 'demo:state:dokumente'))
  execute function public.app_state_dokumente_schrumpf_wache();

-- LA GESTE DE SUPPRESSION. Mêmes droits que dokument_setzen (SECURITY INVOKER :
-- la RLS et trg_16 de l'appelant jugent ; rien n'est relâché), même
-- compare-and-swap sur la version lue. La liste est recousue en TEXTE : les
-- fiches restantes gardent leur texte à l'octet. Rend { ok, version, entfernt }
-- ou { ok: false, grund: 'kollision' }.
create or replace function public.dokumente_entfernen(p_key text, p_ids text[], p_version bigint)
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
  perform set_config('josan.dokumente_entfernen', to_json(v_weg)::text, true);
  update public.app_state a
     set value = v_neu, version = p_version + 1, updated_at = now()
   where a.key = p_key and a.version = p_version
  returning a.version into v_ver;
  perform set_config('josan.dokumente_entfernen', '', true);
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  return jsonb_build_object('ok', true, 'version', v_ver, 'entfernt', to_jsonb(v_weg));
end;
$$;
revoke all on function public.dokumente_entfernen(text, text[], bigint) from public, anon;
grant execute on function public.dokumente_entfernen(text, text[], bigint) to authenticated, service_role;
