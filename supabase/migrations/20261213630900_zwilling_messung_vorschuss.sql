-- =============================================================================
-- 20261213630900 · MESURE 241 — GF « Keine Entscheidung länger als 2 Werktage offen » (part Vorschuss) et Lohn
-- « Vorschüsse binnen 2 Werktagen entschieden » (clé zwilling:messung_alles_1213).
-- Source EXISTANTE, lue CÔTÉ SERVEUR : state:sonstige_antraege. Seuls le type, le statut et la date d'une demande sont lus
-- — jamais le montant, jamais la personne. Un cas = une demande typ « vorschuss », non supprimée, qui attend une décision
-- (statut offen / eingereicht / beantragt / neu / pending / vide) ; « seit » = sa date (la Frist de 2 Werktage, réglable,
-- se juge à l'écran). Remplace, sous la clé, la lecture navigateur d'hier (antraege/repository.js#uebersicht).
-- ADDITIF : une fonction neuve. Inverse : supabase/rollback/20261213630900_zwilling_messung_vorschuss_inverse.sql.
-- =============================================================================
create or replace function public.zwilling_messung_q_vorschuss(p_profil text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_s jsonb;
  v_basis int; v_f jsonb;
begin
  if p_profil not in ('chefin', 'lohn') or not public.zwilling_messung_darf(p_profil) then
    raise exception 'Nur für Geschäftsführung und Lohnbüro' using errcode = '42501';
  end if;
  v_s := public.zwilling_messung_kv('state:sonstige_antraege');
  if v_s is null then v_s := '{"antraege": []}'::jsonb; end if;
  if jsonb_typeof(v_s) <> 'object' or jsonb_typeof(coalesce(v_s -> 'antraege', '[]'::jsonb)) <> 'array' then return null; end if;
  with v as (
    select a from jsonb_array_elements(coalesce(v_s -> 'antraege', '[]'::jsonb)) a
     where jsonb_typeof(a) = 'object' and a ->> 'typ' = 'vorschuss' and not public.zwilling_messung_weg(a -> 'deletedAt')
  )
  select count(*), coalesce(jsonb_agg(jsonb_build_object('id', 'vorschuss:' || md5(coalesce(a ->> 'id', a::text)),
           'text', 'Vorschuss-Antrag', 'seit', a ->> 'createdAt') order by a ->> 'createdAt')
           filter (where lower(btrim(coalesce(a ->> 'status', ''))) in ('offen', 'eingereicht', 'beantragt', 'neu', 'pending', '')), '[]'::jsonb)
    into v_basis, v_f from v;
  return jsonb_build_object('basis', v_basis, 'faelle', v_f);
end;
$$;
revoke all on function public.zwilling_messung_q_vorschuss(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_q_vorschuss(text) to service_role;
