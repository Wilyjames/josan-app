-- RETOUR de 20261223641000 : la fonction d'avant.
CREATE OR REPLACE FUNCTION public.app_state_ma_plan_sicht(p_w jsonb, p_id text, p_name text)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_b      jsonb;
  v_bi     int;
  v_tage   int[];
  v_blocks jsonb := '[]'::jsonb;
  v_einzel jsonb;
  v_kopie  int[];   -- plan-mineurs 07.11 : jours où SEULE sa copie envoyée le porte (retiré après l'envoi)
begin
  if jsonb_typeof(p_w) is distinct from 'object' or jsonb_typeof(p_w -> 'blocks') is distinct from 'array' then
    return p_w;
  end if;
  for v_b, v_bi in select x.b, (x.nr - 1)::int from jsonb_array_elements(p_w -> 'blocks') with ordinality x(b, nr) loop
    v_einzel := jsonb_build_object('blocks', jsonb_build_array(v_b));
    select coalesce(array_agg(distinct z.d), '{}') into v_tage
      from public.app_state_ma_woche_zellen(v_einzel) z
     where (p_id is not null and z.maid = p_id)
        or (p_name is not null and public.app_state_ma_namensschluessel(z.name) = p_name);
    -- plan-mineurs 07.11 : la copie envoyée (index 17 du jour, même sid à l'index 13)
    -- garde le jour visible pour l'homme retiré après l'envoi, jusqu'au renvoi.
    v_kopie := '{}';
    if p_name is not null then
      select coalesce(array_agg((y.n - 1)::int), '{}') into v_kopie
        from jsonb_array_elements(case when jsonb_typeof(v_b -> 'd') = 'array' then v_b -> 'd' else '[]'::jsonb end)
             with ordinality y(x, n)
       where jsonb_typeof(y.x) = 'array' and jsonb_typeof(y.x -> 17) = 'object'
         and jsonb_typeof(y.x -> 17 -> p_name) = 'object'
         and coalesce(y.x -> 17 -> p_name ->> 's', '') <> ''
         and y.x -> 17 -> p_name ->> 's' = coalesce(y.x ->> 13, '')
         and not ((y.n - 1)::int = any (v_tage));
    end if;
    if cardinality(v_tage) = 0 and cardinality(v_kopie) = 0 then
      v_blocks := v_blocks || jsonb_build_array(jsonb_build_object(
        'a', '', 'rn', '', 't', '["","","","","","",""]'::jsonb, 'd', '[]'::jsonb, 'p', '[]'::jsonb, 'm', '[]'::jsonb));
      continue;
    end if;
    v_blocks := v_blocks || jsonb_build_array(v_b || jsonb_build_object(
      't', (select coalesce(jsonb_agg(case when (y.n - 1)::int = any (v_tage || v_kopie) then y.x else '""'::jsonb end order by y.n), '[]'::jsonb)
              from jsonb_array_elements(case when jsonb_typeof(v_b -> 't') = 'array' then v_b -> 't' else '[]'::jsonb end)
                   with ordinality y(x, n)),
      -- m2 (C.aud-plan v6km) : l'index 17 ne garde que SA copie — ni collègue, ni ex-collègue.
      'd', (select coalesce(jsonb_agg(case when (y.n - 1)::int = any (v_tage || v_kopie)
                                           then public.app_state_ma_tag_kopie_eigen(y.x, p_name)
                                           else 'null'::jsonb end order by y.n), '[]'::jsonb)
              from jsonb_array_elements(case when jsonb_typeof(v_b -> 'd') = 'array' then v_b -> 'd' else '[]'::jsonb end)
                   with ordinality y(x, n)),
      -- Kollegen derselben Schicht : funktion, gemeldet, abgerechnet, auto, maId,
      -- abMaId, zweitfunktion (Index 0–6) ; die Lettre-Surcharge (7) nicht.
      'p', (select coalesce(jsonb_agg(
                     (select coalesce(jsonb_agg(case when (w.n - 1)::int = any (v_tage) and jsonb_typeof(w.c) = 'array'
                                                     then (select coalesce(jsonb_agg(q.e order by q.i), '[]'::jsonb)
                                                             from jsonb_array_elements(w.c) with ordinality q(e, i) where q.i <= 7)
                                                     else 'null'::jsonb end order by w.n), '[]'::jsonb)
                        from jsonb_array_elements(case when jsonb_typeof(v.r) = 'array' then v.r else '[]'::jsonb end)
                             with ordinality w(c, n))
                     order by v.n), '[]'::jsonb)
              from jsonb_array_elements(case when jsonb_typeof(v_b -> 'p') = 'array' then v_b -> 'p' else '[]'::jsonb end)
                   with ordinality v(r, n)))
      -- plan-mineurs ① : un Kasten où seule sa copie le porte ne montre pas son matériel.
      || case when cardinality(v_tage) = 0 then jsonb_build_object('m', '[]'::jsonb) else '{}'::jsonb end);
  end loop;
  return p_w || jsonb_build_object('blocks', v_blocks);
end;
$function$;
