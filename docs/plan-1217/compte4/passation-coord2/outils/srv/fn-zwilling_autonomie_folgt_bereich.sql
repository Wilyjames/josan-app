CREATE OR REPLACE FUNCTION public.zwilling_autonomie_folgt_bereich(p_id text, p_grund text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  ich uuid;
  v_alt int;
  v_neu int;
begin
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt die Selbstständigkeit ein' using errcode = '42501';
  end if;
  if not exists (select 1 from public.zwilling_katalog where id = p_id) then raise exception 'Ungültige Aktion' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended('zwilling_aussetzen_1222:' || p_id, 0));
  v_alt := public.zwilling_autonomie_stufe(p_id);
  if not exists (select 1 from public.zwilling_autonomie where katalog_id = p_id) then
    return jsonb_build_object('id', p_id, 'stufe', v_alt, 'vorher', v_alt, 'wie_bereich', true);
  end if;
  delete from public.zwilling_autonomie where katalog_id = p_id;   -- le réglage propre ; son histoire reste dans zwilling_regler_verlauf
  update public.zwilling_stufe5 set aktiv = false where katalog_id = p_id and aktiv;
  v_neu := public.zwilling_autonomie_stufe(p_id);
  if v_neu > 2 and v_neu > v_alt and v_neu > (public.zwilling_autonomie_verlauf(p_id) ->> 'erlaubt')::int and not public.zwilling_autopilot_tx() then
    raise exception 'Noch zu wenig gemessener Verlauf' using errcode = '23P01';
  end if;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', p_id, jsonb_build_object('stufe', v_alt), jsonb_build_object('stufe', v_neu, 'wie_bereich', true),
          left(nullif(btrim(coalesce(p_grund, '')), ''), 300), ich, 'chefin');
  return jsonb_build_object('id', p_id, 'stufe', v_neu, 'vorher', v_alt, 'wie_bereich', true);
end;
$function$
;
