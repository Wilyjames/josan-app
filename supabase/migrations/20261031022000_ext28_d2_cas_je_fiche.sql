-- =============================================================================
-- 20261031022000 · EXT-28 D2 (K3-D2, 29.10.2026, #20 6492572997 ①) —
-- CAS JE FICHE pour state:dokumente, DERRIÈRE read_from["dokumente:cas"] = "fiche".
-- =============================================================================
-- POURQUOI. dokument_setzen / dokumente_entfernen exigent la version de la CLÉ
-- entière (app_state.version). Deux personnes sur deux documents différents se
-- heurtent donc : la seconde reçoit « kollision », relit 3,7 Mo, rejoue — c'est
-- le hotspot n° 1 des collisions (Prod, 7 jours, #20 6491225884).
--
-- LA RÈGLE (Standard : AUCUN changement). Sans `read_from["dokumente:cas"] =
-- "fiche"`, les deux portes se comportent EXACTEMENT comme avant (corps de
-- 20261030030300 et 20261030250200 mot pour mot, sauf la branche ci-dessous).
-- Avec "fiche", quand la clé a bougé depuis p_version, l'écriture passe sur la
-- version COURANTE si et seulement si (ext28_dokument_cas_basis) :
--   · clé state:dokumente (demo: jamais — pas de miroir) ;
--   · le miroir est allumé et sain (aucune erreur depuis quittiert_am) : c'est
--     lui qui DATE chaque fiche (ausgangsdokumente.kv_version = la version de la
--     clé à son dernier changement, posée dans la même transaction, trg_95) ;
--   · chaque fiche visée EXISTE déjà (une fiche NÉE reste sous le CAS de la clé :
--     doublons de Kasten, chaînes de nachfuehren) et n'a pas changé depuis
--     p_version (kv_version <= p_version) ;
--   · AUCUNE fiche de sa chaîne (même racine wurzel || id) n'a changé ni n'est
--     née depuis p_version — une nouvelle version d'à côté, une archivage, une
--     signature de la version voisine renvoient « kollision » comme avant ;
--   · pour dokument_setzen : les champs de STRUCTURE ne bougent pas (id,
--     wurzel, vorgaenger, version, vorlage, vorlageVersion, akte, anr,
--     baustelle, sids, zeitraum, kunde), lus comme normDokument les lit
--     (ext28_dokument_struktur : absent = null, texte rogné, wurzel || id) —
--     Nummern et Ketten : qui change le Kasten, l'A-Nummer ou la chaîne garde
--     le CAS de la clé. La chaîne se cherche par l'index ausgangsdokumente_kette_idx.
--   Sinon : « kollision », comme avant. Une course entre la vérification et
--   l'écriture finit sur l'UPDATE … where version = courante (0 ligne →
--   « kollision ») : jamais de serialization_failure (wortlaut-532 ⑪).
--   La réponse porte `cas: 'fiche'` : le client relit alors la clé (storage.js),
--   puisque sa liste ne porte pas les fiches que l'autre a changées.
-- RESTE ACCEPTÉ : une fiche de la chaîne RETIRÉE depuis p_version ne se voit
-- pas au miroir (la ligne part) ; la signature d'une version dont la suivante
-- vient d'être retirée passe donc, comme elle passerait après relecture.
--
-- AUCUN DROIT NE CHANGE : SECURITY INVOKER comme avant (la RLS d'app_state et
-- les gardes trg_15/16/19 jugent l'écriture) ; la vérification lit le miroir en
-- SECURITY DEFINER sans rien rendre au client que la version. role_permissions,
-- rechte_katalog, policies : intouchés. Aucun interrupteur posé.
-- REJOUABLE : create or replace.
-- ROLLBACK : rejouer dokument_setzen de 20261030030300 et dokumente_entfernen de
--   20261030250200 ; drop function public.ext28_dokument_cas_basis(text, text[], jsonb, bigint),
--   public.ext28_dokument_struktur(jsonb) ; drop index public.ausgangsdokumente_kette_idx ;
--   drop function public.ext28_dokument_kette_wurzel(text, jsonb),
--   public.ext28_dokumente_cas_modus() ; (read_from["dokumente:cas"] retiré).
-- =============================================================================

create or replace function public.ext28_dokumente_cas_modus()
returns text
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
  select case when (select c.value ->> 'dokumente:cas' from public.app_config c where c.key = 'read_from') = 'fiche'
              then 'fiche' else 'schluessel' end
$function$;
revoke all on function public.ext28_dokumente_cas_modus() from public, anon, authenticated;

-- PRÜFER-4 R④ : la racine de chaîne d'une ligne du miroir (wurzel || id, comme objekt.js#versionsKette), indexée.
create or replace function public.ext28_dokument_kette_wurzel(p_id text, p_daten jsonb)
returns text
language sql
immutable
set search_path to 'public', 'pg_temp'
as $function$
  select coalesce(nullif(btrim(p_daten ->> 'wurzel'), ''), btrim(p_id))
$function$;
create index if not exists ausgangsdokumente_kette_idx
  on public.ausgangsdokumente (public.ext28_dokument_kette_wurzel(id, daten));

-- PRÜFER-4 R③ : la STRUCTURE d'une fiche telle que normDokument (objekt.js) la lit — une fiche ancienne du KV
-- (champs absents, wurzel vide, version absente) et la même normalisée par le client sont la même structure.
-- modellVersion n'en est pas (le client la complète ; elle ne touche ni Nummern ni Ketten).
create or replace function public.ext28_dokument_struktur(p jsonb)
returns jsonb
language sql
immutable
set search_path to 'public', 'pg_temp'
as $function$
  select jsonb_build_object(
    'id', btrim(coalesce(p ->> 'id', '')),
    'wurzel', coalesce(nullif(btrim(p ->> 'wurzel'), ''), btrim(coalesce(p ->> 'id', ''))),
    'vorgaenger', nullif(btrim(p ->> 'vorgaenger'), ''),
    'version', case when coalesce(p ->> 'version', '') ~ '^\s*[0-9]+(\.[0-9]+)?\s*$' and (p ->> 'version')::numeric > 0
                    then (p ->> 'version')::numeric else 1 end,
    'vorlage', btrim(coalesce(p ->> 'vorlage', '')),
    'vorlageVersion', btrim(coalesce(p ->> 'vorlageVersion', '')),
    'akte', nullif(btrim(p ->> 'akte'), ''),
    'anr', nullif(btrim(p ->> 'anr'), ''),
    'baustelle', nullif(btrim(p ->> 'baustelle'), ''),
    'kunde', nullif(btrim(p ->> 'kunde'), ''),
    'sids', case when jsonb_typeof(p -> 'sids') = 'array'
                 then (select coalesce(jsonb_agg(x order by n), '[]'::jsonb) from jsonb_array_elements(p -> 'sids') with ordinality t(x, n) where x <> 'null'::jsonb) end,
    'zeitraum', case when jsonb_typeof(p -> 'zeitraum') = 'object' then p -> 'zeitraum' end)
$function$;
revoke all on function public.ext28_dokument_struktur(jsonb) from public, anon;
grant execute on function public.ext28_dokument_struktur(jsonb) to authenticated, service_role;

-- La version courante sur laquelle ces fiches peuvent s'écrire, ou NULL (= « kollision », comme avant).
create or replace function public.ext28_dokument_cas_basis(p_key text, p_ids text[], p_dok jsonb, p_version bigint)
returns bigint
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_cur  bigint;
  v_id   text;
  r      record;
  v_w    text;
begin
  if p_key is distinct from 'state:dokumente' or p_version is null then return null; end if;
  if public.ext28_dokumente_cas_modus() <> 'fiche' then return null; end if;
  -- seul qui LIT la clé entière apprend sa version (la part MA garde le CAS de la clé)
  if not public.app_state_lesbar(p_key) then return null; end if;
  if public.ext28_dokumente_spiegel_grund(p_key) is not null then return null; end if;
  select a.version into v_cur from public.app_state a where a.key = p_key;
  if v_cur is null or p_version >= v_cur then return null; end if;
  if coalesce(array_length(p_ids, 1), 0) = 0 then return null; end if;
  foreach v_id in array p_ids loop
    select d.kv_version, d.wurzel, d.daten into r from public.ausgangsdokumente d where d.id = v_id;
    if not found or r.daten is null then return null; end if;
    if coalesce(r.kv_version, v_cur + 1) > p_version then return null; end if;
    v_w := public.ext28_dokument_kette_wurzel(v_id, r.daten);
    if exists (select 1 from public.ausgangsdokumente d
                where public.ext28_dokument_kette_wurzel(d.id, d.daten) = v_w
                  and coalesce(d.kv_version, v_cur + 1) > p_version) then
      return null;
    end if;
    if p_dok is not null and public.ext28_dokument_struktur(p_dok) is distinct from public.ext28_dokument_struktur(r.daten) then
      return null;
    end if;
  end loop;
  return v_cur;
end;
$function$;
revoke all on function public.ext28_dokument_cas_basis(text, text[], jsonb, bigint) from public, anon;
-- appelée par dokument_setzen / dokumente_entfernen (SECURITY INVOKER) : authenticated l'exécute ; elle ne rend qu'une version, à qui lit la clé
grant execute on function public.ext28_dokument_cas_basis(text, text[], jsonb, bigint) to authenticated, service_role;

create or replace function public.dokument_setzen(p_key text, p_dok text, p_version bigint)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
-- LE TEXTE, PAS jsonb. `jsonb` range les clés d'un objet à sa façon : une
-- fiche relue n'aurait plus le texte que le navigateur a écrit, et le client
-- compare des contenus par JSON.stringify (ablage.js, `inhalt`) — chaque
-- démarrage aurait vu « changé » et réécrit (mesuré au banc de démarrage).
-- La liste est donc recousue en TEXTE : les autres fiches gardent leur texte
-- à l'octet, la fiche posée est le texte reçu. jsonb ne sert qu'à vérifier.
declare
  v_dok   jsonb;
  v_id    text;
  v_alt   text;
  v_pos   bigint;
  v_neu   text;
  v_ver   bigint;
  v_alt_dok text;   -- EXT-03
  v_basis bigint := p_version;   -- EXT-28 D2 : la version sur laquelle on écrit
  v_fiche boolean := false;      -- EXT-28 D2 : écrite par le CAS de la fiche
begin
  if p_key is null or p_key not in ('state:dokumente', 'demo:state:dokumente') then
    raise exception 'dokument_setzen : clé non admise (%)', p_key using errcode = '22023';
  end if;
  begin
    v_dok := p_dok::jsonb;
  exception when others then
    raise exception 'dokument_setzen : document sans id (JSON illisible)' using errcode = '22023';
  end;
  v_id := v_dok ->> 'id';
  if v_dok is null or jsonb_typeof(v_dok) <> 'object' or coalesce(v_id, '') = '' then
    raise exception 'dokument_setzen : document sans id' using errcode = '22023';
  end if;
  if p_version is null then
    raise exception 'dokument_setzen : version attendue manquante' using errcode = '22023';
  end if;

  -- La ligne telle que la RLS la montre, à la version lue par le navigateur.
  select a.value into v_alt from public.app_state a where a.key = p_key and a.version = p_version;
  if not found then
    -- EXT-28 D2 : la clé a bougé. Derrière read_from["dokumente:cas"] = fiche SEULEMENT, la
    -- fiche (et sa chaîne) inchangée depuis p_version s'écrit sur la version courante.
    v_basis := public.ext28_dokument_cas_basis(p_key, array[v_id], v_dok, p_version);
    if v_basis is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
    select a.value into v_alt from public.app_state a where a.key = p_key and a.version = v_basis;
    if not found then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
    v_fiche := true;
  end if;
  v_alt := coalesce(v_alt, '[]');
  if json_typeof(v_alt::json) <> 'array' then
    raise exception 'dokument_setzen : la clé ne porte pas une liste' using errcode = '22023';
  end if;

  -- `json` (et non jsonb) rend chaque élément dans son texte d'origine.
  -- EXT-03 (28.10.2026) : la même recherche rend aussi le TEXTE de l'ancienne
  -- fiche (même passe, même coût) ; la garde trg_16 la juge sans relire la liste.
  select o, e::text into v_pos, v_alt_dok from json_array_elements(v_alt::json) with ordinality t(e, o)
   where json_typeof(e) = 'object' and e ->> 'id' = v_id order by o limit 1;
  select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v_neu
    from (select case when o = v_pos then p_dok else e::text end as t, o
            from json_array_elements(v_alt::json) with ordinality t(e, o)
          union all
          select p_dok, 9223372036854775807 where v_pos is null) x;

  -- Le miroir (kvs_dokumente) apprend QUEL document a changé : il ne relira
  -- pas les deux listes. Local à la transaction ; effacé juste après.
  perform set_config('josan.dokument_teil', v_id, true);
  perform set_config('josan.dokument_teil_daten', p_dok, true);
  -- R3.4 : l'empreinte de la ligne QUE CETTE PORTE écrit. Un déclencheur AVANT
  -- qui la réécrit (la garde du Mitarbeiter) change l'empreinte : le miroir
  -- reprend alors la ligne réellement écrite, pas la demande du navigateur.
  perform set_config('josan.dokument_teil_md5', md5(v_neu), true);
  -- EXT-03 : l'ancienne fiche pour la garde (vide = fiche née) ; local, effacé après.
  perform set_config('josan.dokument_teil_alt', coalesce(v_alt_dok, ''), true);
  perform set_config('josan.dokument_teil_hat_alt', case when v_pos is null then 'f' else 't' end, true);
  update public.app_state a
     set value = v_neu, version = v_basis + 1, updated_at = now()
   where a.key = p_key and a.version = v_basis
  returning a.version into v_ver;
  perform set_config('josan.dokument_teil', '', true);
  perform set_config('josan.dokument_teil_daten', '', true);
  perform set_config('josan.dokument_teil_md5', '', true);
  perform set_config('josan.dokument_teil_alt', '', true);
  perform set_config('josan.dokument_teil_hat_alt', '', true);
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  if v_fiche then return jsonb_build_object('ok', true, 'version', v_ver, 'cas', 'fiche'); end if;
  return jsonb_build_object('ok', true, 'version', v_ver);
end;
$$;

revoke all on function public.dokument_setzen(text, text, bigint) from public, anon;
grant execute on function public.dokument_setzen(text, text, bigint) to authenticated, service_role;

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
  v_basis bigint := p_version;   -- EXT-28 D2
  v_fiche boolean := false;      -- EXT-28 D2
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
  if not found then
    -- EXT-28 D2 : derrière read_from["dokumente:cas"] = fiche, des fiches (et leurs chaînes)
    -- inchangées depuis p_version se retirent de la version courante.
    v_basis := public.ext28_dokument_cas_basis(p_key, v_ids, null, p_version);
    if v_basis is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
    select a.value into v_alt from public.app_state a where a.key = p_key and a.version = v_basis;
    if not found then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
    v_fiche := true;
  end if;
  v_alt := coalesce(v_alt, '[]');
  if json_typeof(v_alt::json) <> 'array' then
    raise exception 'dokumente_entfernen : la clé ne porte pas une liste' using errcode = '22023';
  end if;
  select '[' || coalesce(string_agg(e::text, ',' order by o) filter (where not coalesce(json_typeof(e) = 'object' and (e ->> 'id') = any (v_ids), false)), '') || ']',
         coalesce(array_agg(distinct e ->> 'id') filter (where coalesce(json_typeof(e) = 'object' and (e ->> 'id') = any (v_ids), false)), '{}')
    into v_neu, v_weg
    from json_array_elements(v_alt::json) with ordinality t(e, o);
  if coalesce(array_length(v_weg, 1), 0) = 0 then
    return jsonb_build_object('ok', true, 'version', v_basis, 'entfernt', '[]'::jsonb);
  end if;
  perform set_config('josan.dokumente_schrumpfen_erlaubt', 'ja', true);
  perform set_config('josan.dokumente_entfernen', to_json(v_weg)::text, true);
  if p_grund is not null then perform set_config('josan.papierkorb_grund', p_grund, true); end if;   -- sinon : celui que l'appelant a posé
  update public.app_state a
     set value = v_neu, version = v_basis + 1, updated_at = now()
   where a.key = p_key and a.version = v_basis
  returning a.version into v_ver;
  perform set_config('josan.dokumente_schrumpfen_erlaubt', '', true);
  perform set_config('josan.dokumente_entfernen', '', true);
  if p_grund is not null then perform set_config('josan.papierkorb_grund', '', true); end if;
  -- la ligne a bougé entre la lecture et l'update : rien n'est écrit (ni liste, ni miroir, ni
  -- Papierkorb — trg_93 est APRÈS l'update), la même réponse que la lecture périmée plus haut.
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  if v_fiche then return jsonb_build_object('ok', true, 'version', v_ver, 'entfernt', to_jsonb(v_weg), 'cas', 'fiche'); end if;
  return jsonb_build_object('ok', true, 'version', v_ver, 'entfernt', to_jsonb(v_weg));
end;
$$;

revoke all on function public.dokumente_entfernen(text, text[], bigint, text) from public, anon;
grant execute on function public.dokumente_entfernen(text, text[], bigint, text) to authenticated, service_role;
