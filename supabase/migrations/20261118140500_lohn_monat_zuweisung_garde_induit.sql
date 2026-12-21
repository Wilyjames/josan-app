-- =============================================================================
-- LOHN 18.11.2026 — garde de mois clos sur zuweisungen : l'écriture INDUITE est jugée aussi (R-a, M3).
-- =============================================================================
-- CAUSE : 20261118140000 (lohn_monat_zuweisung_garde, déclencheur trg_17_lohn_monat_zuweisung) laissait
--  passer toute écriture induite (« if pg_trigger_depth() > 1 then return new »). Une absence approuvée
--  (presence_genehmigt_pruefen, déclencheur de presence) passe ainsi une Schicht VERTE d'un mois clos en
--  « pendeln » sous les claims d'un compte : une Bestätigung change dans un mois de paie fermé.
-- WAS : la même fonction, SANS ce passe-droit (create or replace ; corps de 20261118140000 moins une
--  ligne). 20261118140000 reste octet pour octet celle de 69043e5814. Le déclencheur ne change pas.
--   · l'absence approuvée sur un jour d'un mois clos → 42501, le mois nommé ;
--   · la version de Schicht induite (aktuelle_schicht_version) ne touche aucune colonne de
--     Bestätigung et passe ; une cascade ON DELETE n'est pas un UPDATE ;
--   · un changement de schicht_id est jugé sur la NOUVELLE et l'ANCIENNE Schicht (R-c).
-- INTERRUPTEUR : le même, app_config.read_from["lohn:monat_zu_conf2_durchfuehrung_1118"] = "an" ;
--  absent / autre = AUS = aujourd'hui, au caractère près (la fonction rend `new` avant toute lecture).
-- AUCUN DELETE, aucune donnée touchée, aucun droit retiré. REJOUABLE.
-- ROLLBACK : rejouer la fonction public.lohn_monat_zuweisung_garde() de 20261118140000 (create or replace).
-- Banc : src/__tests__/lohn-1117/monat-zu-zuweisung-rpc-pglite.test.js (R-a, R-c).
-- =============================================================================

create or replace function public.lohn_monat_zuweisung_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text;
  v_datum  date;
  v_monat  text;
begin
  if not public.lohn_monat_zu_conf2_ds_an() then return new; end if;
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
$$;
revoke all on function public.lohn_monat_zuweisung_garde() from public, anon, authenticated;
