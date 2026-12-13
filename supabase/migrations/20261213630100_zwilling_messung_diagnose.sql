-- =============================================================================
-- 20261213630100 · MESURE 254 — Admin « Keine wiederholten Fehler im Diagnose » (clé zwilling:messung_alles_1213).
-- Source EXISTANTE, non lue jusqu'ici par le Zwilling : public.client_fehler_zaehler (jour, cible, sqlstate, n).
-- Un cas = une même erreur (cible + sqlstate) vue au moins 2 fois dans les 7 derniers jours (Berlin). Aucun message lu
-- (la colonne meldung de N1 600400 reste au Diagnose), aucun compte, aucun nom. Basis : le compteur a déjà compté.
-- ADDITIF : une fonction neuve. Inverse : supabase/rollback/20261213630100_zwilling_messung_diagnose_inverse.sql.
-- =============================================================================
create or replace function public.zwilling_messung_q_diagnose(p_profil text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_basis bigint;
  v_f jsonb;
begin
  if p_profil is distinct from 'master' or not public.zwilling_messung_darf(p_profil) then
    raise exception 'Nur für den Administrator' using errcode = '42501';
  end if;
  select count(*) into v_basis from public.client_fehler_zaehler;
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', 'diagnose:' || md5(x.ziel || '|' || x.sqlstate),
           'text', 'Wiederholter Fehler: ' || x.n || '× in 7 Tagen',
           'anzahl', 1, 'seit', to_char(x.erst, 'YYYY-MM-DD')) order by x.n desc, x.ziel, x.sqlstate), '[]'::jsonb)
    into v_f
    from (select z.ziel, z.sqlstate, sum(z.n) as n, min(z.tag) as erst
            from public.client_fehler_zaehler z
           where z.tag > v_heute - 7 and z.tag <= v_heute
           group by z.ziel, z.sqlstate
          having sum(z.n) >= 2) x;
  return jsonb_build_object('basis', v_basis, 'faelle', v_f);
end;
$$;
revoke all on function public.zwilling_messung_q_diagnose(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_q_diagnose(text) to service_role;
