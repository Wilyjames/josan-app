-- =============================================================================
-- M2.chef-serveur-2 · 12.11.2026 — 57014 de rpc/dokumente_ketten_der_ids, SUITE de 431340.
-- NUMÉRO PROVISOIRE 431345 (demandé à A.mig). Ne réécrit pas 431340 : redéfinit la fonction.
-- =============================================================================
-- PROD (M2, logs d'API, lecture seule) : 22:33:56Z, POST rpc/dokumente_ketten_der_ids → 500 à
--  22:34:04.978Z (≈ 8 s = statement timeout), rôle authenticated, AVEC 431340 allumée
--  (read_from["dokumente:ketten_filter_vorher"] = "ein").
-- CAUSE (lecture de code) : sous « ein », 431340 rétrécit l'argument de dokumente_ma_wurzeln aux
--  têtes des racines demandées, MAIS l'appel reste dans « where w = any (f(...)) » sur unnest :
--  f (STABLE) et sa sous-requête sont réévaluées POUR CHAQUE racine.
-- CORRECTIF (même interrupteur, aucune clé neuve) : sous « ein », v_ma := dokumente_ma_wurzeln(les
--  mêmes têtes filtrées) UNE fois, puis le même filtre sur v_ma ; sans racine, aucun appel (le
--  résultat était déjà vide). Aux deux endroits (chemin des têtes, chemin du blob).
--  Résultat IDENTIQUE à 431340 (même argument, fonction STABLE, même ordre d'unnest) : banc.
--  Sous AUS : le corps de 431340, mot pour mot. Aucun droit, aucune donnée, aucun déclencheur.
-- Repris de m2/ketten-einmal-1112 @83c1d65613 (même idée, écrite sur 171000), porté sur 431340.
-- Banc : src/__tests__/m2-ketten-500-1112/ketten-einmal-vorher-pglite.test.js
-- ROLLBACK : couper l'interrupteur suffit (AUS = corps de 431340) ; sinon rejouer la fonction de 431340.
-- =============================================================================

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
  v_ma     text[];                                                   -- 431345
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
      if v_vorher then   -- 431345 : une seule évaluation pour toutes les racines demandées
        v_ma := case when cardinality(v_wurzel) = 0 then '{}'::text[] else public.dokumente_ma_wurzeln(
                  (select coalesce(jsonb_agg(k.kopf order by k.pos), '[]'::jsonb)
                     from public.dokumente_kopf_zeile k where k.key = 'state:dokumente'
                      and coalesce(nullif(k.kopf ->> 'wurzel', ''), k.kopf ->> 'id') = any (v_wurzel)), false) end;
        select coalesce(array_agg(w), '{}'::text[]) into v_wurzel from unnest(v_wurzel) w where w = any (v_ma);
      else               -- AUS : le corps de 431340, mot pour mot
        select coalesce(array_agg(w), '{}'::text[]) into v_wurzel
          from unnest(v_wurzel) w
         where w = any (public.dokumente_ma_wurzeln(
                 (select coalesce(jsonb_agg(k.kopf order by k.pos), '[]'::jsonb)
                    from public.dokumente_kopf_zeile k where k.key = 'state:dokumente'
                     -- 431340 (EIN) : seulement les têtes des chaînes demandées (même racine que dokumente_ma_wurzeln)
                     and (not v_vorher or coalesce(nullif(k.kopf ->> 'wurzel', ''), k.kopf ->> 'id') = any (v_wurzel))), false));
      end if;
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
    if v_vorher then   -- 431345 : une seule évaluation pour toutes les racines demandées
      v_ma := case when cardinality(v_wurzel) = 0 then '{}'::text[] else public.dokumente_ma_wurzeln(
                (select coalesce(jsonb_agg(d.x order by d.n), '[]'::jsonb)
                   from jsonb_array_elements(v_liste) with ordinality d(x, n)
                  where jsonb_typeof(d.x) = 'object'
                    and coalesce(nullif(d.x ->> 'wurzel', ''), d.x ->> 'id') = any (v_wurzel)), false) end;
      select coalesce(array_agg(w), '{}'::text[]) into v_wurzel from unnest(v_wurzel) w where w = any (v_ma);
    else               -- AUS : le corps de 431340, mot pour mot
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
