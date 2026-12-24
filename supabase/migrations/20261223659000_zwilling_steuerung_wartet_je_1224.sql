-- =============================================================================
-- 20261223659000 · Compte 2, 24.12.2026 (Chef, 00:09 : « tu adaptes les accès en fonction de chaque profil »)
--   — ZWILLING-STEUERUNG : COMBIEN D'ÉTAPES ATTENDENT UN « Ja », PAR ABLAUF.
-- Avant : un seul nombre pour toute la firme (`wartet_ja`) ; le Fuhrpark lisait « 19 warten auf dein Ja », alors que rien de tout cela n'était à lui.
-- Neuf : `wartet_je` { ablauf: nombre }, à côté. L'écran additionne les Abläufe du profil. `wartet_ja` ne change pas.
-- CE QUI NE CHANGE PAS : aucun droit, aucune signature, les mêmes gardes, le Lohn toujours à part. Des nombres, aucun nom. Rejouable.
-- ROLLBACK : supabase/rollback/20261223659000_zwilling_steuerung_wartet_je_1224_inverse.sql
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
    with r as materialized (select a, greatest(a.ausgefuehrt_am, a.rueckgaengig_am) am from public.zwilling_auftraege a
                             where (a.ausgefuehrt_am >= v_tag or a.rueckgaengig_am >= v_tag) and not public.zwilling_schirm_lohn(a.ablauf)),
         t as materialized (select * from r order by r.am desc, (r.a).id limit 30),
         o as materialized (select public.zwilling_schirm_objekte(array(select (t.a).id from t)) o)
    select jsonb_build_object('zahl', coalesce((select jsonb_object_agg(s.status, s.n) from (select (r.a).status, count(*) n from r group by 1) s), '{}'::jsonb),
      'liste', coalesce((select jsonb_agg(public.vernetzung_auftrag_zeile(t.a) || jsonb_build_object('objekt', o.o ->> (t.a).id::text) order by t.am desc, (t.a).id) from t, o), '[]'::jsonb),
      'wartet_ja', (select count(*) from public.zwilling_auftraege w where w.status = 'wartet_ja' and not public.zwilling_schirm_lohn(w.ablauf)),
      'wartet_je', (select coalesce(jsonb_object_agg(x.ablauf, x.n), '{}'::jsonb) from (select w.ablauf, count(*)::int n from public.zwilling_auftraege w
                     where w.status = 'wartet_ja' and not public.zwilling_schirm_lohn(w.ablauf) group by 1) x)));
end;
$$;
revoke all on function public.zwilling_schirm_auftraege_steuerung(text) from public, anon, authenticated;
grant execute on function public.zwilling_schirm_auftraege_steuerung(text) to service_role;
