CREATE OR REPLACE FUNCTION public.zwilling_stufe5_setzen(p_id text, p_min numeric, p_max numeric, p_grund text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  ich uuid;
  s jsonb;
  c public.zwilling_stufe5%rowtype;
  v_alt int;
  v_min numeric;
  v_max numeric;
  v_kappe numeric;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
  ich := public.zwilling_regler_garde();
  if public.planspiel_tief_zu(ich) then
    raise exception 'Nur die Geschäftsführung stellt die Selbstständigkeit ein' using errcode = '42501';
  end if;
  if not public.zwilling_stufe5_an() then raise exception 'Stufe 5 ist ausgeschaltet' using errcode = '55000'; end if;
  if p_id is null or not exists (select 1 from public.zwilling_katalog where id = p_id) then
    raise exception 'Ungültige Zeile' using errcode = '22023';
  end if;
  s := public.zwilling_stufe5_schwelle(p_id);
  if s is null then
    raise exception 'Diese Zeile hat keine einstellbare Schwelle — Stufe 5 gibt es hier nicht' using errcode = '23514';
  end if;
  select * into c from public.zwilling_stufe5 where katalog_id = p_id for update;
  v_min := coalesce(p_min, c.minimum);
  v_max := coalesce(p_max, c.maximum);
  v_kappe := case s ->> 'einheit' when 'stunden' then 720 else 90 end;
  if v_min is null or v_max is null then
    raise exception 'Für Stufe 5 zuerst die Grenzen festlegen' using errcode = '22023';
  end if;
  if v_min < 1 or v_max > v_kappe or v_min > v_max or v_min <> trunc(v_min) or v_max <> trunc(v_max) then
    raise exception 'Ungültige Grenzen' using errcode = '22023';
  end if;
  v_alt := public.zwilling_autonomie_stufe(p_id);
  if v_alt < 5 then
    if coalesce((select a.stufe from public.zwilling_autonomie a where a.katalog_id = p_id), 0) <> 4 or v_alt <> 4 then
      raise exception 'Erst Stufe 4 halten' using errcode = '23514';
    end if;
    if (public.zwilling_autonomie_verlauf(p_id) ->> 'erlaubt')::int < 4 then
      raise exception 'Noch zu wenig gemessener Verlauf' using errcode = '23P01';
    end if;
  end if;
  insert into public.zwilling_stufe5 (katalog_id, art, element, einheit, minimum, maximum, aktiv, gesetzt_am, gesetzt_von)
  values (p_id, s ->> 'art', s ->> 'element', s ->> 'einheit', v_min, v_max, true, now(), ich)
  on conflict (katalog_id) do update set art = excluded.art, element = excluded.element, einheit = excluded.einheit,
    minimum = excluded.minimum, maximum = excluded.maximum, aktiv = true, gesetzt_am = excluded.gesetzt_am, gesetzt_von = excluded.gesetzt_von;
  insert into public.zwilling_autonomie (katalog_id, stufe, geaendert_am, geaendert_von) values (p_id, 5, now(), ich)
  on conflict (katalog_id) do update set stufe = 5, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', p_id,
          jsonb_build_object('stufe', v_alt) || case when c.katalog_id is not null and c.aktiv then jsonb_build_object('min', c.minimum, 'max', c.maximum) else '{}'::jsonb end,
          jsonb_build_object('stufe', 5, 'min', v_min, 'max', v_max, 'einheit', s ->> 'einheit', 'schwelle', (s ->> 'art') || ':' || (s ->> 'element')),
          nullif(btrim(coalesce(p_grund, '')), ''), ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'));
  return jsonb_build_object('id', p_id, 'stufe', 5, 'vorher', v_alt, 'grenze', 5, 'min', v_min, 'max', v_max, 'einheit', s ->> 'einheit');
end;
$function$
;
