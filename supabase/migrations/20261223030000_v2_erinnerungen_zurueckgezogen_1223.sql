-- =============================================================================
-- 20261223030000 · C2-PLAN-STUNDE (23.12.2026, lot L13) — LES RELANCES RETIRÉES, EN TOTAUX PAR JOUR.
-- ÉCRITE SEULEMENT : COORD2 la pose en staging, puis en prod.
--
-- POURQUOI. host/KanalOrt1221.jsx appelle depuis le 21.12. v2_erinnerungen_zurueckgezogen(p_von, p_bis), autorisée par le Chef
--   (« totaux seulement »), mais la fonction n'a jamais été écrite : l'écran dit « nicht gelesen ». `notifications` ne montre à
--   chacun que sa propre cloche ; la date du retrait existe déjà (zurueckgezogen_am).
-- QUOI. STABLE : elle ne peut rien écrire. Elle rend un jour de Berlin et un nombre : ni nom, ni compte, ni titre, ni texte.
-- DROITS. Direction seule (zwilling_regler_leitung) ; tout autre compte : 42501. La paie (lohn, gehalt, vorschuss) ne compte pas.
-- INVERSE : supabase/rollback/20261223030000_v2_erinnerungen_zurueckgezogen_1223_inverse.sql. REJOUABLE.
-- BANC : src/modules/planspielFassung/direkt/__tests__/erinnerungen-zurueck-pglite.test.js
-- =============================================================================
create or replace function public.v2_erinnerungen_zurueckgezogen(p_von date, p_bis date)
returns table (tag date, anzahl integer) language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or public.zwilling_regler_leitung(auth.uid()) is null then
    raise exception 'Nur für die Leitung' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 366 then
    raise exception 'Zeitraum ungültig' using errcode = '22023';
  end if;
  return query
    select (n.zurueckgezogen_am at time zone 'Europe/Berlin')::date, count(*)::integer
      from public.notifications n
     where n.zurueckgezogen_am >= (p_von::timestamp at time zone 'Europe/Berlin')
       and n.zurueckgezogen_am < ((p_bis + 1)::timestamp at time zone 'Europe/Berlin')
       and n.typ like '%erinner%' and n.typ !~* '(lohn|gehalt|vorschuss)'
     group by 1 order by 1;
end $$;
revoke all on function public.v2_erinnerungen_zurueckgezogen(date, date) from public, anon;
grant execute on function public.v2_erinnerungen_zurueckgezogen(date, date) to authenticated;
