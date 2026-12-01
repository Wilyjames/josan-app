-- =============================================================================
-- INVERSE de 20261201003800_policies_initplan_1201.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- Rend aux trois policies le prédicat de leur migration d'origine (appels nus) :
--  client_fehler_zaehler_buero_lesen (20261130040000), kbs_select (20261127140000), kba_select (20261128180000).
-- REFUSE (55000) si l'une des trois ne porte plus la forme posée par 003800 (sous-select) : une policy changée
--  depuis par une autre migration ne doit pas être écrasée par ce retour.
-- Aucun droit, aucune donnée, aucune fonction touchés.
-- =============================================================================
do $inv$
declare
  v_n integer;
begin
  select count(*) into v_n
    from pg_catalog.pg_policies p
   where p.schemaname = 'public'
     and (p.tablename, p.policyname) in (('client_fehler_zaehler', 'client_fehler_zaehler_buero_lesen'),
                                         ('kraftstoff_beleg_stellvertretend', 'kbs_select'),
                                         ('kraftstoff_beleg_ablehnung', 'kba_select'))
     and p.qual ~* '\(\s*SELECT\s+(public\.)?authorize\(';
  if v_n <> 3 then
    raise exception 'Inverse 20261201003800 refusé : % policy(s) sur 3 portent la forme de 003800 — changées depuis, rien n''est écrasé', v_n
      using errcode = '55000';
  end if;
end
$inv$;

alter policy client_fehler_zaehler_buero_lesen on public.client_fehler_zaehler
  using (public.authorize('config.write'));

alter policy kbs_select on public.kraftstoff_beleg_stellvertretend
  using (public.authorize('kraftstoff.bearbeiten') or public.authorize('sonder.vollzugriff')
         or public.kraftstoff_beleg_stv_ist_eigen(mitarbeiter_id, public.kraftstoff_beleg_stv_eigene_ids()));

alter policy kba_select on public.kraftstoff_beleg_ablehnung
  using (public.authorize('kraftstoff.bearbeiten') or public.authorize('sonder.vollzugriff')
         or public.kraftstoff_beleg_abl_ist_eigen(mitarbeiter_id, public.kraftstoff_beleg_abl_eigene_ids()));
