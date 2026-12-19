-- ============================================================
--  K-MESSEN-ECHT (compte 3, 19.12.2026) — v2_messen_lesen_1219() : LECTURE SEULE pour les indicateurs du concept §18.6
--  (« Mesurer l'intérêt pour Josan »), écran Nutzen de la Geschäftsführung (clé concept:v2_messen_echt_1219, AUS).
--  Rend des faits ASSAINIS, jamais un nom ni un texte libre :
--   · spur     : public.autopilot_planung_spur (180 jours) — id, am, art, profil, anzahl ; ni grund ni objekt ;
--   · register : public.statistik_entscheidungen hors domaine « lohn » — id, bereich, status, profil (seulement si le texte
--                « verantwortlich » EST un profil), montants du registre, wirkung, vertrauen, created_at ; jamais baustelle_name,
--                problem, massnahme, verantwortlich (texte), notiz ;
--   · verlauf  : public.statistik_entscheidung_verlauf de ces décisions — status, ts, « mit Grund » (booléen, jamais la notiz) ;
--   · lohn_anzahl : le NOMBRE de décisions du domaine « lohn » (non lues).
--  Une table absente → null (« nicht gelesen »), jamais une liste vide inventée.
--  Droit : Geschäftsführung et Administrator seulement (public.zwilling_darf_regeln) ; tout autre compte : 42501 ; anon : rien.
--  Aucune écriture. Inverse : supabase/rollback/20261219684000_v2_messen_lesen_1219_inverse.sql.
-- ============================================================
create or replace function public.v2_messen_lesen_1219()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  v_spur jsonb := null;
  v_register jsonb := null;
  v_verlauf jsonb := null;
  v_lohn int := null;
begin
  if ich is null or not public.zwilling_darf_regeln(ich) then
    raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501';
  end if;
  if to_regclass('public.autopilot_planung_spur') is not null then
    execute $q$select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'am', s.am, 'art', s.art, 'profil', s.profil, 'anzahl', s.anzahl) order by s.am), '[]'::jsonb)
      from public.autopilot_planung_spur s where s.am >= now() - interval '180 days'$q$ into v_spur;
  end if;
  if to_regclass('public.statistik_entscheidungen') is not null then
    execute $q$select coalesce(jsonb_agg(jsonb_build_object(
        'id', e.id::text, 'bereich', e.bereich, 'status', e.status,
        'verantwortlich_profil', case when lower(coalesce(e.verantwortlich, '')) ~ '^(dispo:)?(einsatzleiter|chefin|kraftstoff|fuhrpark|verwaltung|statistiker)$' then lower(e.verantwortlich) end,
        'potenzial_kosten', e.potenzial_kosten, 'potenzial_erloes', e.potenzial_erloes, 'erreicht', e.erreicht,
        'wirkung', e.wirkung, 'vertrauen', e.vertrauen, 'created_at', e.created_at) order by e.created_at), '[]'::jsonb)
      from public.statistik_entscheidungen e where lower(coalesce(e.bereich, '')) <> 'lohn'$q$ into v_register;
    execute $q$select count(*)::int from public.statistik_entscheidungen e where lower(coalesce(e.bereich, '')) = 'lohn'$q$ into v_lohn;
    if to_regclass('public.statistik_entscheidung_verlauf') is not null then
      execute $q$select coalesce(jsonb_agg(jsonb_build_object('entscheidung_id', v.entscheidung_id::text, 'status', v.status, 'ts', v.ts, 'mit_grund', (v.notiz is not null)) order by v.ts), '[]'::jsonb)
        from public.statistik_entscheidung_verlauf v join public.statistik_entscheidungen e on e.id = v.entscheidung_id
        where lower(coalesce(e.bereich, '')) <> 'lohn'$q$ into v_verlauf;
    end if;
  end if;
  return jsonb_build_object('spur', v_spur, 'register', v_register, 'verlauf', v_verlauf, 'lohn_anzahl', v_lohn);
end;
$$;
revoke all on function public.v2_messen_lesen_1219() from public, anon;
grant execute on function public.v2_messen_lesen_1219() to authenticated, service_role;
