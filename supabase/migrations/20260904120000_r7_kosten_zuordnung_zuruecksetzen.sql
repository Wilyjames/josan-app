-- =============================================================================
--  R7 (04.09.2026) — kosten_zuordnung_zuruecksetzen : LE RETOUR MANQUANT.
--
--  CE QUI MANQUAIT, ET CE QUE ÇA COÛTAIT. La migration p7
--  (20260718700000_p7_statistik_rentabilitaet.sql) donne TROIS RPC à la
--  décision de Zuordnung — `kosten_zuordnung_bestaetigen` (:230),
--  `kosten_zuordnung_manuell` (:238) et `kosten_zuordnung_ablehnen` (:254) —
--  et AUCUNE pour la défaire. Côté client, `statistikRepository.zuordnungSetzen`
--  sait pourtant remettre une position à `vorschlag` : sous `dualSchreiben`,
--  le KV effaçait la décision et le serveur la GARDAIT. Une facture « refusée
--  puis re-ouverte » restait `abgelehnt` en base, sa Baustelle restait vide, et
--  la rentabilité du serveur ne disait plus la même chose que l'écran.
--  La porte cliente le DISAIT déjà (elle rend `serverOffen: true`, l'écran
--  affiche « Server noch nicht zurückgesetzt ») — dire le désaccord valait
--  mieux que le taire, mais ce n'est pas le réparer. Ceci le répare.
--
--  JUMELLE EXACTE de `kosten_zuordnung_ablehnen` : mêmes garde
--  (`authorize('kosten.zuordnen')`), même `security definer`, même
--  `search_path`, même mémoire d'idempotence `client_request_id`, même
--  `log_event` dans la transaction. Le 2e paramètre est `text default null`
--  comme chez sa jumelle (et non `uuid`) : le client envoie `uid()`, une
--  chaîne, et la colonne `kosten_zuordnungen.client_request_id` est `text
--  unique` (p7:112). Une signature `uuid` aurait obligé le client à parler
--  deux langages selon la RPC appelée.
--
--  CE QU'ELLE FAIT, ET CE QU'ELLE NE FAIT PAS. Elle repose le statut sur
--  `vorschlag` et efface la cible + l'empreinte du décideur : la ligne
--  redevient EXACTEMENT ce qu'elle était à sa naissance (trigger
--  `kosten_position_vorschlag`, p7:123) — une file à prüfen. Elle ne touche
--  NI `vorschlag_baustelle_id` (la proposition automatique appartient à la
--  remontée, pas au décideur), NI les colonnes `verbucht_*` : celles-ci sont
--  la mémoire de ce qui a été porté dans `agg_kosten_baustelle`, et c'est le
--  trigger de comptabilisation qui les tient — les remettre à la main
--  déséquilibrerait l'agrégat des deux côtés.
--
--  APPLICATION : par Wilfrid. Tant qu'elle n'est pas appliquée, le client
--  tente l'appel, l'échec est ATTRAPÉ, et la porte continue de rendre
--  `serverOffen: true` (repli explicite, statistik/repository.js).
-- =============================================================================

create or replace function public.kosten_zuordnung_zuruecksetzen(
  p_zuordnung uuid,
  p_client_request_id text default null
)
returns public.kosten_zuordnungen
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_row public.kosten_zuordnungen;
begin
  if not public.authorize('kosten.zuordnen') then
    raise exception 'Keine Berechtigung (kosten.zuordnen)' using errcode = '42501';
  end if;
  update public.kosten_zuordnungen
    set status = 'vorschlag',
        ziel_baustelle_id = null,
        entschieden_von = null,
        entschieden_am = null,
        client_request_id = coalesce(client_request_id, p_client_request_id)
    where id = p_zuordnung
    returning * into v_row;
  if v_row.id is null then raise exception 'Zuordnung % nicht gefunden', p_zuordnung; end if;
  perform public.log_event('kosten.zuordnung_zurueckgesetzt', 'kosten_zuordnungen', v_row.id, '{}'::jsonb);
  return v_row;
end $$;

grant execute on function public.kosten_zuordnung_zuruecksetzen(uuid, text) to authenticated, service_role;

comment on function public.kosten_zuordnung_zuruecksetzen(uuid, text) is
  'Défait une décision de Zuordnung : la position retourne dans la file des Vorschläge (Wortlaut §20). Jumelle de kosten_zuordnung_ablehnen.';
