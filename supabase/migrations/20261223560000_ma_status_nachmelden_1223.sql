-- =============================================================================
-- MA-TELEFON (23.12.2026) — UN STATUT TOUCHÉ SANS RÉSEAU GARDE SON HEURE.
-- Vu sur l'app montée (Mitarbeiter, 360, sans réseau) : « Unterwegs », « Vor Ort », « Feierabend » étaient PERDUS
-- (« Status nicht gespeichert »). Le téléphone les garde maintenant et les envoie au retour du réseau. ma_status_melden
-- (20261108208100) mettrait l'heure du RETOUR : un homme à l'heure serait noté en retard. Ici : l'heure du geste.
--   · toutes les gardes de ma_status_melden jouent d'abord (compte, sa Schicht, au plan, pas stornée, « erst vor Ort ») ;
--     aucun droit de plus, et le premier geste de chaque statut reste gardé (rejouer ne déplace rien) ;
--   · l'heure du geste : au plus 3 jours en arrière, jamais dans le futur ;
--   · nachgemeldet_am dit que la ligne est arrivée après coup. Ce statut INFORME : aucune heure, aucune paie.
-- Inverse : supabase/rollback/20261223560000_ma_status_nachmelden_1223_inverse.sql
-- =============================================================================
alter table public.ma_checkin_status add column if not exists nachgemeldet_am timestamptz;
comment on column public.ma_checkin_status.nachgemeldet_am is 'Statut touché sans réseau, arrivé plus tard (ma_status_nachmelden) : l''heure d''arrivée ; NULL = arrivé tout de suite.';

create or replace function public.ma_status_nachmelden(p_ref text, p_status text, p_am timestamptz)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_ref text := btrim(coalesce(p_ref, ''));
  v_am  timestamptz := least(p_am, now());
  v_vor public.ma_checkin_status;
  v_neu public.ma_checkin_status;
begin
  if p_am is null or p_am > now() + interval '10 minutes' or p_am < now() - interval '3 days' then
    raise exception 'Zeitpunkt unbekannt' using errcode = '22023';
  end if;
  select * into v_vor from public.ma_checkin_status t where t.profile_id = v_uid and t.zuweisung_ref = v_ref for update;
  perform public.ma_status_melden(v_ref, p_status);   -- toutes les gardes, puis la ligne
  update public.ma_checkin_status t set
    unterwegs_am  = case when p_status = 'unterwegs'  and v_vor.unterwegs_am  is null then v_am else t.unterwegs_am end,
    vor_ort_am    = case when p_status = 'vor_ort'    and v_vor.vor_ort_am    is null then v_am else t.vor_ort_am end,
    feierabend_am = case when p_status = 'feierabend' and v_vor.feierabend_am is null then v_am else t.feierabend_am end,
    minuten       = case when p_status = 'vor_ort' and v_vor.vor_ort_am is null and t.start_am is not null
                         then round(extract(epoch from (v_am - t.start_am)) / 60)::int else t.minuten end,
    nachgemeldet_am = now()
  where t.profile_id = v_uid and t.zuweisung_ref = v_ref
  returning * into v_neu;
  return jsonb_build_object('ref', v_neu.zuweisung_ref, 'status', p_status,
    'unterwegsAm', v_neu.unterwegs_am, 'vorOrtAm', v_neu.vor_ort_am, 'feierabendAm', v_neu.feierabend_am,
    'minuten', v_neu.minuten, 'startAm', v_neu.start_am, 'baustelle', v_neu.baustelle);
end $$;
revoke all on function public.ma_status_nachmelden(text, text, timestamptz) from public, anon;
grant execute on function public.ma_status_nachmelden(text, text, timestamptz) to authenticated;
comment on function public.ma_status_nachmelden(text, text, timestamptz) is
  'MA-TELEFON (23.12.2026) : le statut touché sans réseau, avec l''heure du geste. Mêmes gardes que ma_status_melden.';
