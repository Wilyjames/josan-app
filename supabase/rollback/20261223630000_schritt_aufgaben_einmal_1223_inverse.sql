-- INVERSE de 20261223630000 : la fonction reprend son corps d'avant, au caractère. Rejouable. Aucune donnée.
do $srv2$
declare
  v text := (select replace(p.prosrc, E'\r', '') from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.zwilling_schritt_aufgaben(text,integer)'));
begin
  if position('SRV2 20261223630000' in coalesce(v, '')) = 0 then return; end if;
  execute $srv2alt$CREATE OR REPLACE FUNCTION public.zwilling_schritt_aufgaben(p_modell text, p_tage integer)
 RETURNS TABLE(nr integer, erstellt timestamp with time zone, erledigt timestamp with time zone, storniert boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_roh text;
  v_todos jsonb;
begin
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then v_todos := null;
  end;
  if jsonb_typeof(v_todos) is distinct from 'array' then return; end if;
  return query
    select (substring(t ->> 'id' from ':folge_([1-8])$'))::int,
           (t ->> 'createdAt')::timestamptz,
           case when t ->> 'status' in ('erledigt', 'geprueft') and coalesce(t ->> 'erledigtAm', '') ~ '^\d{4}-' then (t ->> 'erledigtAm')::timestamptz end,
           coalesce(t ->> 'status', '') in ('storniert', 'verworfen')
      from jsonb_array_elements(v_todos) t
     where jsonb_typeof(t) = 'object'
       and coalesce(t ->> 'id', '') like ('kette:funktion\_folge:' || p_modell || ':%')
       and coalesce(t ->> 'id', '') ~ ':folge_[1-8]$'
       and coalesce(t ->> 'createdAt', '') ~ '^\d{4}-\d{2}-\d{2}'
       and (t ->> 'createdAt')::timestamptz >= now() - make_interval(days => p_tage);
end;
$function$$srv2alt$;
end
$srv2$;
