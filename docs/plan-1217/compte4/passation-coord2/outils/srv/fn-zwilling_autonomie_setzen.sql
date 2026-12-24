CREATE OR REPLACE FUNCTION public.zwilling_autonomie_setzen(p_id text, p_stufe integer, p_grund text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  ich uuid;
  v_alt int;
  v_grenze int;
  v_erlaubt int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
  ich := public.zwilling_regler_garde();
  if public.planspiel_tief_zu(ich) then
    raise exception 'Nur die Geschäftsführung stellt die Selbstständigkeit ein' using errcode = '42501';
  end if;
  if not exists (select 1 from public.zwilling_katalog where id = p_id) or p_stufe is null or p_stufe < 1 or p_stufe > 5 then
    raise exception 'Ungültige Stufe' using errcode = '22023';
  end if;
  if p_stufe = 5 then
    if not public.zwilling_stufe5_an() then raise exception 'Stufe 5 gibt es noch nicht' using errcode = '0A000'; end if;
    return public.zwilling_stufe5_setzen(p_id, null, null, p_grund);
  end if;
  v_alt := public.zwilling_autonomie_stufe(p_id);
  v_grenze := public.zwilling_autonomie_grenze(p_id);
  if p_stufe > v_grenze then raise exception 'Über der Grenze dieser Zeile' using errcode = '23514'; end if;
  v_erlaubt := (public.zwilling_autonomie_verlauf(p_id) ->> 'erlaubt')::int;
  if p_stufe > 2 and p_stufe > v_alt and p_stufe > v_erlaubt and not public.zwilling_autopilot_tx() then   -- AUTO-1214 : option B
    raise exception 'Noch zu wenig gemessener Verlauf' using errcode = '23P01';
  end if;
  insert into public.zwilling_autonomie (katalog_id, stufe, geaendert_am, geaendert_von) values (p_id, p_stufe, now(), ich)
  on conflict (katalog_id) do update set stufe = excluded.stufe, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
  update public.zwilling_stufe5 set aktiv = false where katalog_id = p_id and aktiv;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', p_id, jsonb_build_object('stufe', v_alt), jsonb_build_object('stufe', p_stufe), nullif(btrim(coalesce(p_grund, '')), ''), ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'));
  return jsonb_build_object('id', p_id, 'stufe', p_stufe, 'vorher', v_alt, 'grenze', v_grenze);
end;
$function$
;
