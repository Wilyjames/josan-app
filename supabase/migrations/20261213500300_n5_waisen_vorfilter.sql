-- =============================================================================
-- N5 · 20261213500300 · app_state_datei_waisen_berechnen : UN PRÉ-FILTRE AVANT LES strpos (Z1, lot N5, 13.12.2026)
-- =============================================================================
-- CONSTAT (serveur-1213.md §2 : 5 s en moyenne en prod, cron horaire) — REPRODUIT au banc PGlite : 165 fichiers
--  candidats, 400 valeurs KV (≈ 40 Mo), 20 000 lignes kv_zeilen, 573 colonnes candidates dans 135 tables :
--  4,7 s (passage a. 2,5 s, passages b/c/d 2,4 s). Depuis 20261130030000, chaque valeur est lue une fois, mais
--  CHAQUE valeur (et chaque cellule des 573 colonnes) est encore fouillée par strpos pour CHAQUE clé encore ouverte
--  (≈ 165) : presque toutes ne contiennent aucune clé, et tout le temps passe à le vérifier clé par clé.
-- CE QUE FAIT LE FICHIER :
--  ① public.app_state_datei_muster(ids) : une expression régulière qui est l'alternance littérale des clés
--     (chaque caractère non alphanumérique échappé : il reste littéral), NULL si la liste est vide, plus longue que
--     1 000, si elle porte une clé vide, ou si l'expression ne se compile pas (alors : aucun pré-filtre, le chemin d'hier).
--  ② app_state_datei_waisen_berechnen : corps de 20261130030000 à l'identique, plus les lignes « N5 20261213500300 » :
--     une valeur (passage a.) ou une cellule (b/c/d) que l'alternance ne touche PAS ne contient aucune clé ⇒ son
--     strpos ne trouverait rien ⇒ on la saute. Sinon : EXACTEMENT le strpos d'hier, sur les mêmes clés, dans le
--     même ordre. Le test « l'alternance touche-t-elle ? » est un booléen (existe-t-il une occurrence d'une des
--     clés ?) : il ne dépend ni des chevauchements ni de l'ordre des branches.
--     Passages b/c/d : UNE requête par table (ses colonnes candidates en VALUES latérales, cellule par cellule,
--     même conversion texte, même exclusion « file:<id> ») au lieu d'une par colonne (573 → 135 au banc) ; l'ordre
--     des colonnes ne comptait déjà pas (select distinct sans order by) : seul l'ensemble des clés trouvées sort
--     de la boucle. Mêmes ids trouvés, mêmes marques,
--     même retour (banc : ancien et nouveau corps dans la même transaction annulée, mêmes lignes).
--  Le corps n'est remplacé QUE s'il est celui du dépôt (md5 1b783f6b…, 20261130030000) ; sinon avertissement.
-- CE QUI NE CHANGE PAS : aucun résultat, aucun droit (service_role seul, réémis), aucune table, aucun index, aucun
--  cron, aucun timeout. Aucune donnée touchée (la fonction n'écrit que ses marques, comme avant).
-- RÜCKWEG : supabase/rollback/20261213500300_n5_waisen_vorfilter_inverse.sql (corps d'avant ; l'aide fermée).
-- BANC : src/__tests__/n5-serveur-1213/waisen-vorfilter-pglite.test.js
-- =============================================================================
create or replace function public.app_state_datei_muster(p_ids text[])
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare v text;
begin
  if p_ids is null or cardinality(p_ids) = 0 or cardinality(p_ids) > 1000 then return null; end if;
  -- une clé vide se trouve dans tout texte (strpos = 1) : pas de pré-filtre tant qu'elle est ouverte
  if '' = any (p_ids) then return null; end if;
  select '(?:' || string_agg(regexp_replace(x, '([^[:alnum:]])', '\\\1', 'g'), '|') || ')' into v
    from unnest(p_ids) x where x is not null;
  if v is null then return null; end if;
  begin
    perform 'n5' ~ v;
  exception when others then
    return null;
  end;
  return v;
end $$;
revoke all on function public.app_state_datei_muster(text[]) from public, anon, authenticated;
grant execute on function public.app_state_datei_muster(text[]) to service_role;

do $n5$
declare v_md5 text;
begin
  select md5(replace(p.prosrc, E'\r', '')) into v_md5 from pg_catalog.pg_proc p
   where p.oid = to_regprocedure('public.app_state_datei_waisen_berechnen()');
  if v_md5 is null then
    raise notice 'N5 20261213500300 : app_state_datei_waisen_berechnen() absente — rien à faire';
    return;
  end if;
  if position('N5 20261213500300' in (select prosrc from pg_proc where oid = to_regprocedure('public.app_state_datei_waisen_berechnen()'))) > 0 then
    raise notice 'N5 20261213500300 : déjà posée';
    return;
  end if;
  if v_md5 <> '1b783f6b38264a3157c6f493244f169d' then
    raise warning 'N5 20261213500300 : app_state_datei_waisen_berechnen() n''est pas le corps attendu (md5 %) — laissée telle quelle', v_md5;
    return;
  end if;
  execute $def$
create or replace function public.app_state_datei_waisen_berechnen()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_offen   text[];        -- ids (sans « file: ») encore sans référence trouvée
  v_quelle  record;
  v_treffer text[];
  v_rest    text[];        -- PERF 30.11.2026 : les ids sans référence après le passage a.
  v_owner   text;
  v_muster  text;          -- N5 20261213500300 : le pré-filtre (toutes les clés encore ouvertes, en une alternance)
  v_markiert int := 0; v_neu int := 0; v_demarkiert int := 0; v_ohne_autor int := 0; v_geprueft int := 0;
begin
  -- candidats : file:* (et demo:file:*) non vides, de plus d'1 h
  select coalesce(array_agg(substring(public.app_state_grundschluessel(a.key) from 6)), '{}')
    into v_offen
    from public.app_state a
   where (a.key like 'file:%' or a.key like 'demo:file:%')
     and a.value is not null and a.value::text <> 'null'
     and a.updated_at < now() - interval '1 hour';
  v_geprueft := coalesce(array_length(v_offen, 1), 0);

  v_muster := public.app_state_datei_muster(v_offen);   -- N5 20261213500300
  -- a. les autres valeurs app_state
  if array_length(v_offen, 1) > 0 then
    -- PERF 30.11.2026 (20261130030000) : avant, CHAQUE id relisait (et décompressait) toutes les valeurs
    -- jusqu'à sa première référence — 165 ids × 52 Mo en prod, 9,1 s. Ici chaque ligne est lue UNE fois, dans la
    -- même requête (même instantané), et seuls les ids encore sans référence y sont cherchés (même strpos).
    -- Les lignes passent de la plus petite à la plus grande. v_treffer = les ids trouvés ; le filtre de
    -- v_offen est la ligne d'avant, mot pour mot.
    with recursive z as materialized (
      select row_number() over (order by octet_length(a.value), a.key) as n, a.key
        from public.app_state a
       where a.key not like 'file:%' and a.key not like 'demo:file:%'
         and a.key not in ('state:fileindex', 'demo:state:fileindex')
         and a.value is not null
    ), r as (
      select 0::bigint as i, v_offen as rest
      union all
      select r.i + 1, case when v_muster is null or t.v ~ v_muster   -- N5 20261213500300 : aucune clé dans la valeur → rien à chercher
                           then array(select x from unnest(r.rest) x where x is null or strpos(t.v, x) = 0) else r.rest end
        from r
        join z on z.n = r.i + 1
        cross join lateral (select a.value::text || '' as v from public.app_state a where a.key = z.key offset 0) t
       where cardinality(r.rest) > 0
    )
    select r.rest into v_rest from r order by r.i desc limit 1;
    select coalesce(array_agg(f.id), '{}') into v_treffer
      from unnest(v_offen) f(id)
     where f.id is not null and not exists (select 1 from unnest(v_rest) y where y = f.id);
    v_offen := array(select x from unnest(v_offen) x where not (x = any(v_treffer)));
    v_muster := public.app_state_datei_muster(v_offen);   -- N5 20261213500300
  end if;

  -- b + c + d : les colonnes des tables (registre, colonnes de fichier, filet « kv »)
  for v_quelle in
    -- N5 20261213500300 : UNE requête par table (ses colonnes candidates ensemble), au lieu d'une par colonne
    select c.table_name, array_agg(distinct c.column_name::text order by c.column_name::text) as spalten
      from information_schema.columns c
      join information_schema.tables t
        on t.table_schema = c.table_schema and t.table_name = c.table_name and t.table_type = 'BASE TABLE'
     where c.table_schema = 'public'
       and c.table_name not in ('app_state', 'app_state_datei_waise', 'app_state_ma_dateiautor')
       and c.table_name not like 'event_log%'
       and (
             -- b. registre : les tables citées par kv_lese_quellen (eigen) et kv_zeilen (kv4)
             --    (une ligne peut citer deux tables : « fuhrpark_kv_eintraege + fahrzeuge »)
             ((c.table_name in (select trim(x) from public.kv_lese_quellen q,
                                       regexp_split_to_table(q.tabelle, '\+') x)
               or c.table_name = 'kv_zeilen')
               and c.data_type in ('jsonb', 'json', 'text', 'character varying', 'ARRAY', 'uuid'))
             -- c. toutes les tables : les colonnes au nom de fichier
          or (c.column_name ~* '(datei|file|foto|bild|beleg|anhang|scan|pdf|signatur)'
               and c.data_type in ('text', 'character varying', 'uuid', 'ARRAY', 'jsonb', 'json'))
             -- d. filet : les tables au nom en « kv »
          or (c.table_name like '%kv%' and c.data_type in ('jsonb', 'json', 'text', 'character varying'))
           )
     group by c.table_name
  loop
    exit when coalesce(array_length(v_offen, 1), 0) = 0;
    -- PERF 30.11.2026 (20261130030000) : la colonne convertie en texte UNE fois par ligne (avant : une fois par
    -- ligne ET par id) ; même strpos, même exclusion « file:<id> » / « demo:file:<id> ».
    execute format(
      'select coalesce(array_agg(distinct h.id), ''{}'') from (select s0.t from (select v.t from public.%I x cross join lateral (values %s) v(t) where v.t is not null offset 0) s0 where $2::text is null or s0.t ~ $2 offset 0) s cross join lateral (select f.id from unnest($1) f(id) where strpos(s.t, f.id) > 0 and s.t not in (''file:'' || f.id, ''demo:file:'' || f.id)) h',
      v_quelle.table_name,
      (select string_agg(format('(x.%I::text || '''')', sp), ', ' order by o) from unnest(v_quelle.spalten) with ordinality u(sp, o)))
      into v_treffer using v_offen, v_muster;   -- N5 20261213500300 : $2 = le pré-filtre
    if array_length(v_treffer, 1) > 0 then
      v_offen := array(select x from unnest(v_offen) x where not (x = any(v_treffer)));
      v_muster := public.app_state_datei_muster(v_offen);   -- N5 20261213500300
    end if;
  end loop;

  -- marquer les orphelins (seit gardé s'ils l'étaient déjà)
  for v_quelle in
    select a.key, substring(public.app_state_grundschluessel(a.key) from 6) as id
      from public.app_state a
     where (a.key like 'file:%' or a.key like 'demo:file:%')
       and substring(public.app_state_grundschluessel(a.key) from 6) = any(v_offen)
  loop
    v_owner := null;
    if to_regclass('storage.objects') is not null and exists (
         select 1 from information_schema.columns
          where table_schema = 'storage' and table_name = 'objects' and column_name = 'owner') then
      execute 'select o.owner::text from storage.objects o where o.bucket_id = ''kv-dateien'' and o.name = $1 and o.owner is not null limit 1'
        into v_owner using v_quelle.key;
    end if;
    insert into public.app_state_datei_waise as w (key, waise, seit, geprueft_am, autor, autor_quelle)
    select v_quelle.key, true, now(), now(),
           coalesce(d.profil, v_owner::uuid),
           case when d.profil is not null then 'ma_dateiautor' when v_owner is not null then 'storage_owner' end
      from (select 1) z left join public.app_state_ma_dateiautor d on d.key = v_quelle.key
    on conflict (key) do update
       set seit = case when w.waise then w.seit else now() end,
           waise = true, geprueft_am = now(),
           autor = excluded.autor, autor_quelle = excluded.autor_quelle;
    v_markiert := v_markiert + 1;
  end loop;

  -- démarquer ce qui n'est plus orphelin (UPDATE, jamais DELETE)
  update public.app_state_datei_waise w
     set waise = false, geprueft_am = now()
   where w.waise
     and not (substring(public.app_state_grundschluessel(w.key) from 6) = any(v_offen));
  get diagnostics v_demarkiert = row_count;

  select count(*) filter (where waise and autor is null) into v_ohne_autor from public.app_state_datei_waise;
  return jsonb_build_object('geprueft', v_geprueft, 'markiert', v_markiert, 'demarkiert', v_demarkiert,
                            'markiert_ohne_autor', v_ohne_autor);
end;
$function$
$def$;
  execute 'revoke all on function public.app_state_datei_waisen_berechnen() from public, anon, authenticated';
  execute 'grant execute on function public.app_state_datei_waisen_berechnen() to service_role';
end
$n5$;
