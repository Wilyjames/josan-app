-- =============================================================================
-- HOTFIX 24.11.2026 (ordre direct du propriétaire : le Lohnmanager ne peut pas remplir la DATEV-PNr d'une
-- fiche qui a une PIN — message rouge « Ein anderes Gerät war schneller »). LA PIN D'UNE FICHE NE SE CHANGE
-- QUE SOUS config.write.
-- =============================================================================
-- MESURÉ EN PROD (lecture seule, 24.11 ~14:30Z) : stammdaten_fichen_lesen rend `pin` à NULL à qui n'a pas
-- config.write ; sd_fiche_ablegen écrit `pin = excluded.pin` sans condition ; aucun trigger de `mitarbeiter`
-- ne protège la PIN. Une fiche écrite par un profil sans config.write ne porte donc pas la PIN et l'EFFAÇAIT —
-- le client ne l'empêchait que par accident (sa comparaison voyait pin:null ≠ absent et refusait tout).
--
-- LE GESTE : sans config.write, stammdaten_fiche_schreiben remplace la `pin` de la fiche reçue par celle de
-- la ligne (ou l'ôte si la ligne n'en a pas) avant sd_fiche_ablegen. Sous config.write : rien ne change.
-- Mêmes droits, même signature, mêmes refus. Le client (lohnsaetze.js fichenZuerst) ne compte plus une PIN
-- cachée (null) comme une différence.
--
-- ROLLBACK : supabase/rollback/20261124150000_fiche_pin_nur_config_write_inverse.sql (corps d'avant, mot pour mot).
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
  v_pin_recht boolean; v_alt_pin text;
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if not public.authorize('mitarbeiter.write') then
    raise exception 'Keine Berechtigung — Mitarbeiter-Stammdaten' using errcode = '42501';
  end if;
  v_pin_recht := public.authorize('config.write');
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
      -- HOTFIX 24.11 : la PIN ne se change que sous config.write ; sinon le serveur garde celle de la ligne.
      if not v_pin_recht then
        select m.pin into v_alt_pin from public.mitarbeiter m where m.source_key = v_ref;
        e := jsonb_set(e, '{fiche}', ((e -> 'fiche') - 'pin')
               || case when v_alt_pin is not null then jsonb_build_object('pin', v_alt_pin) else '{}'::jsonb end);
      end if;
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
