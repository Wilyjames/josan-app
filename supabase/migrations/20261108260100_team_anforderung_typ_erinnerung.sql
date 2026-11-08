-- =============================================================================
--  08.11.2026 · LAUF 4 · B.k7 — AN-08 : LE TYPE « erinnerung » DE L'ANFORDERUNG.
--  Décision de Wilfrid (03:40Z, par B) ; plage proposée 20261108260000-260999,
--  numéro sous réserve de A (on renumérote s'il le demande). Voie hotfix.
-- =============================================================================
--  QUOI : la Disposition peut envoyer une « Erinnerung » (un rappel, avec Frist
--  comme tout type) aux Mitarbeiter. Le MA répond « Gesehen » par la RPC
--  EXISTANTE team_anforderung_antworten(id, '{}') : tout type autre que la
--  checkliste passe déjà en « erledigt » avec une réponse vide. Rien d'autre :
--    · le CHECK de team_anforderung.typ gagne 'erinnerung' (les sept restent) ;
--    · team_anforderung_titel('erinnerung') = 'Erinnerung' (ce que lit le MA,
--      jamais « Aufgabe ») ;
--    · team_anforderung_fluss('erinnerung') = NULL : un rappel n'est relié à
--      aucun flux existant (choix prudent : le client ne propose aucun saut).
--  Les deux fonctions sont réécrites À L'IDENTIQUE pour les sept types (corps
--  de 20261108203000), avec une ligne de plus ; droits de 203100 reposés
--  (revoke public, anon ; grant authenticated, service_role).
--  Non touché : le client (src/modules/anforderungen/index.js garde ses sept
--  entrées ; le libellé vient du serveur) — l'écran est à un autre lot.
--  Aucune table neuve, pas de DELETE, pas de trigger. Rejouable.
--  Banc : src/__tests__/team-ma-dispo-k7/erinnerung-pglite.test.js.
--  ROLLBACK : rejouer les deux fonctions de 20261108203000 et le CHECK d'origine,
--    seulement si aucune ligne n'a typ = 'erinnerung'.
-- =============================================================================

alter table public.team_anforderung drop constraint if exists team_anforderung_typ_check;
alter table public.team_anforderung add constraint team_anforderung_typ_check
  check (typ in ('schicht_bestaetigen', 'ln_anfordern', 'tankbeleg_anfordern',
                 'verfuegbarkeit_abfragen', 'aushang_lesebestaetigung', 'checkliste', 'wochenplan_senden',
                 'erinnerung'));

create or replace function public.team_anforderung_titel(p_typ text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_typ
    when 'schicht_bestaetigen'      then 'Schicht bestätigen'
    when 'ln_anfordern'             then 'Leistungsnachweis senden'
    when 'tankbeleg_anfordern'      then 'Tankbeleg senden'
    when 'verfuegbarkeit_abfragen'  then 'Verfügbarkeit angeben'
    when 'aushang_lesebestaetigung' then 'Aushang lesen & bestätigen'
    when 'checkliste'               then 'Baustellen-Checkliste'
    when 'wochenplan_senden'        then 'Wochenplan ansehen'
    when 'erinnerung'               then 'Erinnerung'
  end;
$$;
revoke execute on function public.team_anforderung_titel(text) from public, anon;
grant execute on function public.team_anforderung_titel(text) to authenticated, service_role;

create or replace function public.team_anforderung_fluss(p_typ text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_typ
    when 'schicht_bestaetigen'      then 'bestaetigung'
    when 'wochenplan_senden'        then 'bestaetigung'
    when 'ln_anfordern'             then 'ln'
    when 'tankbeleg_anfordern'      then 'kraftstoff'
    when 'verfuegbarkeit_abfragen'  then 'verfuegbarkeit'
    when 'aushang_lesebestaetigung' then 'anschlaege'
    when 'checkliste'               then 'checkliste'
  end;   -- 'erinnerung' : aucun flux (NULL), voulu
$$;
revoke execute on function public.team_anforderung_fluss(text) from public, anon;
grant execute on function public.team_anforderung_fluss(text) to authenticated, service_role;
