-- =============================================================================
-- 20261213630600 · MESURE 310 — Unterkunft « Buchungen nach jeder Planänderung angepasst » (clé zwilling:messung_alles_1213).
-- Source EXISTANTE : les faits « planaenderung » de la file unique (public.zwilling_fakten, quelle « ereignis », posés à
-- chaque envoi du plan, zwillingZustand/planAenderung.js) ; PLUS PETITE SAISIE (la seule possible : rien ne relie une
-- réservation à un envoi) : le geste « Belegung angepasst » (public.zwilling_messung_geste, art belegung_angepasst, ref =
-- l'id du fait), un bouton dans « Mein Regelkreis » de l'Unterkunft. Un cas = une Planänderung des 28 derniers jours sans
-- geste posé après son dernier envoi ; « seit » = l'envoi (la Frist de 2 Werktage, réglable, se juge à l'écran).
-- ADDITIF : une fonction neuve. Inverse : supabase/rollback/20261213630600_zwilling_messung_unterkunft_anpassung_inverse.sql.
-- =============================================================================
create or replace function public.zwilling_messung_q_anpassung(p_profil text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_basis int; v_f jsonb;
begin
  if p_profil is distinct from 'unterkunft' or not public.zwilling_messung_darf(p_profil) then
    raise exception 'Nur für die Unterkunft' using errcode = '42501';
  end if;
  select count(*) into v_basis from public.zwilling_fakten f where f.quelle = 'ereignis' and f.herkunft = 'planaenderung';
  select coalesce(jsonb_agg(jsonb_build_object('id', 'plan:' || f.id, 'text', f.titel, 'seit', f.letzte_am,
           'geste', 'belegung_angepasst', 'ref', f.id) order by f.letzte_am), '[]'::jsonb)
    into v_f
    from public.zwilling_fakten f
   where f.quelle = 'ereignis' and f.herkunft = 'planaenderung' and f.letzte_am >= now() - interval '28 days'
     and not exists (select 1 from public.zwilling_messung_geste g
                      where g.art = 'belegung_angepasst' and g.ref = f.id and g.am >= f.letzte_am);
  return jsonb_build_object('basis', v_basis, 'faelle', v_f);
end;
$$;
revoke all on function public.zwilling_messung_q_anpassung(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_q_anpassung(text) to service_role;
