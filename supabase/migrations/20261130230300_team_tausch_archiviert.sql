-- =============================================================================
-- 20261130230300 · VAGUE 3 · LOT F3 (C22-TAUSCH) — LA VOIE team_tausch_* EST ARCHIVÉE, SANS DELETE.
-- =============================================================================
-- CONSTAT (prod train53 @264be35ca3, lecture seule, 30.11) :
--   · team_tausch : 0 ligne ; team_tausch_verlauf : 0 ligne (count group by status / aktion).
--   · Aucun appelant client n'alimente la voie : `team_tausch_vorschlagen` n'a aucun appelant, `entscheiden`
--     aucun écran ; « Tausch an mich » passe par les Anträge depuis BA-04 (tauschAntragRoute.js, 12.11).
--     Le client lisait encore team_tausch_lesen (teamLeser.js, fuerDichPalette.js) : une lecture toujours vide.
--     Le même lot coupe cette lecture côté client (tauschRepository.lesen rend { sicht: null, eintraege: [] }).
--   · Les six RPC client gardaient EXECUTE pour authenticated (has_function_privilege, prod).
-- LE GESTE (fiche BA04 « à archiver » : révoquer l'exécution, puis classer ; migration NEUVE, aucune réécriture) :
--   ① un statut logique « archiviert » est admis par team_tausch.status et team_tausch_verlauf.aktion ;
--   ② chaque Tausch encore OUVERT (vorgeschlagen, angenommen) passe en « archiviert », avec sa ligne de Verlauf
--     (profil null : geste du système). Les états déjà tranchés (abgelehnt, genehmigt, …) restent tels quels :
--     ils datent une décision. En prod : 0 ligne concernée (mesuré avant d'écrire). Rejouer = 0 ligne ;
--   ③ EXECUTE retiré à authenticated (et public, anon) pour team_tausch_vorschlagen, _antworten,
--     _zurueckziehen, _entscheiden, _lesen, _lesen_seite. service_role garde l'exécution (banc, reprise).
--   Les fonctions ne sont PAS redéfinies (corps prod inchangés, md5 relevés au rapport). Aucune table retirée,
--   aucune classe de table changée (tabellen_klassen : 'betrieb' reste ; la sauvegarde n'est pas touchée).
-- ORDRE DE POSE : le client du même lot (qui ne lit plus team_tausch_lesen) AVANT cette migration ; sinon un
--   client ancien recevrait 42501 à la lecture « Für dich » (team:tausch_403_text_1121 = an : texte « Tausch ist
--   für dein Konto gerade nicht verfügbar »).
-- PAS DE DELETE. Idempotent (drop constraint if exists / add ; update filtré ; revoke rejouable).
-- PAIE : aucun lien.
-- ROLLBACK : supabase/rollback/20261130230300_team_tausch_archiviert_inverse.sql
-- BANC : src/__tests__/v3-f3/c22-team-tausch-archiviert-pglite.test.js
-- =============================================================================

-- ① le statut logique
alter table public.team_tausch drop constraint if exists team_tausch_status_check;
alter table public.team_tausch add constraint team_tausch_status_check
  check (status in ('vorgeschlagen', 'angenommen', 'abgelehnt', 'zurueckgezogen', 'genehmigt', 'verworfen', 'hinfaellig', 'archiviert'));
alter table public.team_tausch_verlauf drop constraint if exists team_tausch_verlauf_aktion_check;
alter table public.team_tausch_verlauf add constraint team_tausch_verlauf_aktion_check
  check (aktion in ('vorgeschlagen', 'angenommen', 'abgelehnt', 'zurueckgezogen', 'genehmigt', 'verworfen', 'hinfaellig', 'archiviert'));

-- ② les Tausch encore ouverts sont archivés (une ligne de Verlauf chacun)
with archiviert as (
  update public.team_tausch set status = 'archiviert'
   where status in ('vorgeschlagen', 'angenommen')
  returning id
)
insert into public.team_tausch_verlauf (tausch_id, profil, aktion)
select a.id, null, 'archiviert' from archiviert a;

-- ③ plus d'exécution côté client
revoke execute on function public.team_tausch_vorschlagen(text, text, int, int, int, text, text) from public, anon, authenticated;
revoke execute on function public.team_tausch_antworten(text, boolean, text) from public, anon, authenticated;
revoke execute on function public.team_tausch_zurueckziehen(text) from public, anon, authenticated;
revoke execute on function public.team_tausch_entscheiden(text, boolean, text) from public, anon, authenticated;
revoke execute on function public.team_tausch_lesen() from public, anon, authenticated;
revoke execute on function public.team_tausch_lesen_seite(timestamptz, text, int) from public, anon, authenticated;
grant execute on function public.team_tausch_vorschlagen(text, text, int, int, int, text, text) to service_role;
grant execute on function public.team_tausch_antworten(text, boolean, text) to service_role;
grant execute on function public.team_tausch_zurueckziehen(text) to service_role;
grant execute on function public.team_tausch_entscheiden(text, boolean, text) to service_role;
grant execute on function public.team_tausch_lesen() to service_role;
grant execute on function public.team_tausch_lesen_seite(timestamptz, text, int) to service_role;

comment on table public.team_tausch is
  '30.11.2026 · C22 : voie archivée (RPC client révoquées, Tausch ouverts → archiviert). « Tausch an mich » vit dans les Anträge (BA-04).';
