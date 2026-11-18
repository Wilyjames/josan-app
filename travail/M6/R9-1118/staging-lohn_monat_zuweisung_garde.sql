CREATE OR REPLACE FUNCTION public.lohn_monat_zuweisung_garde()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_claims text;
  v_datum  date;
  v_monat  text;
begin
  if not public.lohn_monat_zu_conf2_ds_an() then return new; end if;
  if pg_trigger_depth() > 1 then return new; end if;   -- écriture induite (autre déclencheur, cascade)
  v_claims := coalesce(current_setting('request.jwt.claims', true), '');
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if tg_op = 'UPDATE' then
    if (new.status, new.bestaetigte_version, new.antwort_am, new.ablehnungsgrund, new.quelle, new.whatsapp_validiert_von, new.schicht_id)
       is not distinct from
       (old.status, old.bestaetigte_version, old.antwort_am, old.ablehnungsgrund, old.quelle, old.whatsapp_validiert_von, old.schicht_id) then
      return new;                                           -- aucune Bestätigung ne change : pas jugé
    end if;
  elsif new.status = 'offen' and new.bestaetigte_version is null and new.antwort_am is null then
    return new;                                             -- INSERT sans réponse : affaire du plan, pas de la paie
  end if;
  for v_datum in
    select s.datum from public.schichten s
     where s.id = new.schicht_id or (tg_op = 'UPDATE' and s.id = old.schicht_id)
  loop
    continue when v_datum is null;
    v_monat := to_char(v_datum, 'YYYY-MM');
    if public.lohnmonat_geschlossen(v_monat, '') then
      raise exception 'Monat % ist abgeschlossen — zuerst den Monat wieder öffnen', v_monat
        using errcode = '42501';
    end if;
  end loop;
  return new;
end;
$function$
