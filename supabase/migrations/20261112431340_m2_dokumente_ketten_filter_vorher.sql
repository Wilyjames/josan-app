-- =============================================================================
-- M2.fautes-serveur · 12.11.2026 — 57014 (statement timeout, 8 s) de rpc/dokumente_ketten_der_ids.
-- Numéro : réserve M2 (à confirmer par A.mig).
-- =============================================================================
-- MESURÉ EN PROD (M2, lecture seule, 16:40Z) : state:dokumente 6,4 Mo, 638 têtes, tous les stands
-- à la version (le chemin RAPIDE est pris) ; pg_stat_statements : 1035 appels, moyenne 2570 ms,
-- max 7954 ms. Un 500 (57014) a été rendu à 15:51:12Z à une session Mitarbeiter.
-- CAUSE (banc m2-ketten-500-1112/ketten-der-ids-prod-groesse) : pour une session MA restreinte
-- (e16_01 EIN), dokumente_ketten_der_ids (20261103171000) passe à dokumente_ma_wurzeln TOUTES les
-- têtes (638), quels que soient les ids demandés. dokumente_ma_wurzeln juge chaque tête :
-- dokumente_ma_beteiligt parcourt umlauf, unterschriften et sammelverantwortlicher, avec
-- app_state_ma_namensschluessel pour chaque élément. Le coût est O(toutes les fiches) au lieu
-- de O(chaînes demandées).
-- CORRECTIF, sous read_from["dokumente:ketten_filter_vorher"] = "ein" (AUS par défaut) :
-- avant dokumente_ma_wurzeln, on ne garde que les têtes (chemin rapide) ou les fiches (chemin du
-- blob) dont la racine — coalesce(nullif(wurzel, ''), id), la MÊME expression que dans
-- dokumente_ma_wurzeln — est parmi les racines demandées.
-- POURQUOI LE RÉSULTAT EST IDENTIQUE : dokumente_ma_wurzeln juge chaque fiche SEULE (cellule de
-- planning, période, beteiligt) ; son résultat est ensuite croisé avec les racines demandées.
-- Juger d'abord le sous-ensemble des racines demandées donne la même intersection.
-- AUS : le corps de 20261103171000, mot pour mot (seule la variable v_vorher est ajoutée, et
-- elle est fausse). Aucun droit, aucune lecture, aucune donnée touchés ; aucun DELETE.
-- Fiche : docs/schalter/dokumente-ketten-filter-vorher.md.
-- Banc : src/__tests__/m2-ketten-500-1112/ketten-filter-vorher-pglite.test.js (égalité et coût).
-- ROLLBACK : immédiat : update public.app_config set value = value - 'dokumente:ketten_filter_vorher' where key = 'read_from';
--            complet  : rejouer dokumente_ketten_der_ids de 20261103171000 ;
--                       drop function if exists public.dokumente_ketten_filter_vorher_an();
-- =============================================================================

