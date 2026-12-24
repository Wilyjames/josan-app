-- =============================================================================
-- INVERSE de 20261224001000_ln_mail_aus_koepfen_1224 : le texte d'avant, exact.
-- =============================================================================
do $do$
declare v_md text;
begin
  if to_regprocedure('public.ln_mail_lns(date,date)') is null then raise notice '1224001000 : ln_mail_lns fehlt, nichts zu tun'; return; end if;
  v_md := md5(replace(pg_get_functiondef('public.ln_mail_lns(date,date)'::regprocedure), E'\r', ''));
  if v_md = 'caa6cb11ffe7c6bd25749dea54560754' then return; end if;
  if v_md <> '4cea17a836d43a1ddbb92a8df01a8769' then raise warning '1224001000 : ln_mail_lns ist nicht die erwartete (%), sie bleibt, wie sie ist', v_md; return; end if;
  execute $neu$CREATE OR REPLACE FUNCTION public.ln_mail_lns(p_von date, p_bis date)
 RETURNS TABLE(dok_id text, wurzel text, version integer, vorlage text, anr text, baustelle text, tag date, nummer text, freigegeben boolean, datei_id text, zustand text, projekt text, variante text)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_docs jsonb;
begin
  begin
    select a.value::jsonb into v_docs from public.app_state a where a.key = 'state:dokumente';
  exception when others then
    v_docs := null;
  end;
  if v_docs is null or jsonb_typeof(v_docs) <> 'array' then return; end if;
  return query
  with d as (
    select e, o from jsonb_array_elements(v_docs) with ordinality x(e, o)
     where jsonb_typeof(e) = 'object' and coalesce(e ->> 'vorlage', '') like 'LNW-%' and e ->> 'vorlage' <> 'LNW-PAPIER'
       and coalesce(e ->> 'id', '') <> ''
  ), k as (
    select e ->> 'id' as dok_id,
           coalesce(nullif(e ->> 'wurzel', ''), e ->> 'id') as wurzel,
           greatest(1, coalesce(case when jsonb_typeof(e -> 'version') = 'number' then (e ->> 'version')::numeric::int end, 1)) as version,
           e ->> 'vorlage' as vorlage, e ->> 'anr' as anr, e ->> 'baustelle' as baustelle,
           case when coalesce(e #>> '{zeitraum,von}', '') ~ '^\d{4}-\d{2}-\d{2}' then left(e #>> '{zeitraum,von}', 10)::date end as tag,
           coalesce(nullif(e ->> 'lnNummer', ''), nullif(e #>> '{felder,lnNr,wert}', '')) as nummer,
           e ->> 'zustand' as zustand, nullif(e ->> 'lnProjekt', '') as projekt, nullif(e ->> 'variante', '') as variante, e
      from d
  ), f as (
    select k.*,
           (select x ->> 'art' from jsonb_array_elements(case when jsonb_typeof(k.e -> 'entscheidungen') = 'array' then k.e -> 'entscheidungen' else '[]' end)
                    with ordinality a(x, o)
             where jsonb_typeof(x) = 'object' and (x ->> 'art') in ('freigabe', 'freigabe_zurueckgenommen')
               and btrim(coalesce(x ->> 'am', '')) <> '' and btrim(coalesce(x ->> 'von', '')) <> ''
               and jsonb_typeof(x -> 'version') = 'number' and (x ->> 'version')::numeric = k.version
             order by o desc limit 1) as letzte,
           (select x #>> '{nachher,dateiId}' from jsonb_array_elements(case when jsonb_typeof(k.e -> 'entscheidungen') = 'array' then k.e -> 'entscheidungen' else '[]' end)
                    with ordinality a(x, o)
             where jsonb_typeof(x) = 'object' and (x ->> 'art') = 'freigabe'
               and jsonb_typeof(x -> 'version') = 'number' and (x ->> 'version')::numeric = k.version
             order by o desc limit 1) as fdatei
      from k
  )
  select f.dok_id, f.wurzel, f.version, f.vorlage, f.anr, f.baustelle, f.tag,
         case when f.nummer ~ '^[A-Z]-[0-9]{4}-[0-9]{4,}$' then f.nummer end,
         (coalesce(f.letzte, '') = 'freigabe'
           and coalesce(f.zustand, '') not in ('abgelehnt', 'archiviert')
           and coalesce(f.fdatei, '') ~ '^[A-Za-z0-9_-]{1,120}$'
           and not exists (select 1 from f g where g.wurzel = f.wurzel and g.version > f.version)) as freigegeben,
         case when coalesce(f.letzte, '') = 'freigabe' and coalesce(f.fdatei, '') ~ '^[A-Za-z0-9_-]{1,120}$' then f.fdatei end,
         f.zustand, f.projekt, f.variante
    from f
   where f.tag is not null and f.tag between p_von and p_bis;
end;
$function$
$neu$;
end
$do$;
