-- 20261224000700 · 24.12.2026 (C4-LOTS-VILLE) : planspiel_qm_woche_lesen, lecture seule. Ordre du Chef du 23.12., 18:59, partie 2 du Quality Manager :
--   « Wo wird vom Ablauf abgewichen? … la semaine d'avant à côté ». Pour chaque règle dont le QM est responsable : cette semaine jusqu'à maintenant, et la semaine d'avant JUSQU'AU MÊME MOMENT.
-- QUI : une session dont les profils contiennent « qm », et la direction (chefin, master), comme les cas eux-mêmes. Les autres : 42501.
-- QUOI : des nombres par règle ; ni titre, ni lieu, ni personne, ni paie. Rien n'est écrit, aucun droit ne change.
-- INVERSE : supabase/rollback/20261224000700_planspiel_qm_woche_1224_inverse.sql. REJOUABLE. BANC : src/modules/audit/__tests__/qm-vergleich-1224-pglite.test.js
create or replace function public.planspiel_qm_woche_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  v_jetzt timestamp := now() at time zone 'Europe/Berlin';
  v_mo timestamp := date_trunc('week', now() at time zone 'Europe/Berlin');
begin
  if ich is null or not ('qm' = any (public.zwilling_konto_profile(ich)) or public.zwilling_regler_leitung(ich) is not null) then
    raise exception 'Nur für das Qualitätsmanagement' using errcode = '42501';
  end if;
  return jsonb_build_object('stand', now(), 'montag', v_mo::date, 'seit', (select min(f.erste_am) from public.zwilling_fakten f), 'regeln', (
    with f as (
      select z.regel, z.frist, z.offen, z.ende, z.erste_am at time zone 'Europe/Berlin' erste, z.geschlossen_am at time zone 'Europe/Berlin' zu
        from public.zwilling_fakten z
       where 'qm' = any (z.inhaber) and z.regel is not null and z.regel !~* '(lohn|vorschuss|gehalt)' and z.herkunft !~* '(lohn|vorschuss|gehalt)'
    ), w as (
      select 0 nr, v_mo von, v_jetzt bis union all select 1, v_mo - interval '7 days', v_jetzt - interval '7 days'
    ), n as (
      select f.regel, w.nr,
             count(*) filter (where f.erste >= w.von and f.erste < w.bis)::int neu,
             count(*) filter (where f.ende = 'geschlossen' and f.zu >= w.von and f.zu < w.bis)::int erledigt,
             count(*) filter (where f.ende = 'geschlossen' and f.zu >= w.von and f.zu < w.bis and f.frist is not null and f.erste::date <= f.frist)::int mit_frist,
             count(*) filter (where f.ende = 'geschlossen' and f.zu >= w.von and f.zu < w.bis and f.erste::date <= f.frist and f.zu::date <= f.frist)::int rechtzeitig,
             count(*) filter (where f.frist >= w.von::date and f.frist < w.bis::date and f.erste::date <= f.frist and (f.offen or f.zu::date > f.frist))::int verpasst,
             count(*) filter (where f.erste < w.bis and (f.offen or f.zu >= w.bis))::int offen
        from f cross join w group by f.regel, w.nr
    )
    select coalesce(jsonb_agg(jsonb_build_array(a.regel, jsonb_build_array(a.neu, a.erledigt, a.mit_frist, a.rechtzeitig, a.verpasst, a.offen), jsonb_build_array(b.neu, b.erledigt, b.mit_frist, b.rechtzeitig, b.verpasst, b.offen)) order by a.regel), '[]'::jsonb)
      from n a join n b on b.regel = a.regel and b.nr = 1 where a.nr = 0 and a.neu + a.erledigt + a.verpasst + a.offen + b.neu + b.erledigt + b.verpasst + b.offen > 0));
end
$$;
comment on function public.planspiel_qm_woche_lesen() is
  'QM (24.12.2026) : je Regel des Quality Managers diese Woche bis jetzt und die Vorwoche bis zum selben Zeitpunkt [neu, erledigt, mit Frist, rechtzeitig, Frist verpasst, offen]. Nur Zahlen, nur lesen.';
revoke all on function public.planspiel_qm_woche_lesen() from public, anon, authenticated;
grant execute on function public.planspiel_qm_woche_lesen() to authenticated, service_role;
