-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261124150000_fiche_pin_nur_config_write.sql (HOTFIX 24.11, M8).
-- JAMAIS posé d'office. Remet stammdaten_fiche_schreiben(jsonb) au corps relu en prod le 24.11
-- (pg_get_functiondef), mot pour mot : la PIN reçue s'écrit telle quelle, quel que soit le droit de l'appelant.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.stammdaten_fiche_schreiben(p_liste jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  e jsonb; v_ref text; v_ist bigint; v_da boolean; v_erw bigint; v_id uuid;
  v_raus jsonb := '[]'::jsonb;
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if not public.authorize('mitarbeiter.write') then
    raise exception 'Keine Berechtigung — Mitarbeiter-Stammdaten' using errcode = '42501';
  end if;
  if p_liste is null or jsonb_typeof(p_liste) <> 'array' then
    raise exception 'Liste fehlt' using errcode = '22023';
  end if;

  for e in select value from jsonb_array_elements(p_liste) loop
    v_ref := case when e ? 'fiche' then public.sd_id(e -> 'fiche') else e ->> 'ref' end;
    if coalesce(v_ref, '') = '' then
      raise exception 'Fiche ohne id' using errcode = '22023';
    end if;
    select m.fiche_version into v_ist from public.mitarbeiter m where m.source_key = v_ref for update;
    v_da := found;
    v_erw := case when jsonb_typeof(e -> 'version') = 'number' then (e ->> 'version')::bigint end;
    if v_da and (v_erw is null or v_erw <> v_ist) then
      raise exception 'fiche_geaendert' using errcode = 'PT409', detail = v_ref;
    end if;
    if e ? 'fiche' then
      v_id := public.sd_fiche_ablegen(e -> 'fiche', 'app');
    else
      v_id := public.sd_austritt_ablegen(v_ref, e -> 'austritt');
    end if;
    if v_id is null then
      raise exception 'Fiche ohne Namen' using errcode = '22023', detail = v_ref;
    end if;
    select m.fiche_version into v_ist from public.mitarbeiter m where m.id = v_id;
    v_raus := v_raus || jsonb_build_array(jsonb_build_object('ref', v_ref, 'version', v_ist, 'id', v_id));
  end loop;
  return jsonb_build_object('ok', true, 'fichen', v_raus);
end $function$;
