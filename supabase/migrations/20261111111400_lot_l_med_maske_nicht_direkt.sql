-- =============================================================================
-- LOT L (sécurité, 11.11.2026) · 5 — med_maske() / med_stueck_verdeckt() ne
-- s'appellent plus en direct.
--
-- med_maske() (SECURITY DEFINER, sans garde) rend, à qui n'a pas
-- dokumente.medizinisch.select, la liste des IDENTIFIANTS de toutes les pièces
-- médicales de tous les salariés (et des types cachés) : c'est le masque
-- interne que lisent audit_med_verdeckt, erinnerung_med_verdeckt,
-- glocke_med_verdeckt, verlauf_med_verdeckt_pruefen. Mesuré (banc l5) : un
-- Mitarbeiter l'obtient par rpc('med_maske'). med_stueck_verdeckt(…) est
-- l'oracle « cette pièce est-elle médicale ? » du même masque.
--
-- Les deux ne sont appelées QUE par ces juges SECURITY DEFINER (catalogue de la
-- base reconstruite : aucun appel dans une politique, une vue, une fonction
-- INVOKER ; grep src : aucun rpc). Les juges tournent avec les droits de leur
-- propriétaire : retirer EXECUTE à authenticated ne change aucun verdict.
-- INTERRUPTEUR (ordre de A, 11.11 : aucun droit retiré sans interrupteur AUS) :
-- read_from.med_maske_nicht_direkt = 'ein' → EXECUTE retiré à public, anon,
-- authenticated ; absent / autre valeur (AUS, défaut) → les droits restent tels
-- qu'en place (rien n'est révoqué par cette migration tant que l'interrupteur
-- est AUS). La bascule se fait comme les autres (A écrit read_from) : un
-- déclencheur AFTER sur app_config (trg_95_lot_l_med_maske_schalter, sur la
-- clé read_from ; il n'agit que si CET interrupteur change d'état) applique l'état — 'ein' → revoke ;
-- quitter 'ein' → grant execute à authenticated (= le ROLLBACK ci-dessous).
-- À la pose, l'état courant de l'interrupteur est appliqué une fois (AUS : rien).
-- Idempotente. Aucune donnée touchée.
-- ROLLBACK : bascule AUS ; en dernier recours : grant execute on function public.med_maske(), public.med_stueck_verdeckt(text, text, text, text, boolean) to authenticated;
-- =============================================================================
-- Gardé par to_regprocedure : un banc qui rejoue les migrations SANS celle qui crée le masque
-- (h2/verlauf-*-perf) ne doit pas tomber ici.
create or replace function public.lot_l_med_maske_schalten(p_ein boolean)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $fn$
begin
  if to_regprocedure('public.med_maske()') is not null then
    if p_ein then
      revoke all on function public.med_maske() from public, anon, authenticated;
    else
      grant execute on function public.med_maske() to authenticated;
    end if;
  end if;
  if to_regprocedure('public.med_stueck_verdeckt(text, text, text, text, boolean)') is not null then
    if p_ein then
      revoke all on function public.med_stueck_verdeckt(text, text, text, text, boolean) from public, anon, authenticated;
    else
      grant execute on function public.med_stueck_verdeckt(text, text, text, text, boolean) to authenticated;
    end if;
  end if;
end $fn$;
revoke all on function public.lot_l_med_maske_schalten(boolean) from public, anon, authenticated;

create or replace function public.lot_l_med_maske_schalter_folgen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $fn$
declare
  v_neu boolean := coalesce(new.value ->> 'med_maske_nicht_direkt', '') = 'ein';
begin
  -- seulement quand CET interrupteur change d'état (les autres clés de read_from : rien)
  if tg_op = 'UPDATE' and (coalesce(old.value ->> 'med_maske_nicht_direkt', '') = 'ein') = v_neu then
    return null;
  end if;
  if tg_op = 'INSERT' and not v_neu then
    return null;
  end if;
  perform public.lot_l_med_maske_schalten(v_neu);
  return null;
end $fn$;
revoke all on function public.lot_l_med_maske_schalter_folgen() from public, anon, authenticated;

drop trigger if exists trg_95_lot_l_med_maske_schalter on public.app_config;
create trigger trg_95_lot_l_med_maske_schalter after insert or update on public.app_config
  for each row
  when (new.key = 'read_from')
  execute function public.lot_l_med_maske_schalter_folgen();

-- À la pose : l'état courant (AUS = rien ne bouge).
do $lotl$
begin
  if coalesce((select c.value ->> 'med_maske_nicht_direkt' from public.app_config c
                where c.key = 'read_from'), '') = 'ein' then
    perform public.lot_l_med_maske_schalten(true);
  end if;
end $lotl$;
