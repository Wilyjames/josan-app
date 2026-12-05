-- =============================================================================
-- 20261205100940_material_miete_ziel_lot3 · AUDIT GLOCKE (M12, lot 3, 05.12.2026) — D9 : la cloche Mietmaterial ouvre le Bereich Mietmaterial.
-- =============================================================================
-- CONSTAT : _mat_miete_soll (20261204200130:93) pose ziel {"view":"material"} : la cloche ouvre le module Material sur son
--  onglet par défaut, pas le Bereich « Mietmaterial ».
-- CE QUE POSE CETTE MIGRATION : sous la clé, ziel {"view":"material","matSeg":"miete"} ; le client (material/matZiel.js, MaterialModulKopf) bascule l'onglet. Ids, textes, priorités, destinataires : inchangés.
--  Corps de base repris À L'OCTET ; seuls s'ajoutent des lignes gardées par read_from["fuhrpark:glocke_lot3_1205"] = "an"
--  (clé NEUVE, AUS à la pose).
-- CLÉ AUS : la fonction d'hier, résultat compris, à l'octet.
-- CE QU'ELLE NE FAIT PAS : aucun DELETE ; aucun droit nouveau ; aucune donnée de paie ; aucun objet de 20261205100700 ni de
--  20261205100800 ; jobs pg_cron intouchés.
-- DROITS : réémis à l'identique. Rejouable.
-- CORPS DE BASE ATTENDU (md5(prosrc)) : _mat_miete_soll 89baf11b23ed233bf384d6603bf977c0 (20261204200130).
-- CORPS POSÉ : _mat_miete_soll 549699d02adc182082270080d2714c45.
-- INVERSE : supabase/rollback/20261205100940_material_miete_ziel_lot3_inverse.sql (refuse 55000 sous la clé AN).
-- Banc : src/__tests__/m12-audit-glocke-1205/lot3-serveur-pglite.test.js
-- =============================================================================

create or replace function public._mat_miete_soll(p_m jsonb, p_jetzt timestamptz default now())
returns table (o_fakt text, o_stufe text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  m        jsonb;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_id     text;
  v_plan   text;
  v_ist    text;
  v_bis    date;
  v_tage   int;
  v_bez    text;
  v_bs     text;
  v_dat    text;
  v_liste  jsonb := case when jsonb_typeof(p_m -> 'miete') = 'array' then p_m -> 'miete' else '[]'::jsonb end;
  v_l3     boolean := coalesce((select c.value ->> 'fuhrpark:glocke_lot3_1205' = 'an' from public.app_config c where c.key = 'read_from'), false);   -- M12 lot 3 · D9
begin
  for m in select x from jsonb_array_elements(v_liste) x where jsonb_typeof(x) = 'object' loop
    -- ouverte : ni rendue (rueckgabeIst lisible, ou status « zurueckgegeben »), ni archivée (archiv.art)
    v_ist := btrim(public._mat_js_s(m -> 'rueckgabeIst'));
    if v_ist ~ '^\d{4}-\d{2}-\d{2}$' and left(v_ist, 4)::int >= 1000 then
      begin
        continue when to_char(to_date(v_ist, 'YYYY-MM-DD'), 'YYYY-MM-DD') = v_ist;   -- mieteTag lisible : rendue
      exception when others then null;   -- un 30.02 n'est pas un jour : pas rendue
      end;
    end if;
    continue when jsonb_typeof(m -> 'status') = 'string' and m ->> 'status' = 'zurueckgegeben';
    continue when jsonb_typeof(m -> 'archiv') = 'object' and public._uk_js_wahr(m -> 'archiv' -> 'art');
    v_id := public._uk_js_clean(public._mat_js_s(m -> 'id'));
    continue when v_id = '';
    v_plan := btrim(public._mat_js_s(m -> 'rueckgabeGeplant'));
    continue when v_plan !~ '^\d{4}-\d{2}-\d{2}$' or left(v_plan, 4)::int < 1000;
    begin
      v_bis := to_date(v_plan, 'YYYY-MM-DD');
      if to_char(v_bis, 'YYYY-MM-DD') <> v_plan then v_bis := null; end if;   -- un 30.02 n'est pas un jour (mieteTag)
    exception when others then v_bis := null;
    end;
    continue when v_bis is null;
    v_tage := v_bis - v_heute;
    continue when v_tage > 3;
    o_stufe := case when v_tage < 0 then 'ueberfaellig' when v_tage = 0 then '0' else '3' end;
    v_bez := coalesce(nullif(public._uk_js_clean(public._mat_js_s(m -> 'bezeichnung')), ''), 'Mietmaterial');
    v_bs := public._uk_js_clean(public._mat_js_s(m -> 'baustelle'));
    v_dat := to_char(v_bis, 'DD.MM.YYYY');
    o_fakt := left('mat-miete:' || v_id || ':' || v_plan || ':' || o_stufe, 150);
    o_prio := case when o_stufe = '3' then 'info' else 'wichtig' end;
    o_titel := case o_stufe when 'ueberfaellig' then 'Mietmaterial: Rückgabe überfällig' when '0' then 'Mietmaterial: Rückgabe heute fällig'
                            else 'Mietmaterial: Rückgabe bald fällig' end;
    o_text := v_bez || case when v_bs <> '' then ' · ' || v_bs else '' end || ' — ' || case o_stufe
                when 'ueberfaellig' then 'Rückgabe an den Vermieter war am ' || v_dat || ' geplant und ist nicht erfasst.'
                when '0' then 'Rückgabe an den Vermieter heute fällig (' || v_dat || ').'
                else 'Rückgabe an den Vermieter in ' || v_tage || case when v_tage = 1 then ' Tag' else ' Tagen' end || ' fällig (' || v_dat || ').' end;
    o_ziel := '{"view": "material"}'::jsonb;
    if v_l3 then o_ziel := '{"view": "material", "matSeg": "miete"}'::jsonb; end if;   -- M12 lot 3 · D9 (20261205100940) : le Bereich Mietmaterial (matZiel.js)
    return next;
  end loop;
end $$;
revoke execute on function public._mat_miete_soll(jsonb, timestamptz) from public, anon, authenticated, service_role;
