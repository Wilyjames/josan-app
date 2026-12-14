-- =============================================================================
-- Z1 Q7d (13.12.2026) : la fraîcheur de la source « schaden » (Fuhrpark) ne trahit plus le Verbandbuch.
-- MESURE 20261213631100 (zwilling_messung_stand) date chaque source par sa dernière écriture. Pour « schaden » (profil
-- fuhrpark), elle prenait aussi la dernière date de public.arbeitsunfaelle (déclaration, traitement, archivage) : le
-- Fuhrpark voyait bouger la date dès qu'un accident était déclaré ou traité — le canal que 20261213650200 a fermé pour
-- les cas eux-mêmes (le registre n'est ouvert qu'au droit lesen.verbandbuch : Verwaltung, Lohn, GF, Administrator).
-- Désormais : « unfall » (Verwaltung) comme avant ; « schaden » ne lit la date du Verbandbuch que si l'appelant porte
-- lesen.verbandbuch. Corps repris de 631100 (MESURE @5c6b9d4c7a) mot pour mot, cette condition mise à part ; mêmes
-- droits (service_role seul). Conditionnelle : rien si la fonction de MESURE est absente.
-- Aucune donnée lue ni écrite, aucune clé allumée, rien d'effacé.
-- ROLLBACK : supabase/rollback/20261213720200_q7d_messung_stand_verbandbuch_inverse.sql (le corps de 631100).
-- BANC : src/__tests__/q7-securite-1213/q7c-branches-1213-pglite.test.js ③
-- =============================================================================
do $q7d$
begin
  if to_regprocedure('public.zwilling_messung_stand(text)') is not null then
    execute $f$
create or replace function public.zwilling_messung_stand(p_ziel text)
returns timestamptz language plpgsql stable security definer set search_path = '' as $$
declare
  v_keys text[];
  v_t timestamptz;
  v_x timestamptz;
begin
  v_keys := case p_ziel
    when 'au_3t' then array['state:antraege']
    when 'vorschuss' then array['state:sonstige_antraege']
    when 'notenpunkte' then array['state:fuelreq', 'state:notation']
    when 'schaden' then array['state:fuhrpark']
    when 'unfall_ursache' then array['state:nichtkonformitaeten']
    when 'miete' then array['state:material']
    when 'leer' then array['state:unterkunft', 'state:unterkunft_vertraege']
    when 'fahrt_person' then array['state:fahrgemeinschaften']
    when 'wirtschaft' then array['state:projekte']
    else '{}'::text[] end;
  select max(a.updated_at) into v_t from public.app_state a where a.key = any (v_keys);
  -- Q7d (720200) : la date du Verbandbuch ne date la source « schaden » (Fuhrpark) que pour qui porte lesen.verbandbuch
  if (p_ziel = 'unfall' or (p_ziel = 'schaden' and coalesce(public.hat_recht_fuer(auth.uid(), 'lesen.verbandbuch'), false)))
     and to_regclass('public.arbeitsunfaelle') is not null then
    select max(greatest(a.gemeldet_am, coalesce(a.bearbeitet_am, a.gemeldet_am), coalesce(a.archiviert_am, a.gemeldet_am)))
      into v_x from public.arbeitsunfaelle a;
    v_t := greatest(v_t, v_x);
  end if;
  if p_ziel = 'diagnose' and to_regclass('public.client_fehler_zaehler') is not null then
    select max(z.tag)::timestamptz into v_x from public.client_fehler_zaehler z;
    v_t := greatest(v_t, v_x);
  end if;
  if p_ziel = 'anpassung' then
    select max(f.letzte_am) into v_x from public.zwilling_fakten f where f.quelle = 'ereignis' and f.herkunft = 'planaenderung';
    v_t := greatest(v_t, v_x);
  end if;
  if p_ziel in ('anpassung', 'wirtschaft', 'notenpunkte') then
    select max(g.am) into v_x from public.zwilling_messung_geste g
     where g.art = case p_ziel when 'anpassung' then 'belegung_angepasst' when 'wirtschaft' then 'wirtschaft_geprueft' else 'notenpunkt_abgelehnt' end;
    v_t := greatest(v_t, v_x);
  end if;
  return v_t;
end;
$$
    $f$;
    revoke all on function public.zwilling_messung_stand(text) from public, anon, authenticated;
    grant execute on function public.zwilling_messung_stand(text) to service_role;
  end if;
end
$q7d$;
