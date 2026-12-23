-- =============================================================================
-- 20261223630000 · SRV2-SCHNELL (23.12.2026, compte 4, ordre du Chef C.2) — LES TÂCHES DES ABLÄUFE DÉCODÉES UNE FOIS PAR REQUÊTE.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUN CHIFFRE NE CHANGE : la lecture finale (filtre, dates, statuts) est reprise MOT POUR MOT.
--
-- CONSTAT (PostgreSQL 17.6, 1 500 tâches inventées) : zwilling_regler_lesen appelle zwilling_schritt_aufgaben pour chacun des 53 Abläufe ; à chaque fois
--   toute la liste state:koordination est décodée : 171 ms sur 216.
-- CORRECTIF : la liste est décodée une fois par instruction ; la copie, réduite aux tâches d'Abläufe, vaut pour CETTE version de la ligne
--   (ctid + xmin) et cette instruction, et disparaît avec la transaction. Même méthode que aktuelle_rollen.
-- CE QUI NE CHANGE PAS : signature, type, STABLE, SECURITY DEFINER, search_path vide, droits (service_role seul), aucune donnée.
-- GARDE : un corps inattendu (md5) est laissé tel quel, avec un avertissement.
-- ROLLBACK : supabase/rollback/20261223630000_schritt_aufgaben_einmal_1223_inverse.sql
-- BANC : src/__tests__/srv2-schnell-1223/schritt-aufgaben-pglite.test.js
-- =============================================================================
do $srv2$
declare
  v text := (select replace(p.prosrc, E'\r', '') from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.zwilling_schritt_aufgaben(text,integer)'));
begin
  if position('SRV2 20261223630000' in coalesce(v, '')) > 0 then return; end if;   -- déjà posée
  if md5(coalesce(v, '')) <> '9ec022351b05f3f2b2eed76a551c9f4f' then
    raise warning 'SRV2 20261223630000 : zwilling_schritt_aufgaben n''est pas le corps attendu (md5 %), laissée telle quelle', md5(v);
    return;
  end if;
  execute $srv2neu$CREATE OR REPLACE FUNCTION public.zwilling_schritt_aufgaben(p_modell text, p_tage integer)
 RETURNS TABLE(nr integer, erstellt timestamp with time zone, erledigt timestamp with time zone, storniert boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare   -- SRV2 20261223630000
  v_todos jsonb;
  v_marke text;   -- quelle version de la ligne : ctid + xmin (toute écriture, même dans cette transaction, en fait une autre)
  v_m text := coalesce(current_setting('josan.schritt_todos_1223', true), '');
begin
  -- SRV2 1223 : state:koordination est décodée UNE fois par instruction ; seules les tâches d'un Ablauf sont gardées, avec les quatre champs lus
  --   ci-dessous (hier : la liste entière décodée à chaque Ablauf, 53 fois par ouverture de la Steuerung)
  select a.ctid::text || a.xmin::text into v_marke from public.app_state a where a.key = 'state:koordination';
  v_marke := statement_timestamp()::text || '|' || coalesce(v_marke, '-');
  if split_part(v_m, '#', 1) = v_marke then
    v_todos := nullif(substr(v_m, strpos(v_m, '#') + 1), '')::jsonb;
  else
    begin
      select case when coalesce(a.value, '') = '' then '[]'::jsonb else (a.value::jsonb) -> 'todos' end into v_todos
        from public.app_state a where a.key = 'state:koordination';
    exception when others then v_todos := null;
    end;
    if jsonb_typeof(v_todos) = 'array' then
      select coalesce(jsonb_agg(jsonb_build_object('id', e.t -> 'id', 'createdAt', e.t -> 'createdAt', 'status', e.t -> 'status', 'erledigtAm', e.t -> 'erledigtAm') order by e.o), '[]'::jsonb)
        into v_todos from jsonb_array_elements(v_todos) with ordinality e(t, o)
       where jsonb_typeof(e.t) = 'object' and coalesce(e.t ->> 'id', '') like 'kette:funktion\_folge:%';
    else v_todos := null;
    end if;
    perform set_config('josan.schritt_todos_1223', v_marke || '#' || coalesce(v_todos::text, ''), true);
  end if;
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
$function$$srv2neu$;
end
$srv2$;
