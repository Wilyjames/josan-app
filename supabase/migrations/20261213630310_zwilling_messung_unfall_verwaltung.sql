-- =============================================================================
-- 20261213630310 · MESURE 276 — Verwaltung, Ist « Arbeitsunfall » (clé zwilling:messung_alles_1213).
-- Source EXISTANTE : public.arbeitsunfaelle.bearbeitet_am (le Verbandbuch, tenu par la Verwaltung). Un cas = déclaration
-- non archivée sans « bearbeitet ». Aucun champ du registre n'est lu (ni personne, ni Hergang, ni Körperteil, ni AU).
-- ADDITIF : une fonction neuve. Inverse : supabase/rollback/20261213630310_zwilling_messung_unfall_verwaltung_inverse.sql.
-- =============================================================================
create or replace function public.zwilling_messung_q_unfall(p_profil text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_basis int; v_f jsonb;
begin
  if p_profil is distinct from 'verwaltung' or not public.zwilling_messung_darf(p_profil) then
    raise exception 'Nur für die Verwaltung' using errcode = '42501';
  end if;
  select count(*) into v_basis from public.arbeitsunfaelle a where a.archiviert_am is null;
  select coalesce(jsonb_agg(jsonb_build_object('id', 'unfall:' || md5(a.id::text),
           'text', 'Arbeitsunfall im Verbandbuch noch nicht bearbeitet', 'seit', a.gemeldet_am) order by a.gemeldet_am), '[]'::jsonb)
    into v_f from public.arbeitsunfaelle a where a.archiviert_am is null and a.bearbeitet_am is null;
  return jsonb_build_object('basis', v_basis, 'faelle', v_f);
end;
$$;
revoke all on function public.zwilling_messung_q_unfall(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_q_unfall(text) to service_role;
