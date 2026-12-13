-- =============================================================================
-- 20261213630400 · MESURE 305 — Material « Kein Mietmaterial verspätet zurückgegeben » (clé zwilling:messung_alles_1213).
-- La date EXISTE déjà : state:material.miete, chaque location porte rueckgabeGeplant (obligatoire à la saisie,
-- material/miete.js MIETE_FEHLER.geplant). Un cas = location non archivée (archiv.art), pas encore rendue (rueckgabeIst
-- ou status « zurueckgegeben »), dont la date prévue est passée (Berlin). Aucun prix lu.
-- ADDITIF : une fonction neuve. Inverse : supabase/rollback/20261213630400_zwilling_messung_miete_inverse.sql.
-- =============================================================================
create or replace function public.zwilling_messung_q_miete(p_profil text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_m jsonb; m jsonb; v_geplant date;
  v_basis int := 0;
  v_f jsonb := '[]'::jsonb;
begin
  if p_profil is distinct from 'material' or not public.zwilling_messung_darf(p_profil) then
    raise exception 'Nur für die Materialverwaltung' using errcode = '42501';
  end if;
  v_m := public.zwilling_messung_kv('state:material');
  if v_m is null or jsonb_typeof(v_m) <> 'object' then return null; end if;
  if jsonb_typeof(v_m -> 'miete') = 'array' then
    for m in select x from jsonb_array_elements(v_m -> 'miete') x where jsonb_typeof(x) = 'object' loop
      if coalesce(m #>> '{archiv,art}', '') <> '' then continue; end if;
      v_basis := v_basis + 1;
      if public.zwilling_messung_tag(m -> 'rueckgabeIst') is not null or m ->> 'status' = 'zurueckgegeben' then continue; end if;
      v_geplant := public.zwilling_messung_tag(m -> 'rueckgabeGeplant');
      if v_geplant is null or v_geplant >= v_heute then continue; end if;
      v_f := v_f || jsonb_build_array(jsonb_build_object('id', 'miete:' || md5(coalesce(m ->> 'id', m::text)),
        'text', 'Mietmaterial seit ' || (v_heute - v_geplant) || ' ' || case when v_heute - v_geplant = 1 then 'Tag' else 'Tagen' end || ' überfällig'
          || case when coalesce(btrim(m ->> 'bezeichnung'), '') <> '' then ' · ' || left(btrim(m ->> 'bezeichnung'), 60) else '' end,
        'seit', to_char(v_geplant, 'YYYY-MM-DD')));
    end loop;
  end if;
  return jsonb_build_object('basis', v_basis, 'faelle', v_f);
end;
$$;
revoke all on function public.zwilling_messung_q_miete(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_q_miete(text) to service_role;
