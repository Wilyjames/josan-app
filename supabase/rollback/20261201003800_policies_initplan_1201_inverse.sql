-- =============================================================================
-- INVERSE de 20261201003800_policies_initplan_1201.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- Rend aux trois policies le prédicat de leur migration d'origine (appels nus) :
--  client_fehler_zaehler_buero_lesen (20261130040000), kbs_select (20261127140000), kba_select (20261128180000).
-- REFUSE (55000) si l'une des trois ne porte plus EXACTEMENT le prédicat posé par 003800 : une policy changée depuis
--  (même en gardant la forme « (select …) », p. ex. restreinte à « (select authorize('kraftstoff.bearbeiten')) ») ne doit
--  pas être ré-élargie par ce retour. La comparaison se fait sur le texte DÉPARSÉ par la base elle-même : le prédicat de
--  003800 est posé sur une policy-sonde (même table, même commande, même rôle), relu dans pg_policies, puis la sonde
--  est retirée — le tout dans la transaction de l'inverse, jamais visible au dehors.
--  (M9 01.12, réserve M3 ; hier : présence d'un « (SELECT authorize( » seulement.)
-- Aucun droit, aucune donnée, aucune fonction touchés.
-- =============================================================================
do $inv$
declare
  r       record;
  v_soll  text;
  v_ist   text;
  v_falsch text[] := '{}';
begin
  for r in
    select * from (values
      ('client_fehler_zaehler', 'client_fehler_zaehler_buero_lesen',
       $p$(select public.authorize('config.write'))$p$),
      ('kraftstoff_beleg_stellvertretend', 'kbs_select',
       $p$(select public.authorize('kraftstoff.bearbeiten')) or (select public.authorize('sonder.vollzugriff'))
         or public.kraftstoff_beleg_stv_ist_eigen(mitarbeiter_id, (select public.kraftstoff_beleg_stv_eigene_ids()))$p$),
      ('kraftstoff_beleg_ablehnung', 'kba_select',
       $p$(select public.authorize('kraftstoff.bearbeiten')) or (select public.authorize('sonder.vollzugriff'))
         or public.kraftstoff_beleg_abl_ist_eigen(mitarbeiter_id, (select public.kraftstoff_beleg_abl_eigene_ids()))$p$)
    ) as t(tabelle, policy, praedikat)
  loop
    execute format('create policy m9_inverse_003800_sonde on public.%I for select to authenticated using (%s)', r.tabelle, r.praedikat);
    select p.qual into v_soll from pg_catalog.pg_policies p
     where p.schemaname = 'public' and p.tablename = r.tabelle and p.policyname = 'm9_inverse_003800_sonde';
    execute format('drop policy m9_inverse_003800_sonde on public.%I', r.tabelle);
    select p.qual into v_ist from pg_catalog.pg_policies p
     where p.schemaname = 'public' and p.tablename = r.tabelle and p.policyname = r.policy
       and p.cmd = 'SELECT' and p.roles = array['authenticated']::name[] and p.with_check is null;
    if v_ist is distinct from v_soll then v_falsch := v_falsch || r.policy; end if;
  end loop;
  if cardinality(v_falsch) > 0 then
    raise exception 'Inverse 20261201003800 refusé : % ne porte(nt) plus exactement le prédicat de 003800 — changée(s) depuis, rien n''est écrasé',
      array_to_string(v_falsch, ', ') using errcode = '55000';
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