create or replace function public.dokumente_ketten_filter_vorher_an()
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select coalesce((select c.value ->> 'dokumente:ketten_filter_vorher' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$function$;
revoke all on function public.dokumente_ketten_filter_vorher_an() from public, anon;
grant execute on function public.dokumente_ketten_filter_vorher_an() to authenticated, service_role;
comment on function public.dokumente_ketten_filter_vorher_an() is
  '431340 (12.11.2026) : true nur bei app_config.read_from["dokumente:ketten_filter_vorher"] = "ein". Standard AUS.';

create or replace function public.dokumente_ketten_der_ids(p_ids text[])
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_ganz   boolean := public.app_state_lesbar('state:dokumente');
  v_liste  jsonb;
  v_ver    bigint;
  v_am     timestamptz;
  v_laenge bigint;
  v_wurzel text[];
  v_out    jsonb;
  v_vorher boolean := public.dokumente_ketten_filter_vorher_an();   -- 431340, AUS par défaut
begin
  if not v_ganz and not public.dokumente_ma_eingeschraenkt() then return null; end if;
  -- LOT B : Kopf-Zeilen + kv_zeilen, wenn beide Stände DIESE Version tragen
  select a.version, a.updated_at, octet_length(a.value) into v_ver, v_am, v_laenge
    from public.app_state a where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  if public.dokumente_kopf_je_fiche('state:dokumente', v_ver, v_am, v_laenge) is not null
     and exists (select 1 from public.dokumente_zeilen_stand z
                  where z.key = 'state:dokumente' and z.version = v_ver and z.am is not distinct from v_am and z.laenge = v_laenge) then
    select coalesce(array_agg(distinct k.wurzel), '{}'::text[]) into v_wurzel
      from public.dokumente_kopf_zeile k
     where k.key = 'state:dokumente' and k.id = any (coalesce(p_ids, '{}'::text[]));
    if not v_ganz then
      select coalesce(array_agg(w), '{}'::text[]) into v_wurzel
        from unnest(v_wurzel) w
       where w = any (public.dokumente_ma_wurzeln(
               (select coalesce(jsonb_agg(k.kopf order by k.pos), '[]'::jsonb)
                  from public.dokumente_kopf_zeile k where k.key = 'state:dokumente'
                   -- 431340 (EIN) : seulement les têtes des chaînes demandées (même racine que dokumente_ma_wurzeln)
                   and (not v_vorher or coalesce(nullif(k.kopf ->> 'wurzel', ''), k.kopf ->> 'id') = any (v_wurzel))), false));
    end if;
    v_out := public.dokumente_ketten_zeilen_intern(v_wurzel);
    if v_out is not null then
      return jsonb_build_object('liste', v_out, 'version', v_ver, 'am', v_am);
    end if;
  end if;
  -- der Weg von 20261101566000, Wort für Wort
  select a.value::jsonb, a.version, a.updated_at into v_liste, v_ver, v_am
    from public.app_state a where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  if jsonb_typeof(v_liste) <> 'array' then
    return jsonb_build_object('liste', '[]'::jsonb, 'version', v_ver, 'am', v_am);
  end if;
  select coalesce(array_agg(distinct coalesce(nullif(d.x ->> 'wurzel', ''), d.x ->> 'id')), '{}'::text[]) into v_wurzel
    from jsonb_array_elements(v_liste) d(x)
   where jsonb_typeof(d.x) = 'object' and d.x ->> 'id' = any (coalesce(p_ids, '{}'::text[]));
  if not v_ganz then
    select coalesce(array_agg(w), '{}'::text[]) into v_wurzel
      from unnest(v_wurzel) w where w = any (public.dokumente_ma_wurzeln(
        case when v_vorher
             -- 431340 (EIN) : seulement les fiches des chaînes demandées (même racine que dokumente_ma_wurzeln)
             then (select coalesce(jsonb_agg(d.x order by d.n), '[]'::jsonb)
                     from jsonb_array_elements(v_liste) with ordinality d(x, n)
                    where jsonb_typeof(d.x) = 'object'
                      and coalesce(nullif(d.x ->> 'wurzel', ''), d.x ->> 'id') = any (v_wurzel))
             else v_liste end, false));
  end if;
  return jsonb_build_object(
    'liste', coalesce((
      select jsonb_agg(d.dok order by d.n)
        from jsonb_array_elements(v_liste) with ordinality d(dok, n)
       where jsonb_typeof(d.dok) = 'object'
         and coalesce(nullif(d.dok ->> 'wurzel', ''), d.dok ->> 'id') = any (v_wurzel)), '[]'::jsonb),
    'version', v_ver,
    'am', v_am);
end;
$$;
revoke all on function public.dokumente_ketten_der_ids(text[]) from public, anon;
grant execute on function public.dokumente_ketten_der_ids(text[]) to authenticated, service_role;
