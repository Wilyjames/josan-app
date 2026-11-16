-- =============================================================================
--  G40 · L'EINSATZLEITUNG NE VOIT EN AUCUN CAS LES SALAIRES.
--
--  DÉCISION EXPLICITE DE WILFRID (09.11.2026, ~07:10Z, relayée par A, kzwp) :
--  « l'Einsatzleitung ne voit en aucun cas les salaires (G40) ».
--  Elle REMPLACE la décision Q23 du 02.09.2026 (20260902190000_q23_lohn_lesen_
--  einsatzleitung.sql), qui donnait `lohn.select` à l'Einsatzleitung pour le suivi.
--  C'est un retrait de droit, et il est voulu : décision nommée du propriétaire.
--
--  CE QUI EST RETIRÉ AU SEUL PROFIL einsatzleiter (quatre permissions, rien d'autre) :
--   · lohn.select                — les neuf clés de paie (lohnfreigabe,
--                                  azkkorrektur, lohnkosten …), Q23 ;
--   · lohn.saetze_lesen          — les taux horaires (state:lohnsaetze,
--                                  state:lohnkonditionen, lohn_stundensaetze),
--                                  20261027040600 ;
--   · sonder.plan_lohnschaetzung — le bandeau « Lohn geschätzt » du Plan,
--                                  20261028030000 ;
--   · ansicht.lohnauto           — le menu « Lohn (automatisch) », le suivi,
--                                  20261028030000 (W4, ligne einsatzleiter).
--  Et le Standard du catalogue (rechte_katalog) de ces deux derniers ne nomme
--  plus l'einsatzleiter : un « standard » remis ne le lui rend pas.
--  Côté client, la même décision retire la vue `lohnauto` (src/lib/roles.js,
--  DISPO_ALLOW einsatzleiter) et le standard de sonder.plan_lohnschaetzung
--  (src/lib/rechteKatalog.js).
--
--  CE QUI RESTE (non touché) : les heures (durchfuehrung, zeitbefund), la
--  réponse aux Lohnklärungen (lohnklaerung.antworten : une question sur des
--  HEURES), et abschluss.summen_lesen, droit commun des seize profils.
--  Les autres rôles ne changent pas.
--
--  Rejouable : un delete ciblé (rôle + permission) ne fait rien la 2e fois.
--  ROLLBACK (rend l'état Q23) :
--    insert into public.role_permissions (rolle, permission) values
--      ('einsatzleiter','lohn.select'), ('einsatzleiter','lohn.saetze_lesen'),
--      ('einsatzleiter','sonder.plan_lohnschaetzung'), ('einsatzleiter','ansicht.lohnauto')
--      on conflict do nothing;
--    update public.rechte_katalog set standard = array['master','chefin','einsatzleiter','lohn','qm']
--     where recht = 'ansicht.lohnauto';
--    update public.rechte_katalog set standard = array['master','chefin','einsatzleiter']
--     where recht = 'sonder.plan_lohnschaetzung';
-- =============================================================================

delete from public.role_permissions
 where rolle = 'einsatzleiter'
   and permission in ('lohn.select', 'lohn.saetze_lesen', 'sonder.plan_lohnschaetzung', 'ansicht.lohnauto');

update public.rechte_katalog set standard = array_remove(standard, 'einsatzleiter')
 where recht in ('ansicht.lohnauto', 'sonder.plan_lohnschaetzung');
