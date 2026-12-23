-- =============================================================================
-- 20261223622000 · SRV2-SCHNELL (23.12.2026, compte 4, ordre du Chef C.2) — kv_zeilen_lesen : CHAQUE LIGNE LUE UNE FOIS.
-- ÉCRITE SEULEMENT : COORD2 la pose. Après 20261223621000 (indépendante, mais mesurée avec elle).
--
-- CONSTAT (PostgreSQL 17.6, monde inventé) : ① une liste à la racine (state:dokumente, 982 entrées, 8,3 Mo) : chaque ligne est dépaquetée et
--   mise en texte pour l'empreinte, puis une deuxième fois pour la réponse, qui passe encore par un jsonb de 8 Mo : 200 ms. ② une clé à
--   plusieurs parties (app:stammdaten) : kvl_teil relit TOUTES les lignes deux fois par partie, 54 passages pour 27 parties : le temps
--   croît avec parties × lignes. ③ kv_zeilen_domaene, « language sql », est replanifiée à chaque clé (0,4 ms).
-- CORRECTIF : ① l'empreinte et le texte en un passage ; ② kv_zeilen_wert_1223 : l'empreinte et le texte de toutes les parties en une requête
--   (la même recomposition que kvl_wert_sql, 20261030130000, déjà en service pour kv_tabellen_lesen) ; formes particulières, empreinte
--   d'avant (md5), ordre avec un id en double : le chemin d'hier, mot pour mot ; kvl_zusammensetzen ne calcule plus chaque partie deux fois ;
--   ③ kv_zeilen_domaene garde son plan.
-- CE QUI NE CHANGE PAS : la réponse, au caractère ; les gardes (droit, interrupteur, version, empreinte), dans le même ordre ; signatures,
--   droits, STABLE ; aucune table, aucun index, aucune donnée. Une fonction neuve, interne (service_role).
-- GARDE : chaque corps n'est remplacé que s'il est celui attendu (md5) ; sinon il est laissé tel quel,
--   avec un avertissement (chaque correction marche sans les autres).
-- ROLLBACK : supabase/rollback/20261223622000_kv_zeilen_lesen_ein_gang_1223_inverse.sql
-- BANC : src/__tests__/srv2-schnell-1223/kv-zeilen-ein-gang-pglite.test.js
-- =============================================================================
create or replace function public.kv_zeilen_wert_1223(p_key text, p_spec jsonb, p_form jsonb, out h text, out wert text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $f$
#variable_conflict use_column
begin
  -- seulement les formes que cette requête assemble comme kvl_zusammensetzen ; sinon (null, null) : l'appelante prend le chemin d'hier
  if jsonb_typeof(p_spec) is distinct from 'array' or jsonb_array_length(p_spec) = 0
     or exists (select 1 from jsonb_array_elements(p_spec) s where coalesce(s ->> 'form', '') not in ('liste', 'objekt', 'wert')
                   or jsonb_typeof(coalesce(s -> 'pfad', '[]'::jsonb)) <> 'array'
                   or (s -> 'pfad' ->> 0 is null and (jsonb_array_length(p_spec) > 1 or jsonb_array_length(coalesce(s -> 'pfad', '[]'::jsonb)) > 0)))
     or exists (select 1 from jsonb_array_elements(p_spec) s join public.kv_zeilen z on z.schluessel = p_key and z.teil = coalesce(s ->> 'teil', '') and z.daten is not null
                 where s ->> 'form' = 'wert' and z.eintrag_id <> '') then
    return;
  end if;
  with s as (
    select x.n, coalesce(x.e ->> 'teil', '') as teil, x.e ->> 'teil' as oteil, x.e ->> 'form' as form, x.e -> 'pfad' ->> 0 as p0
      from jsonb_array_elements(p_spec) with ordinality x(e, n)
  ), z as materialized (
    select z.teil, z.eintrag_id, z.daten::text as t, jsonb_typeof(z.daten) = 'null' as leer
      from public.kv_zeilen z where z.schluessel = p_key and z.daten is not null
  ), a as (
    select public.kv_zeilen_abdruck2_text(count(*), sum(('x' || substr(y.m, 1, 16))::bit(64)::bigint), sum(('x' || substr(y.m, 17, 16))::bit(64)::bigint)) as h
      from (select md5(z.teil || chr(31) || z.eintrag_id || chr(31) || z.t) as m from z where not z.leer offset 0) y
  ), o as (
    select t.key as teil, e.v as i, e.n
      from jsonb_each(case when jsonb_typeof(p_form -> 'o') = 'object' then p_form -> 'o' else '{}'::jsonb end) t,
           jsonb_array_elements_text(case when jsonb_typeof(t.value) = 'array' then t.value else '[]'::jsonb end) with ordinality e(v, n)
  ), t as materialized (
    select s.n, s.p0,
           coalesce('[' || string_agg(z.t, ', ' order by coalesce(o.n, 2147483647), z.eintrag_id collate "C") filter (where s.form = 'liste') || ']',
                    '{' || string_agg(to_jsonb(z.eintrag_id)::text || ': ' || z.t, ', ' order by octet_length(z.eintrag_id), z.eintrag_id collate "C")
                             filter (where s.form = 'objekt') || '}',
                    (array_agg(z.t) filter (where s.form = 'wert'))[1]) as w
      from s join z on z.teil = s.teil
      left join o on s.form = 'liste' and o.teil = s.oteil and o.i = z.eintrag_id
     group by s.n, s.p0
  ), r as (
    select case when jsonb_typeof(p_form -> 'r') = 'object' then p_form -> 'r' end as r
  )
  select a.h, case
    when jsonb_array_length(p_spec) = 1 and jsonb_array_length(coalesce(p_spec -> 0 -> 'pfad', '[]'::jsonb)) = 0 then
      (select case when r.r is null then b.v when jsonb_typeof(b.v::jsonb) = 'object' then (b.v::jsonb || r.r)::text else b.v end
         from (select coalesce((select t.w from t), case p_spec -> 0 ->> 'form' when 'liste' then '[]' when 'wert' then 'null' else '{}' end) as v) b, r)
    else
      (select '{' || coalesce(string_agg(to_jsonb(p.k)::text || ': ' || p.v, ', ' order by octet_length(p.k), p.k collate "C"), '') || '}'
         from (select * from (select distinct on (t.p0) t.p0 as k, t.w as v from t
                               where t.w is not null and not coalesce((select r.r ? t.p0 from r), false)
                               order by t.p0, t.n desc) d
               union all
               select e.key, e.value::text from r, jsonb_each(r.r) e) p)
    end into h, wert from a;
end;
$f$;
revoke all on function public.kv_zeilen_wert_1223(text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.kv_zeilen_wert_1223(text, jsonb, jsonb) to service_role;

do $srv2$
declare v text := (select p.prosrc from pg_catalog.pg_proc p where p.proname = 'kv_zeilen_domaene' and p.pronamespace = 'public'::regnamespace);
begin
  if v is null or (md5(replace(v, E'\r', '')) <> 'ea669c6ad9963255aae638932ccebedf' and position('SRV2 20261223622000' in v) = 0) then
    raise warning 'SRV2 20261223622000 : kv_zeilen_domaene n''est pas le corps attendu (md5 %), laissée telle quelle', md5(v);
    return;
  end if;
  execute $def$
CREATE OR REPLACE FUNCTION public.kv_zeilen_domaene(p_key text)
 RETURNS kv_zeilen_domaenen
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
#variable_conflict use_column
declare v public.kv_zeilen_domaenen;   -- SRV2 20261223622000 : la requête d'hier, son plan est gardé pour la session
begin
  -- PERF 03.11.2026 : dieselbe Antwort wie « regexp_replace(key, '^demo:', '') ~ muster order by domaene
  -- limit 1 » — die wörtlichen Muster als Gleichheit, nur die übrigen als regulärer Ausdruck.
  with g as (select case when coalesce(p_key, '') like 'demo:%' then substr(p_key, 6) else coalesce(p_key, '') end as k)
  select d.* into v from public.kv_zeilen_domaenen d
   where d.domaene = (select min(x.domaene) from (
            select i.domaene from public.kv_zeilen_domaene_index i, g
             where i.art = 'exakt' and i.schluessel = g.k
            union all
            select i.domaene from public.kv_zeilen_domaene_index i, g
             where i.art = 'muster' and g.k ~ i.schluessel) x)
   limit 1;
  if not found then return null; end if;
  return v;
end;
$function$
$def$;
end
$srv2$;

do $srv2$
declare v text := (select p.prosrc from pg_catalog.pg_proc p where p.proname = 'kvl_zusammensetzen' and p.pronamespace = 'public'::regnamespace);
begin
  if v is null or (md5(replace(v, E'\r', '')) <> 'ca6aa2caaaee1b82ff19e7a03f421937' and position('SRV2 20261223622000' in v) = 0) then
    raise warning 'SRV2 20261223622000 : kvl_zusammensetzen n''est pas le corps attendu (md5 %), laissée telle quelle', md5(v);
    return;
  end if;
  execute $def$
CREATE OR REPLACE FUNCTION public.kvl_zusammensetzen(p_spec jsonb, p_z jsonb, p_da boolean, p_form jsonb)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select case
    when not coalesce(p_da, false) then null
    when jsonb_typeof(p_form) = 'object' and p_form ? 'w' then p_form -> 'w'
    else (select case when jsonb_typeof(b.x) = 'object' and jsonb_typeof(p_form -> 'r') = 'object'
                      then b.x || (p_form -> 'r') else b.x end
            from (select case
              when jsonb_array_length(p_spec) = 1 and jsonb_array_length(coalesce(p_spec -> 0 -> 'pfad', '[]'::jsonb)) = 0 then
                coalesce(public.kvl_teil(p_spec -> 0, p_z, p_form -> 'o' -> (p_spec -> 0 ->> 'teil')),
                         case p_spec -> 0 ->> 'form' when 'liste' then '[]'::jsonb when 'wert' then 'null'::jsonb else '{}'::jsonb end)
              else coalesce((select jsonb_object_agg(s -> 'pfad' ->> 0, w)
                               from jsonb_array_elements(p_spec) s,
                                    lateral (select public.kvl_teil(s, p_z, p_form -> 'o' -> (s ->> 'teil')) as w offset 0 /* SRV2 20261223622000 : une fois par partie, pas deux */) x
                              where w is not null), '{}'::jsonb)
            end as x) b)
  end
$function$
$def$;
end
$srv2$;

do $srv2$
declare v text := (select p.prosrc from pg_catalog.pg_proc p where p.proname = 'kv_zeilen_lesen' and p.pronamespace = 'public'::regnamespace);
begin
  if v is null or (md5(replace(v, E'\r', '')) <> 'e6333df2f14b863beacde2ff8f08118b' and position('SRV2 20261223622000' in v) = 0) then
    raise warning 'SRV2 20261223622000 : kv_zeilen_lesen n''est pas le corps attendu (md5 %), laissée telle quelle', md5(v);
    return;
  end if;
  execute $def$
CREATE OR REPLACE FUNCTION public.kv_zeilen_lesen(p_keys text[])
 RETURNS TABLE(key text, value text, version bigint, am timestamp with time zone, da boolean, quelle text, grund text)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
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
      -- SRV2 20261223622000 : l'empreinte ET le texte en UN passage (avant : chaque ligne lue et mise en texte deux fois, puis assemblée
      -- en jsonb pour être remise en texte). Les lignes sont triées avant d'être dépaquetées. '[' || a, b || ']' = le texte de jsonb_agg.
      select public.kv_zeilen_abdruck2_text(count(y.m), sum(('x' || substr(y.m, 1, 16))::bit(64)::bigint), sum(('x' || substr(y.m, 17, 16))::bit(64)::bigint)),
             case when v_eindeutig then coalesce('[' || string_agg(y.t, ', ') filter (where y.hier) || ']', '[]') end
        into v_h, value
        from (select x.t, x.hier,
                     case when not x.leer then md5(x.teil || chr(31) || x.eintrag_id || chr(31) || x.t) end as m
                from (select coalesce(z.teil, '') as teil, coalesce(z.eintrag_id, '') as eintrag_id, coalesce(z.teil, '') = v_t as hier,
                             jsonb_typeof(z.daten) = 'null' as leer, z.daten::text as t
                        from (select z0.teil, z0.eintrag_id, z0.daten from public.kv_zeilen z0
                               where z0.schluessel = k and z0.daten is not null
                               order by coalesce((v_rang ->> z0.eintrag_id)::bigint, 2147483647), z0.eintrag_id collate "C" offset 0) z
                      offset 0) x
              offset 0) y;
      if v_h is distinct from (f.form ->> 'h') then value := null; grund := 'abweichung'; if public.kv_blob_aus_an(v_dom.domaene) then quelle := 'fehler'; end if; return next; continue; end if;
      if not v_eindeutig then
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
    -- SRV2 20261223622000 : formes simples (liste, objekt, wert), empreinte v2 : l'empreinte et le texte en une requête. Avant, chaque
    -- PARTIE relisait deux fois toutes les lignes (app:stammdaten : 27 parties = 54 passages). Tout autre cas : le chemin d'hier (v_z).
    v_h := null; v_t := null;
    if (f.form ->> 'h') like '2:%' and not (jsonb_typeof(f.form) = 'object' and f.form ? 'w') then
      select w.h, w.wert into v_h, v_t from public.kv_zeilen_wert_1223(k, v_dom.spec, f.form) w;
    end if;
    if v_t is null then
      select coalesce(jsonb_agg(jsonb_build_object('t', z.teil, 'i', z.eintrag_id, 'd', z.daten)), '[]'::jsonb) into v_z
        from public.kv_zeilen z where z.schluessel = k and z.daten is not null;
      v_h := public.kv_zeilen_abdruck_wie(v_z, f.form ->> 'h');
    end if;
    -- PERF 03.11.2026 : der Abdruck in der Art der Form (v2 oder der md5 von gestern)
    if v_h is distinct from (f.form ->> 'h') then grund := 'abweichung'; if public.kv_blob_aus_an(v_dom.domaene) then quelle := 'fehler'; end if; return next; continue; end if;
    value := coalesce(v_t, public.kvl_zusammensetzen(v_dom.spec, v_z, true, f.form)::text);
    version := v_ver; am := v_am; da := true; quelle := 'zeilen'; grund := null;
    return next;
  end loop;
end;
$function$
$def$;
end
$srv2$;

