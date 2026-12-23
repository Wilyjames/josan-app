-- =============================================================================
-- 20261223208000 · ZWILLING NEU (Z5-SERVER, compte 4, 23.12.2026) — zwilling_steuerung_lesen() : UNE lecture, dans la forme que lit l'écran de Z2
-- (zwillingNeu/steuerung/lesen.js, ausServer). Aucun calcul neuf sur les niveaux : ce sont les fonctions d'aujourd'hui, avec leurs droits.
--   gelesen_am · darf (la Geschäftsführung règle) · stufen (zwilling_ablauf_stufen_lesen) · bereiche (autopilot_stufen_lesen) · stopp
--   (zwilling_bereich_stopp_lesen) · netz : niveaux de l'ancien Netz, aktion « alle », direction seulement comme netz_zwilling_verlauf ;
--   sans les signaux (ils peuvent porter un identifiant) · woche : ordres créés depuis lundi 00:00 à Berlin, comptés tous ·
--   heute : exécutés, défaits ou tranchés aujourd'hui, compte vrai, 30 lignes, et wartet_ja · verlauf : les 20 derniers réglages « autonomie ».
-- Une partie fermée ou tombée = null, nommée dans nicht_gelesen (kein_recht, aus, fehler). Sans la paie. STABLE, rien n'est écrit.
-- Inverse : supabase/rollback/20261223208000_zwilling_steuerung_lesen_inverse.sql
-- =============================================================================
create or replace function public.zwilling_schirm_auftraege_steuerung(p_was text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_tag timestamptz := ((now() at time zone 'Europe/Berlin')::date)::timestamp at time zone 'Europe/Berlin';
  v_mo timestamp := date_trunc('week', now() at time zone 'Europe/Berlin');
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  if p_was = 'woche' then
    return jsonb_build_object('von', v_mo::date, 'faelle', coalesce((select jsonb_agg(to_jsonb(x) order by x.n desc, x.ablauf, x.schritt, x.stufe, x.status)
      from (select a.ablauf, a.schritt, a.stufe, a.status, count(*)::int n from public.zwilling_auftraege a
             where a.erstellt_am >= v_mo at time zone 'Europe/Berlin' and not public.zwilling_schirm_lohn(a.ablauf) group by 1, 2, 3, 4) x), '[]'::jsonb));
  end if;
  return (
    with r as materialized (select a, greatest(a.ausgefuehrt_am, a.rueckgaengig_am, a.entschieden_am) am from public.zwilling_auftraege a
                             where (a.ausgefuehrt_am >= v_tag or a.rueckgaengig_am >= v_tag or a.entschieden_am >= v_tag) and not public.zwilling_schirm_lohn(a.ablauf))
    select jsonb_build_object('zahl', coalesce((select jsonb_object_agg(s.status, s.n) from (select (r.a).status, count(*) n from r group by 1) s), '{}'::jsonb),
      'liste', coalesce((select jsonb_agg(public.vernetzung_auftrag_zeile(t.a) order by t.am desc, (t.a).id) from (select * from r order by r.am desc, (r.a).id limit 30) t), '[]'::jsonb),
      'wartet_ja', (select count(*) from public.zwilling_auftraege w where w.status = 'wartet_ja' and not public.zwilling_schirm_lohn(w.ablauf))));
end;
$$;
revoke all on function public.zwilling_schirm_auftraege_steuerung(text) from public, anon, authenticated;
grant execute on function public.zwilling_schirm_auftraege_steuerung(text) to service_role;

create or replace function public.zwilling_schirm_netz_stufen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.netz_motor_leitung();   -- la garde de netz_zwilling_verlauf
  if not coalesce((select c.value ->> 'netz:zwilling_verlauf_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Der Verlauf für den Zwilling ist ausgeschaltet' using errcode = '55000';
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('art', s.art, 'element', s.element, 'aktion', s.aktion, 'stufe', s.stufe, 'schutz', s.schutz) order by s.art, s.element)
    from public.netz_motor_stufen s where s.aktion = 'alle' and s.art <> 'signal' and s.schutz is distinct from 'paie'
      and public.netz_motor_schutz_element(s.art, s.element) is distinct from 'paie' and not public.zwilling_schirm_lohn(s.element)), '[]'::jsonb);
end;
$$;
revoke all on function public.zwilling_schirm_netz_stufen() from public, anon, authenticated;
grant execute on function public.zwilling_schirm_netz_stufen() to service_role;

create or replace function public.zwilling_steuerung_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := public.zwilling_schirm_konto();
  v_eng boolean;
  v jsonb;
  v_n jsonb := '[]'::jsonb;
begin
  perform public.zwilling_regler_garde();
  v_eng := public.fix_profile_sicht_1216_an() and public.zwilling_regler_leitung(ich) is null;   -- comme zwilling_regler_lesen : hors direction, la raison n'est pas montrée
  v := jsonb_build_object('gelesen_am', now(), 'darf', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false));
  begin
    v := v || jsonb_build_object('stufen', public.zwilling_ablauf_stufen_lesen() -> 'stufen');
  exception when others then
    v := v || jsonb_build_object('stufen', null); v_n := v_n || public.zwilling_schirm_weil('stufen', sqlstate);
  end;
  begin
    v := v || jsonb_build_object('bereiche', public.autopilot_stufen_lesen());
  exception when others then
    v := v || jsonb_build_object('bereiche', null); v_n := v_n || public.zwilling_schirm_weil('bereiche', sqlstate);
  end;
  begin
    v := v || jsonb_build_object('stopp', public.zwilling_bereich_stopp_lesen());
  exception when others then
    v := v || jsonb_build_object('stopp', null); v_n := v_n || public.zwilling_schirm_weil('stopp', sqlstate);
  end;
  begin
    v := v || jsonb_build_object('netz', public.zwilling_schirm_netz_stufen());
  exception when others then
    v := v || jsonb_build_object('netz', null); v_n := v_n || public.zwilling_schirm_weil('netz', sqlstate);
  end;
  begin
    v := v || jsonb_build_object('woche', public.zwilling_schirm_auftraege_steuerung('woche'));
  exception when others then
    v := v || jsonb_build_object('woche', null); v_n := v_n || public.zwilling_schirm_weil('woche', sqlstate);
  end;
  begin
    v := v || jsonb_build_object('heute', public.zwilling_schirm_auftraege_steuerung('heute'));
  exception when others then
    v := v || jsonb_build_object('heute', null); v_n := v_n || public.zwilling_schirm_weil('heute', sqlstate);
  end;
  v := v || jsonb_build_object('verlauf', coalesce((select jsonb_agg(jsonb_build_object('am', h.am, 'art', h.art, 'ziel', h.ziel, 'vorher', h.vorher, 'nachher', h.nachher,
         'grund', case when v_eng then null else h.grund end, 'von_profil', h.von_profil) order by h.am desc)
       from (select * from public.zwilling_regler_verlauf x where x.art = 'autonomie' and x.ziel !~* 'lohn' order by x.am desc limit 20) h), '[]'::jsonb));
  return v || jsonb_build_object('nicht_gelesen', v_n);
end;
$$;
revoke all on function public.zwilling_steuerung_lesen() from public, anon;
grant execute on function public.zwilling_steuerung_lesen() to authenticated, service_role;
