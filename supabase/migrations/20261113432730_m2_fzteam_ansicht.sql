-- ============================================================================
-- 20261112431250 · fzteam — « Fahrzeuge meines Teams » pour le Teamleiter (M2.u-app3-a)
-- NUMÉRO PROPOSÉ dans la réserve M2 431200-431290 : À CONFIRMER PAR A.mig avant toute pose.
--
-- Décision du PROPRIÉTAIRE (12.11.2026 14:18Z, passation/A/DECISIONS.md:47) : le Teamleiter
-- reçoit « Fahrzeuge meines Teams » en LECTURE SEULE ; son équipe = les MA qu'il a dans le plan
-- de la semaine (option A) ; aucun droit d'écriture Fuhrpark ; sous interrupteur AUS.
--
-- Ce que cette migration fait (et seulement cela) :
--   ① la ligne de catalogue ansicht.fzteam (art « ansicht », standard teamleiter), copie exacte de
--     src/lib/rechteKatalog.js — NACH_W4 (scripts/w4/rechte-saat.mjs) : la W4 posée ne bouge pas ;
--   ② role_permissions (teamleiter, ansicht.fzteam) : le MENU, rien d'autre.
-- Un droit ansicht.* ne lit AUCUNE donnée par lui-même. La lecture (véhicules et permis de l'équipe
-- seulement) passe par la RPC team_fahrzeuge_lesen, migration à part 20261112431260 (voie (b), M2 14:36Z).
-- L'app ne montre la vue que sous read_from["fuhrpark:team_sicht"]="ein" (lib/roles.js l.570).
-- Aucun retrait de droit. Idempotente (on conflict do nothing).
-- Retour : l'interrupteur read_from["fuhrpark:team_sicht"] reste ou repasse AUS (l'app cache la vue,
--          et la RPC 20261112431260 ne rend rien). Aucun DELETE en prod (règle permanente).
-- ============================================================================

insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
  ('ansicht.fzteam', 'ansicht', 'Fuhrpark', 'Menü: Fahrzeuge meines Teams', 'Sieht den Menüpunkt „Fahrzeuge meines Teams“ und kann die Seite öffnen.', array['teamleiter']::text[], array[]::text[])
on conflict (recht) do nothing;

insert into public.role_permissions (rolle, permission) values
  ('teamleiter', 'ansicht.fzteam')
on conflict do nothing;
