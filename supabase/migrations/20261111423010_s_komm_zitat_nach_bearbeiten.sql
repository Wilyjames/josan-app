-- =============================================================================
-- M2.s-komm · S-KOMM-03 (11.11.2026) — une citation montre le texte CORRIGÉ du
-- message cité, plus l'ancien.
-- =============================================================================
-- CONSTAT : team_gruppe_zitat_senden / team_alle_zitat_senden recopient le texte
--  du message cité dans `zitat` (jsonb) au moment de l'envoi. team_nachricht_
--  bearbeiten (20261109112200) corrige le message mais pas ses copies : après une
--  correction (« Passwort 1234 am Tor » → « Bitte am Tor klingeln »), l'ANCIEN
--  texte reste lisible par tout le fil dans chaque citation
--  (20261109111000_komm12_zitat_alle_gruppen.sql:69 et :123).
-- QUOI : les deux LECTURES (team_gruppe_zitate, team_alle_zitate) : si le message
--  cité a été corrigé (bearbeitet_am non nul), la citation rend son texte ACTUEL
--  (public.team_zitat_text, même coupe à 140 signes). Message cité retiré ou
--  disparu : inchangé (texte retiré, zurueckgezogen = true). Aucune donnée écrite :
--  la colonne `zitat` n'est pas touchée (pas d'UPDATE, pas de DELETE).
-- DROITS : inchangés. Personne ne perd un droit : c'est le texte que l'auteur a
--  lui-même remplacé qui cesse d'être servi (même règle que le fil).
-- ROLLBACK : rejouer les deux blocs de 20261109111000.
-- Banc : src/__tests__/m2-s-komm/s-komm-03-zitat-nach-bearbeiten-pglite.test.js
-- =============================================================================

create or replace function public.team_gruppe_zitate(p_gruppe uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.team_gruppe_ich();
begin
  if not public.team_gruppe_mitglied(p_gruppe, ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_object_agg(n.id, case when c.id is null or c.zurueckgezogen is not null
                                       then (n.zitat - 'text') || jsonb_build_object('zurueckgezogen', true)
                                       when c.bearbeitet_am is not null
                                       then n.zitat || jsonb_build_object('text', public.team_zitat_text(c.text))
                                       else n.zitat end)
      from public.team_gruppen_nachrichten n
      left join public.team_gruppen_nachrichten c on c.id = n.zitat ->> 'id' and c.gruppe = n.gruppe
     where n.gruppe = p_gruppe and n.zitat is not null and n.zurueckgezogen is null), '{}'::jsonb);
end $$;

create or replace function public.team_alle_zitate(p_seit timestamptz default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not public.team_alle_mitglied(ich) then return null; end if;
  return coalesce((
    select jsonb_object_agg(n.id, case when c.id is null or c.zurueckgezogen_am is not null
                                       then (n.zitat - 'text') || jsonb_build_object('zurueckgezogen', true)
                                       when c.bearbeitet_am is not null
                                       then n.zitat || jsonb_build_object('text', public.team_zitat_text(c.text))
                                       else n.zitat end)
      from public.team_alle_nachrichten n
      left join public.team_alle_nachrichten c on c.id = n.zitat ->> 'id'
     where n.zitat is not null and n.zurueckgezogen_am is null and (p_seit is null or n.ts > p_seit)), '{}'::jsonb);
end $$;
