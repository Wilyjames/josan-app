-- =============================================================================
-- INVERSE de 20261130230300_team_tausch_archiviert.sql — vague 3, lot F3 (C22), 30.11.2026
-- JAMAIS JOUÉ D'OFFICE. Rend l'état d'avant : EXECUTE rendu à authenticated (comme 20261108200000 et
-- 20261111423410), chaque Tausch « archiviert » reprend l'état ouvert qu'il avait (sa dernière ligne de Verlauf
-- avant l'archivage : vorgeschlagen ou angenommen), puis team_tausch.status reprend sa liste d'origine.
-- Les lignes de Verlauf « archiviert » RESTENT (pas de DELETE : elles datent un fait). La liste de
-- team_tausch_verlauf.aktion reprend sa forme d'origine quand AUCUNE ligne « archiviert » n'existe (la prod :
-- 0 ligne mesurée le 30.11, l'inverse y est donc exact) ; sinon elle garde « archiviert » (sans DELETE, la
-- contrainte d'origine refuserait ces lignes). Le commentaire de table est retiré.
-- =============================================================================
update public.team_tausch t set status = coalesce((
    select v.aktion from public.team_tausch_verlauf v
     where v.tausch_id = t.id and v.aktion in ('vorgeschlagen', 'angenommen')
     order by v.am desc, v.id desc limit 1), 'vorgeschlagen')
 where t.status = 'archiviert';

alter table public.team_tausch drop constraint if exists team_tausch_status_check;
alter table public.team_tausch add constraint team_tausch_status_check
  check (status in ('vorgeschlagen', 'angenommen', 'abgelehnt', 'zurueckgezogen', 'genehmigt', 'verworfen', 'hinfaellig'));

do $$
begin
  if not exists (select 1 from public.team_tausch_verlauf where aktion = 'archiviert') then
    alter table public.team_tausch_verlauf drop constraint if exists team_tausch_verlauf_aktion_check;
    alter table public.team_tausch_verlauf add constraint team_tausch_verlauf_aktion_check
      check (aktion in ('vorgeschlagen', 'angenommen', 'abgelehnt', 'zurueckgezogen', 'genehmigt', 'verworfen', 'hinfaellig'));
  end if;
end $$;

grant execute on function public.team_tausch_vorschlagen(text, text, int, int, int, text, text) to authenticated, service_role;
grant execute on function public.team_tausch_antworten(text, boolean, text) to authenticated, service_role;
grant execute on function public.team_tausch_zurueckziehen(text) to authenticated, service_role;
grant execute on function public.team_tausch_entscheiden(text, boolean, text) to authenticated, service_role;
grant execute on function public.team_tausch_lesen() to authenticated, service_role;
grant execute on function public.team_tausch_lesen_seite(timestamptz, text, int) to authenticated, service_role;

comment on table public.team_tausch is null;
