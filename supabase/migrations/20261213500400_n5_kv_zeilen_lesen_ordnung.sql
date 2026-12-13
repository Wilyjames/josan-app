-- =============================================================================
-- N5 · 20261213500400 · kv_zeilen_lesen : LA LISTE À LA RACINE N'EST PLUS QUADRATIQUE (Z1, lot N5, 13.12.2026)
-- =============================================================================
-- CONSTAT (serveur-1213.md §2 : kv_zeilen_lesen dépasse le statement_timeout de 8 s, timeout_client 3 à 6 fois) —
--  REPRODUIT au banc PGlite : une clé « liste à la racine » (spec [{form:liste, pfad:[]}], chemin direct de
--  20261115100300 : state:dokumente, state:antraege, state:buero, chat:konv:*, …) de 3 000 entrées se lit en
--  0,96 s (EXPLAIN ANALYZE de la requête : 3,8 s), contre 84 ms pour une clé de même taille par le chemin général.
--  Cause : le tri par form.o joint chaque ligne de kv_zeilen à jsonb_array_elements_text(form.o) — fonction estimée
--  à 100 lignes, kv_zeilen à 1 ligne (filtre coalesce(teil, '')) ⇒ boucle imbriquée, la liste d'ordre est
--  rejouée pour CHAQUE ligne : 3 000 × 3 000 = 8 997 000 lignes rejetées. Quadratique : 6 000 entrées ≈ 4×.
-- CE QUE FAIT LE FICHIER : kv_zeilen_lesen, corps du dépôt à l'identique (md5 b56abf81…), plus les lignes
--  « N5 20261213500400 » : l'ordre devient UN objet id → rang (ordinality), calculé une fois ; chaque ligne y lit
--  son rang (même coalesce(…, 2147483647), même second tri eintrag_id collate "C", même jsonb_agg). Une liste
--  d'ordre qui porterait deux fois le même id (la jointure d'avant doublait alors la ligne) garde la requête
--  d'avant, mot pour mot. Le corps n'est remplacé QUE s'il est celui du dépôt ; sinon avertissement.
-- CE QUI NE CHANGE PAS : aucun résultat (banc : texte identique octet pour octet), aucun droit (create or replace les garde), aucune
--  table, aucun index, aucun timeout. Aucune donnée touchée (fonction STABLE).
-- RÜCKWEG : supabase/rollback/20261213500400_n5_kv_zeilen_lesen_ordnung_inverse.sql (corps d'avant).
-- BANC : src/__tests__/n5-serveur-1213/kv-zeilen-lesen-ordnung-pglite.test.js
-- =============================================================================
do $n5$
declare v_md5 text; v_acl text;
begin
  select md5(replace(p.prosrc, E'\r', '')) into v_md5 from pg_catalog.pg_proc p
   where p.oid = to_regprocedure('public.kv_zeilen_lesen(text[])');
  if v_md5 is null then
    raise notice 'N5 20261213500400 : kv_zeilen_lesen(text[]) absente — rien à faire';
    return;
  end if;
  if position('N5 20261213500400' in (select prosrc from pg_proc where oid = to_regprocedure('public.kv_zeilen_lesen(text[])'))) > 0 then
    raise notice 'N5 20261213500400 : déjà posée';
    return;
  end if;
  if v_md5 <> 'b56abf81ce8e5582db577d149595d3d0' then
    raise warning 'N5 20261213500400 : kv_zeilen_lesen(text[]) n''est pas le corps attendu (md5 %) — laissée telle quelle', v_md5;
    return;
  end if;
  execute $def$
create or replace function public.kv_zeilen_lesen(p_keys text[])
 RETURNS TABLE(key text, value text, version bigint, am timestamp with time zone, da boolean, quelle text, grund text)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
#variable_conflict use_column
declare
  k      text;
  v_dom  public.kv_zeilen_domaenen;
  v_ver  bigint;
  v_am   timestamptz;
  v_leer boolean;
  f      public.kv_zeilen_form;
  v_z    jsonb;
  v_h    text;
  v_t    text;
  v_rang jsonb;        -- N5 20261213500400
  v_eindeutig boolean; -- N5 20261213500400
begin
  if coalesce(cardinality(p_keys), 0) > 60 then
    raise exception 'kv_zeilen_lesen : zu viele Schluessel (%)', cardinality(p_keys) using errcode = '22023';
  end if;
  foreach k in array coalesce(p_keys, '{}'::text[]) loop
    if k is null then continue; end if;
    key := k; value := null; version := null; am := null; da := false; quelle := 'blob'; grund := null;
    if k like 'demo:%' then grund := 'demo'; return next; continue; end if;
    v_dom := public.kv_zeilen_domaene(k);
    if v_dom.domaene is null then grund := 'nicht_angemeldet'; return next; continue; end if;
    if not public.lies_zeile_an(v_dom.domaene) then grund := 'aus'; return next; continue; end if;
    -- DIESELBE Entscheidung wie die RLS des KV : verweigert → der heutige Weg (Part)
    if not public.app_state_lesbar(k) then grund := 'verweigert'; return next; continue; end if;
    select s.version, s.updated_at, s.value is null into v_ver, v_am, v_leer from public.app_state s where s.key = k;
    if not found or v_leer then grund := 'fehlt'; return next; continue; end if;
    select * into f from public.kv_zeilen_form x where x.schluessel = k;
    if f.schluessel is null or f.kv_version is distinct from v_ver then grund := 'form'; if public.kv_blob_aus_an(v_dom.domaene) then quelle := 'fehler'; end if; /* 433660 E3 */ return next; continue; end if;
    -- 20261115100300 : EINE Liste an der Wurzel, Abdruck v2 → direkt aus der Tabelle
    if (f.form ->> 'h') like '2:%'
       and not (jsonb_typeof(f.form) = 'object' and f.form ? 'w')
       and jsonb_typeof(v_dom.spec) = 'array' and jsonb_array_length(v_dom.spec) = 1
       and jsonb_array_length(coalesce(v_dom.spec -> 0 -> 'pfad', '[]'::jsonb)) = 0
       and (v_dom.spec -> 0 ->> 'form') = 'liste' then
      select public.kv_zeilen_abdruck2_text(count(*), sum(('x' || substr(y.m, 1, 16))::bit(64)::bigint), sum(('x' || substr(y.m, 17, 16))::bit(64)::bigint))
        into v_h
        from (select md5(coalesce(z.teil, '') || chr(31) || coalesce(z.eintrag_id, '') || chr(31) || z.daten::text) as m
                from public.kv_zeilen z
               where z.schluessel = k and z.daten is not null and jsonb_typeof(z.daten) <> 'null') y;
      if v_h is distinct from (f.form ->> 'h') then grund := 'abweichung'; if public.kv_blob_aus_an(v_dom.domaene) then quelle := 'fehler'; end if; return next; continue; end if;
      v_t := coalesce(v_dom.spec -> 0 ->> 'teil', '');
      -- N5 20261213500400 : l'ordre (form.o) devient UNE table id → rang, calculée une fois ; avant, la jointure
      -- rejouait la liste d'ordre pour CHAQUE ligne (boucle imbriquée : 3 000 entrées → 9 millions de
      -- comparaisons, 3,8 s). Même rang (ordinality), même tri, même agrégat. Une liste d'ordre qui porte deux
      -- fois le même id (la jointure d'avant doublait alors la ligne) garde la requête d'avant, mot pour mot.
      select coalesce(jsonb_object_agg(t.v, t.n), '{}'::jsonb), count(*) = count(distinct t.v)
        into v_rang, v_eindeutig
        from jsonb_array_elements_text(
               case when jsonb_typeof(f.form -> 'o' -> (v_dom.spec -> 0 ->> 'teil')) = 'array'
                    then f.form -> 'o' -> (v_dom.spec -> 0 ->> 'teil') else '[]'::jsonb end)
             with ordinality t(v, n)
       where t.v is not null;   -- un élément null ne trouvait aucune ligne (p.v = z.eintrag_id)
      if v_eindeutig then
        select coalesce(jsonb_agg(z.daten order by coalesce((v_rang ->> z.eintrag_id)::bigint, 2147483647), z.eintrag_id collate "C"), '[]'::jsonb)::text
          into value
          from public.kv_zeilen z
         where z.schluessel = k and z.daten is not null and coalesce(z.teil, '') = v_t;
      else
        select coalesce(jsonb_agg(z.daten order by coalesce(p.n, 2147483647), z.eintrag_id collate "C"), '[]'::jsonb)::text
          into value
          from public.kv_zeilen z
          left join (select t.v, t.n
                       from jsonb_array_elements_text(
                              case when jsonb_typeof(f.form -> 'o' -> (v_dom.spec -> 0 ->> 'teil')) = 'array'
                                   then f.form -> 'o' -> (v_dom.spec -> 0 ->> 'teil') else '[]'::jsonb end)
                            with ordinality t(v, n)) p on p.v = z.eintrag_id
         where z.schluessel = k and z.daten is not null and coalesce(z.teil, '') = v_t;
      end if;
      version := v_ver; am := v_am; da := true; quelle := 'zeilen'; grund := null;
      return next; continue;
    end if;
    select coalesce(jsonb_agg(jsonb_build_object('t', z.teil, 'i', z.eintrag_id, 'd', z.daten)), '[]'::jsonb) into v_z
      from public.kv_zeilen z where z.schluessel = k and z.daten is not null;
    -- PERF 03.11.2026 : der Abdruck in der Art der Form (v2 oder der md5 von gestern)
    if public.kv_zeilen_abdruck_wie(v_z, f.form ->> 'h') is distinct from (f.form ->> 'h') then grund := 'abweichung'; if public.kv_blob_aus_an(v_dom.domaene) then quelle := 'fehler'; end if; return next; continue; end if;
    value := public.kvl_zusammensetzen(v_dom.spec, v_z, true, f.form)::text;
    version := v_ver; am := v_am; da := true; quelle := 'zeilen'; grund := null;
    return next;
  end loop;
end;
$function$
$def$;
end
$n5$;
