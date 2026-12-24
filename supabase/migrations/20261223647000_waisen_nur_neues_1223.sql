-- 20261223647000 (23.12.2026) C2-VITESSE-SERVEUR : LES FICHIERS ORPHELINS SE SOUVIENNENT DU PASSAGE D'AVANT.
--  AVANT : waisen-berechnen-stuendlich relisait chaque heure toute app_state (202 Mo de texte, dont les sauvegardes) et toutes les colonnes candidates des
--  tables, pour retrouver les mêmes réponses : 8,3 s en production le 23.12.
--  LE GESTE : par id, la base garde où il est cité, ou qu'il ne l'est nulle part, et jusqu'à quelle écriture elle a regardé. Au passage suivant, seules les
--  lignes écrites depuis sont relues. Un id nouveau, ou dont l'endroit a disparu, a droit à la recherche entière.
--  MÊME RÉPONSE : mêmes marques, même retour. Aucune donnée métier, aucun droit, aucune clé, la tâche garde son heure.
--  waisen_suche_1223 est un brouillon interne : le vider ne coûte qu'un passage entier.
--  GARDE : un corps inattendu (md5) : rien n'est posé, avec un avertissement.
--  RETOUR : supabase/rollback/20261223647000_waisen_nur_neues_1223_inverse.sql
do $c2$
begin
  if exists (select 1 from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.app_state_datei_waisen_berechnen()') and position('20261223647000' in p.prosrc) > 0) then return; end if;
  if (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.app_state_datei_waisen_berechnen()')) is distinct from 'd5ec983c101b5d496ad804e095349abd' then
    raise warning '20261223647000 : corps inattendu (app_state_datei_waisen_berechnen), rien n''est posé';
    return;
  end if;
  create table if not exists public.waisen_suche_1223 (
    id      text primary key,
    art     text not null check (art in ('nirgends', 'wert', 'zeile')),
    ort     text,
    stelle  text,
    bis     bigint not null,
    abdruck text not null
  );
  alter table public.waisen_suche_1223 enable row level security;
  revoke all on table public.waisen_suche_1223 from public, anon, authenticated;
  comment on table public.waisen_suche_1223 is 'Interner Zwischenstand der Suche nach verwaisten Dateien (20261223647000). Leeren kostet nur einen vollen Durchgang.';
  if to_regclass('public.tabellen_klassen') is not null then   -- sans classe, la remise à zéro d'usine refuserait la table
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('waisen_suche_1223', 'system', 'Technischer Zwischenstand der Suche nach verwaisten Dateien (C2-VITESSE-SERVEUR, 23.12.2026) : keine Fachdaten, entsteht von selbst neu.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.waisen_merken_1223(p_fund jsonb, p_bis bigint, p_abdruck text)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
  -- 20261223647000 : ce que ce passage a vu, id par id
  insert into public.waisen_suche_1223 as g (id, art, ort, stelle, bis, abdruck)
  select f.key, f.value ->> 'art', f.value ->> 'ort', f.value ->> 'stelle', p_bis, p_abdruck from jsonb_each(p_fund) f order by f.key
  on conflict (id) do update set art = excluded.art, ort = excluded.ort, stelle = excluded.stelle, bis = excluded.bis, abdruck = excluded.abdruck;
$function$$c2neu$;
  revoke all on function public.waisen_merken_1223(jsonb,bigint,text) from public, anon, authenticated;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.waisen_werte_1223(p_ids text[], p_keys text[], p_ab bigint, p_oben bigint, p_backup boolean DEFAULT null)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
-- 20261223647000 : les ids cités par une valeur d'app_state (hors fichiers et index des fichiers), avec la clé qui les cite.
-- p_keys : ces clés-là ; p_ab : les lignes écrites depuis ce xid ; p_backup : les sauvegardes seules (true) ou tout le reste (false).
-- Chaque valeur est décompressée UNE fois, de la plus petite à la plus grande, et on s'arrête dès que tout est trouvé.
declare
  v_offen text[] := p_ids;  v_muster text := public.app_state_datei_muster(p_ids);  v_fund jsonb := '{}'::jsonb;  v_hier text[];  r record;
begin
  if coalesce(cardinality(p_ids), 0) = 0 or cardinality(p_keys) = 0 then return v_fund; end if;
  for r in
    select z.key, t.v
      from (select a.key from public.app_state a
             where a.key not like 'file:%' and a.key not like 'demo:file:%' and a.key not in ('state:fileindex', 'demo:state:fileindex') and a.value is not null
               and (p_keys is null or a.key = any (p_keys))
               and (p_ab is null or p_oben - ((p_oben - a.xmin::text::bigint) & 4294967295) >= p_ab)
               and (p_backup is null or (a.key like 'backup:%' or a.key like 'demo:backup:%') = p_backup)
             order by octet_length(a.value), a.key offset 0) z
     cross join lateral (select a.value::text || '' as v from public.app_state a where a.key = z.key offset 0) t
  loop
    if v_muster is null or r.v ~ v_muster then
      v_hier := array(select x from unnest(v_offen) x where strpos(r.v, x) > 0);
      if cardinality(v_hier) > 0 then
        select v_fund || jsonb_object_agg(x, jsonb_build_object('art', 'wert', 'ort', r.key)) into v_fund from unnest(v_hier) x;
        v_offen := array(select x from unnest(v_offen) x where not (x = any (v_hier)));
        exit when cardinality(v_offen) = 0;
        v_muster := public.app_state_datei_muster(v_offen);
      end if;
    end if;
  end loop;
  return v_fund;
end;
$function$$c2neu$;
  revoke all on function public.waisen_werte_1223(text[],text[],bigint,bigint,boolean) from public, anon, authenticated;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.waisen_tabellen_1223(p_ids text[], p_quellen jsonb, p_ab bigint, p_oben bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
-- 20261223647000 : les ids cités par une colonne candidate d'une table, avec la ligne qui les cite (table, fichier de la table, ctid).
-- Même recherche qu'avant : la colonne convertie en texte une fois par ligne, le pré-filtre, puis strpos ; la clé du fichier seule ne compte pas.
declare
  v_offen text[] := p_ids;  v_fund jsonb := '{}'::jsonb;  v_hier jsonb;  q record;
begin
  for q in select x.e ->> 't' as t, x.e -> 's' as s from jsonb_array_elements(p_quellen) x(e) loop
    exit when coalesce(cardinality(v_offen), 0) = 0;
    execute format(
      'select coalesce(jsonb_object_agg(h.id, jsonb_build_object(''art'', ''zeile'', ''ort'', %L, ''stelle'', h.stelle)), ''{}''::jsonb) from ('
      || 'select f.id, min(s.stelle) as stelle from (select s0.t, s0.stelle from (select v.t, x.tableoid::text || ''/'' || pg_relation_filenode(x.tableoid)::text || ''/'' || x.ctid::text as stelle '
      || 'from public.%I x cross join lateral (values %s) v(t) where v.t is not null%s offset 0) s0 where $2::text is null or s0.t ~ $2 offset 0) s '
      || 'cross join lateral (select f.id from unnest($1) f(id) where strpos(s.t, f.id) > 0 and s.t not in (''file:'' || f.id, ''demo:file:'' || f.id)) f group by f.id) h',
      q.t, q.t, (select string_agg(format('(x.%I::text || '''')', c.e ->> 0), ', ' order by c.o) from jsonb_array_elements(q.s) with ordinality c(e, o)),
      case when p_ab is not null then ' and $3 - (($3 - x.xmin::text::bigint) & 4294967295) >= $4' else '' end)
      into v_hier using v_offen, public.app_state_datei_muster(v_offen), p_oben, p_ab;
    if v_hier <> '{}'::jsonb then
      v_fund := v_fund || v_hier;
      v_offen := array(select x from unnest(v_offen) x where not (v_hier ? x));
    end if;
  end loop;
  return v_fund;
end;
$function$$c2neu$;
  revoke all on function public.waisen_tabellen_1223(text[],jsonb,bigint,bigint) from public, anon, authenticated;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.waisen_zeilen_1223(p_oben bigint)
 RETURNS text[]
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
-- 20261223647000 : les ids « zeile » dont la ligne d'hier est toujours là, au même endroit du même fichier, et pas réécrite.
declare v_da text[] := '{}';  v_hier text[];  r record;
begin
  for r in select g.ort from public.waisen_suche_1223 g where g.art = 'zeile' group by g.ort order by g.ort loop
    execute format('select coalesce(array_agg(g.id), ''{}'') from public.waisen_suche_1223 g join public.%I x on x.ctid = split_part(g.stelle, ''/'', 3)::tid '
      || 'and x.tableoid::text || ''/'' || pg_relation_filenode(x.tableoid)::text = split_part(g.stelle, ''/'', 1) || ''/'' || split_part(g.stelle, ''/'', 2) '
      || 'where g.art = ''zeile'' and g.ort = %L and $1 - (($1 - x.xmin::text::bigint) & 4294967295) < g.bis', r.ort, r.ort) into v_hier using p_oben;
    v_da := v_da || v_hier;
  end loop;
  return v_da;
end;
$function$$c2neu$;
  revoke all on function public.waisen_zeilen_1223(bigint) from public, anon, authenticated;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.waisen_ohne_fund_1223(p_ids text[])
 RETURNS text[]
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
-- 20261223647000 · C2-VITESSE-SERVEUR (23.12.2026) : parmi p_ids, les ids qu'aucune valeur d'app_state ni aucune colonne candidate ne cite.
-- Même réponse que la recherche entière d'avant. Ce qui change : waisen_suche_1223 garde, par id, ce que le dernier passage a vu et jusqu'où.
--   · « nirgends » : cité nulle part. Seules les lignes écrites DEPUIS peuvent le citer : on ne relit qu'elles.
--   · « wert » / « zeile » : cité à cet endroit. Tant que cette ligne n'a pas été réécrite, elle le cite toujours : rien à relire.
--   · id nouveau, ou endroit perdu : recherche entière, les sauvegardes (backup:*) en dernier.
-- « Écrite depuis » se lit au xmin de la ligne. La borne est le plus ancien xid encore en cours au DÉBUT du passage : tout ce qui est plus petit était
-- achevé, donc vu (une sous-transaction porte toujours un xid plus grand que sa mère). Un doute range la ligne parmi les nouvelles, jamais l'inverse.
-- Les colonnes lues, leurs types et les oid des tables entrent dans une empreinte : au moindre changement, tout est oublié et relu.
declare
  v_ids    text[] := array(select distinct x from unnest(p_ids) x where x is not null order by x);
  v_bis    bigint := pg_catalog.pg_snapshot_xmin(pg_catalog.pg_current_snapshot())::text::bigint;
  v_oben   bigint := pg_catalog.pg_snapshot_xmax(pg_catalog.pg_current_snapshot())::text::bigint + 1000000000;
  v_quellen jsonb;  v_abdruck text;  v_ab bigint;
  v_offen  text[];   -- encore sans référence trouvée
  v_voll   text[];   -- parmi eux, ceux sans « nirgends » d'hier : la recherche entière leur est due
  v_neu    jsonb;    -- { id : { art, ort, stelle } } trouvés à ce passage
  v_da     text[];
begin
  if cardinality(v_ids) = 0 then
    delete from public.waisen_suche_1223;
    return v_ids;
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('t', q.table_name, 'o', to_regclass(format('public.%I', q.table_name))::oid::bigint, 's', q.spalten) order by q.table_name), '[]'::jsonb)
    into v_quellen
    from (select c.table_name::text as table_name, jsonb_agg(distinct jsonb_build_array(c.column_name::text, c.udt_name::text)) as spalten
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
     group by c.table_name) q;
  v_abdruck := md5('app_state ' || 'public.app_state'::regclass::oid::text || ' ' || v_quellen::text);
  delete from public.waisen_suche_1223 g where g.abdruck <> v_abdruck or g.bis > v_bis or not (g.id = any (v_ids));
  select min(g.bis) into v_ab from public.waisen_suche_1223 g;

  -- 1. l'endroit d'hier : la même ligne, pas réécrite
  select coalesce(array_agg(g.id), '{}') into v_da
    from public.waisen_suche_1223 g join public.app_state a on a.key = g.ort
   where g.art = 'wert' and v_oben - ((v_oben - a.xmin::text::bigint) & 4294967295) < g.bis;
  v_da := v_da || public.waisen_zeilen_1223(v_oben);
  update public.waisen_suche_1223 g set bis = v_bis where g.id = any (v_da);
  v_offen := array(select x from unnest(v_ids) x where not (x = any (v_da)));

  -- 2. la valeur d'hier, réécrite depuis : elle le cite sans doute encore
  if cardinality(v_offen) > 0 then
    v_neu := public.waisen_werte_1223(v_offen, array(select distinct g.ort from public.waisen_suche_1223 g where g.art = 'wert' and g.id = any (v_offen)), null, null);
    perform public.waisen_merken_1223(v_neu, v_bis, v_abdruck);
    v_offen := array(select x from unnest(v_offen) x where not (v_neu ? x));
  end if;

  -- 3. ce qui a été écrit depuis le dernier passage, app_state puis tables, pour tous
  if v_ab is not null and cardinality(v_offen) > 0 then
    v_neu := public.waisen_werte_1223(v_offen, null, v_ab, v_oben);
    perform public.waisen_merken_1223(v_neu, v_bis, v_abdruck);
    v_offen := array(select x from unnest(v_offen) x where not (v_neu ? x));
    v_neu := public.waisen_tabellen_1223(v_offen, v_quellen, v_ab, v_oben);
    perform public.waisen_merken_1223(v_neu, v_bis, v_abdruck);
    v_offen := array(select x from unnest(v_offen) x where not (v_neu ? x));
  end if;

  -- 4. la recherche entière, pour ceux que le passage d'hier n'a pas cherchés partout
  v_voll := array(select x from unnest(v_offen) x where not exists (select 1 from public.waisen_suche_1223 g where g.id = x and g.art = 'nirgends'));
  if cardinality(v_voll) > 0 then
    v_neu := public.waisen_werte_1223(v_voll, null, null, null, false);
    perform public.waisen_merken_1223(v_neu, v_bis, v_abdruck);
    v_voll := array(select x from unnest(v_voll) x where not (v_neu ? x));  v_offen := array(select x from unnest(v_offen) x where not (v_neu ? x));
    v_neu := public.waisen_tabellen_1223(v_voll, v_quellen, null, null);
    perform public.waisen_merken_1223(v_neu, v_bis, v_abdruck);
    v_voll := array(select x from unnest(v_voll) x where not (v_neu ? x));  v_offen := array(select x from unnest(v_offen) x where not (v_neu ? x));
    v_neu := public.waisen_werte_1223(v_voll, null, null, null, true);
    perform public.waisen_merken_1223(v_neu, v_bis, v_abdruck);
    v_offen := array(select x from unnest(v_offen) x where not (v_neu ? x));
  end if;

  select coalesce(jsonb_object_agg(x, jsonb_build_object('art', 'nirgends')), '{}'::jsonb) into v_neu from unnest(v_offen) x;
  perform public.waisen_merken_1223(v_neu, v_bis, v_abdruck);
  return v_offen;
end;
$function$$c2neu$;
  revoke all on function public.waisen_ohne_fund_1223(text[]) from public, anon, authenticated;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.app_state_datei_waisen_berechnen()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_offen   text[];        -- ids (sans « file: ») encore sans référence trouvée
  v_quelle  record;
  v_owner   text;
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

  -- 20261223647000 (C2-VITESSE-SERVEUR) : la recherche des références (a. app_state ; b, c, d. les tables) se souvient d'un passage à l'autre
  v_offen := public.waisen_ohne_fund_1223(v_offen);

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
$function$$c2neu$;
end $c2$;
