-- =============================================================================
-- 20261213630320 · MESURE 324 — QM, Ist « Arbeitsunfall (Ursache) » (clé zwilling:messung_alles_1213).
-- Source EXISTANTE : state:nichtkonformitaeten. Un Arbeitsunfall traité ouvre sa Nichtkonformität « Arbeitsunfall —
-- Ursache klären » (arbeitsunfall/nkAuto.js, herkunft.ref = « arbeitsunfall:<id> »). Un cas = un tel dossier ni bewertet
-- ni abgeschlossen. Le dossier ne porte rien de médical ; ici seuls herkunft, bewertung, abschluss et la date sont lus.
-- ADDITIF : une fonction neuve. Inverse : supabase/rollback/20261213630320_zwilling_messung_unfall_qm_inverse.sql.
-- =============================================================================
create or replace function public.zwilling_messung_q_unfall_ursache(p_profil text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_nk jsonb; n jsonb;
  v_basis int := 0;
  v_f jsonb := '[]'::jsonb;
begin
  if p_profil is distinct from 'qm' or not public.zwilling_messung_darf(p_profil) then
    raise exception 'Nur für das Qualitätsmanagement' using errcode = '42501';
  end if;
  v_nk := public.zwilling_messung_kv('state:nichtkonformitaeten');
  if v_nk is null then v_nk := '[]'::jsonb; end if;
  if jsonb_typeof(v_nk) <> 'array' then return null; end if;
  for n in select x from jsonb_array_elements(v_nk) x where jsonb_typeof(x) = 'object' loop
    if coalesce(n #>> '{herkunft,ref}', '') !~ '^arbeitsunfall:' then continue; end if;
    if public.zwilling_messung_weg(n -> 'deletedAt') then continue; end if;
    v_basis := v_basis + 1;
    if public.zwilling_messung_weg(n -> 'bewertung') or public.zwilling_messung_weg(n -> 'abschluss') then continue; end if;
    v_f := v_f || jsonb_build_array(jsonb_build_object('id', 'nk:' || md5(coalesce(n ->> 'id', n::text)),
      'text', 'Ursache eines Arbeitsunfalls noch nicht bewertet', 'seit', coalesce(n ->> 'erfasstAm', n ->> 'createdAt', n ->> 'am')));
  end loop;
  return jsonb_build_object('basis', v_basis, 'faelle', v_f);
end;
$$;
revoke all on function public.zwilling_messung_q_unfall_ursache(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_q_unfall_ursache(text) to service_role;
