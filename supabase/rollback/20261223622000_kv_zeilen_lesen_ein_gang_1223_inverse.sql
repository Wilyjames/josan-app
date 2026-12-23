-- INVERSE de 20261223622000 : les trois corps d'avant, au caractère ; la fonction interne neuve est retirée. Rejouable. Aucune donnée.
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
$function$;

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
                                    lateral (select public.kvl_teil(s, p_z, p_form -> 'o' -> (s ->> 'teil')) as w) x
                              where w is not null), '{}'::jsonb)
            end as x) b)
  end
$function$;

CREATE OR REPLACE FUNCTION public.kv_zeilen_domaene(p_key text)
 RETURNS kv_zeilen_domaenen
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  -- PERF 03.11.2026 : dieselbe Antwort wie « regexp_replace(key, '^demo:', '') ~ muster order by domaene
  -- limit 1 » — die wörtlichen Muster als Gleichheit, nur die übrigen als regulärer Ausdruck.
  with g as (select case when coalesce(p_key, '') like 'demo:%' then substr(p_key, 6) else coalesce(p_key, '') end as k)
  select d.* from public.kv_zeilen_domaenen d
   where d.domaene = (select min(x.domaene) from (
            select i.domaene from public.kv_zeilen_domaene_index i, g
             where i.art = 'exakt' and i.schluessel = g.k
            union all
            select i.domaene from public.kv_zeilen_domaene_index i, g
             where i.art = 'muster' and g.k ~ i.schluessel) x)
   limit 1;
$function$;

drop function if exists public.kv_zeilen_wert_1223(text, jsonb, jsonb);
