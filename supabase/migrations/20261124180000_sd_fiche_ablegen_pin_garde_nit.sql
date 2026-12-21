-- =============================================================================
-- 24.11.2026 — NIT M3 (1w0f) sur 20261124170000, sur ordre direct du propriétaire (« Corrige ») : dans
-- sd_fiche_ablegen, `f := f - 'pin'` passait AVANT le test `jsonb_typeof(f) <> 'object'` ; un appelant sans
-- config.write qui envoyait un scalaire recevait une exception au lieu de « return null ». Les deux lignes sont
-- échangées ; rien d'autre ne bouge (même garde, mêmes droits).
-- ROLLBACK : réappliquer supabase/migrations/20261124170000_sd_fiche_ablegen_pin_garde.sql (le corps d'avant).
-- =============================================================================
CREATE OR REPLACE FUNCTION public.sd_fiche_ablegen(f jsonb, p_quelle text DEFAULT 'migration'::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare ref_id text; genommen text[]; ausserdem jsonb; v_id uuid;
  -- HOTFIX 24.11 (20261124170000) : la PIN ne se change que sous config.write ; sans session (service_role,
  -- migrations, reprises) rien ne change.
  v_pin_recht boolean := auth.uid() is null or public.authorize('config.write');
begin
  if jsonb_typeof(f) <> 'object' then return null; end if;
  if not v_pin_recht then f := f - 'pin'; end if;   -- la PIN reçue d'un profil sans config.write ne compte pas (après le test d'objet : nit M3 1w0f)
  ref_id := public.sd_id(f);
  if coalesce(ref_id, '') = '' or btrim(coalesce(public.sd_text(f, 'name'), '')) = '' then return null; end if;

  genommen := array[]::text[];
  if public.sd_text(f, 'name')                is not null then genommen := array_append(genommen, 'name'); end if;
  if public.sd_text(f, 'tel')                 is not null then genommen := array_append(genommen, 'tel'); end if;
  if public.sd_text(f, 'email')               is not null then genommen := array_append(genommen, 'email'); end if;
  if public.sd_text(f, 'start')               is not null then genommen := array_append(genommen, 'start'); end if;
  if public.sd_objekt(f, 'geo')               is not null then genommen := array_append(genommen, 'geo'); end if;
  if public.sd_liste(f, 'funktionen')         is not null then genommen := array_append(genommen, 'funktionen'); end if;
  if public.sd_datum(f, 'eintritt')           is not null then genommen := array_append(genommen, 'eintritt'); end if;
  if public.sd_datum(f, 'austritt')           is not null then genommen := array_append(genommen, 'austritt'); end if;
  if public.sd_bool(f, 'aktiv')               is not null then genommen := array_append(genommen, 'aktiv'); end if;
  if public.sd_liste(f, 'gesperrteFunktionen') is not null then genommen := array_append(genommen, 'gesperrteFunktionen'); end if;
  if public.sd_text(f, 'personalnr')          is not null then genommen := array_append(genommen, 'personalnr'); end if;
  if public.sd_datum(f, 'geburtstag')         is not null then genommen := array_append(genommen, 'geburtstag'); end if;
  if public.sd_text(f, 'sprache')             is not null then genommen := array_append(genommen, 'sprache'); end if;
  if public.sd_text(f, 'vertrag')             is not null then genommen := array_append(genommen, 'vertrag'); end if;
  if public.sd_text(f, 'steuerklasse')        is not null then genommen := array_append(genommen, 'steuerklasse'); end if;
  if public.sd_text(f, 'notfallName')         is not null then genommen := array_append(genommen, 'notfallName'); end if;
  if public.sd_text(f, 'notfallTel')          is not null then genommen := array_append(genommen, 'notfallTel'); end if;
  if public.sd_zahl(f, 'urlaubTage')          is not null then genommen := array_append(genommen, 'urlaubTage'); end if;
  if public.sd_text(f, 'pin')                 is not null then genommen := array_append(genommen, 'pin'); end if;
  if public.sd_bool(f, 'setupOk')             is not null then genommen := array_append(genommen, 'setupOk'); end if;
  ausserdem := nullif((f - 'id') - genommen, '{}'::jsonb);

  insert into public.mitarbeiter as m
    (name, tel, email, start_adresse, geo, funktionen, eintritt, austritt, aktiv,
     gesperrte_funktionen, personalnr, geburtstag, sprache, vertrag, steuerklasse,
     notfall_name, notfall_tel, urlaub_tage, pin, setup_ok, weitere, getragene_felder,
     quelle, source_key)
  values
    (public.sd_text(f, 'name'), public.sd_text(f, 'tel'), public.sd_text(f, 'email'),
     public.sd_text(f, 'start'), public.sd_objekt(f, 'geo'),
     coalesce(public.sd_liste(f, 'funktionen'), '{}'),
     public.sd_datum(f, 'eintritt'), public.sd_datum(f, 'austritt'),
     coalesce(public.sd_bool(f, 'aktiv'), true),
     coalesce(public.sd_liste(f, 'gesperrteFunktionen'), '{}'),
     public.sd_text(f, 'personalnr'), public.sd_datum(f, 'geburtstag'),
     public.sd_text(f, 'sprache'), public.sd_text(f, 'vertrag'), public.sd_text(f, 'steuerklasse'),
     public.sd_text(f, 'notfallName'), public.sd_text(f, 'notfallTel'),
     public.sd_zahl(f, 'urlaubTage'), public.sd_text(f, 'pin'), public.sd_bool(f, 'setupOk'),
     ausserdem, genommen, coalesce(p_quelle, 'migration'), ref_id)
  on conflict (source_key) do update set
     name          = excluded.name,
     tel           = excluded.tel,
     email         = excluded.email,
     start_adresse = excluded.start_adresse,
     geo           = excluded.geo,
     -- Les colonnes not null à défaut ne prennent la fiche que si elle
     -- portait le champ ; sinon la ligne garde ce qu'elle avait.
     funktionen    = case when 'funktionen' = any(excluded.getragene_felder) then excluded.funktionen else m.funktionen end,
     aktiv         = case when 'aktiv' = any(excluded.getragene_felder) then excluded.aktiv else m.aktiv end,
     gesperrte_funktionen = case when 'gesperrteFunktionen' = any(excluded.getragene_felder) then excluded.gesperrte_funktionen else m.gesperrte_funktionen end,
     eintritt      = excluded.eintritt,
     austritt      = excluded.austritt,
     personalnr    = excluded.personalnr,
     geburtstag    = excluded.geburtstag,
     sprache       = excluded.sprache,
     vertrag       = excluded.vertrag,
     steuerklasse  = excluded.steuerklasse,
     notfall_name  = excluded.notfall_name,
     notfall_tel   = excluded.notfall_tel,
     urlaub_tage   = excluded.urlaub_tage,
     pin           = case when v_pin_recht then excluded.pin else m.pin end,
     setup_ok      = excluded.setup_ok,
     weitere       = excluded.weitere,
     getragene_felder = case when v_pin_recht then excluded.getragene_felder
                        else array_remove(excluded.getragene_felder, 'pin') || case when m.pin is not null then array['pin'] else '{}'::text[] end end,
     -- Une fiche vivante dans le bloc est vivante : une ligne éteinte
     -- (corbeille) qui la retrouve se rallume.
     deleted_at    = null,
     updated_at    = now()
  returning m.id into v_id;
  return v_id;
end $function$;
