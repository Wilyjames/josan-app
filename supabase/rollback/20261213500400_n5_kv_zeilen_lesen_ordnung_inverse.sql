-- INVERSE de 20261213500400_n5_kv_zeilen_lesen_ordnung (Z1, lot N5, 13.12.2026) : le corps d'avant de
-- kv_zeilen_lesen(text[]) (md5 b56abf81…), tel que pg_get_functiondef le rend. create or replace garde les droits.
-- N'efface rien.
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
      select coalesce(jsonb_agg(z.daten order by coalesce(p.n, 2147483647), z.eintrag_id collate "C"), '[]'::jsonb)::text
        into value
        from public.kv_zeilen z
        left join (select t.v, t.n
                     from jsonb_array_elements_text(
                            case when jsonb_typeof(f.form -> 'o' -> (v_dom.spec -> 0 ->> 'teil')) = 'array'
                                 then f.form -> 'o' -> (v_dom.spec -> 0 ->> 'teil') else '[]'::jsonb end)
                          with ordinality t(v, n)) p on p.v = z.eintrag_id
       where z.schluessel = k and z.daten is not null and coalesce(z.teil, '') = v_t;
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
