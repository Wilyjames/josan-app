-- =============================================================================
-- W4 « RLS-Lesen » (27.10.2026) — ARMEMENT : state:fuelreq, state:notation,
-- state:fuhrpark et state:verwaltung ne se lisent plus en entier par le
-- Mitarbeiter
-- =============================================================================
-- ORDRE DE POSE (Deploy-Agent) : le CLIENT qui sait lire et écrire sa part
-- (src/lib/kvEigen.js, branché dans supabase.js) doit être en ligne AVANT ce
-- fichier. Un client d'avant, après ce fichier, montre au Mitarbeiter des
-- écrans vides (zéro ligne) et ses écritures se refusent (collision) — rien
-- ne s'écrase, mais rien ne passe. 20261027040010 à 040200 peuvent précéder
-- le client : ils ne retirent rien à personne.
--
-- QUI LIT, QUI ÉCRIT (mesuré dans le code, docs/W4-RLS-LESEN.md) : les quinze
-- profils Dispo lisent ces quatre clés par la coquille (Wächter, Lage,
-- Leitstand) et par les vues que tous portent (plan, postfach, datencenter,
-- dokumentation, todos) : les profils Dispo les gardent tous (*.daten_lesen, 040150). Le Mitarbeiter lit et écrit
-- sa part par app_state_eigen_lesen / _schreiben (20261027040100).
-- EFFET SUR L'ÉCRITURE : state:fuelreq est dans la matrice d'écriture (le
-- Mitarbeiter, sans drole, y retombait sur la lecture) ; state:notation et
-- state:fuhrpark retombent sur la lecture ; state:verwaltung garde
-- verwaltung.write. Le Mitarbeiter n'écrit donc plus le blob entier : il
-- passe par app_state_eigen_schreiben, qui ne touche que sa part.
-- LES MIROIRS kraftstoff_kv_eintraege, notation_kv_eintraege et
-- fuhrpark_kv_eintraege suivent (app_state_lesbar(quelle)).
--
-- ROLLBACK (désarmer sur le champ si un écran Dispo se vide) :
--   update public.app_state_lesematrix set scharf = false
--    where grundschluessel in ('state:fuelreq', 'state:notation', 'state:fuhrpark', 'state:verwaltung');
-- =============================================================================

insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('state:fuelreq', 'kraftstoff.daten_lesen', true,
   'W4 27.10.2026 : Kraftstoff (Anfragen, Belege, mouvements, Lohnabzuege de tous). Dispo : tous (coquille, plan, postfach, datencenter). Mitarbeiter : sa part, app_state_eigen_lesen.'),
  ('state:notation', 'notation.daten_lesen', true,
   'W4 27.10.2026 : notes et Stellungnahmen. Dispo : tous (PlanEdit, Postfach, StellungnahmeBanner). Mitarbeiter : ses Stellungnahmen sans les autres noms, aucune note (n°32).'),
  ('state:fuhrpark', 'fuhrpark.daten_lesen', true,
   'W4 27.10.2026 : Fuhrpark (permis, Zuordnungen, protocoles, couts). Dispo : tous (FuhrparkWaechter, PlanEdit). Mitarbeiter : vehicules, son permis, ses protocoles et demandes.'),
  ('state:verwaltung', 'verwaltung.daten_lesen', true,
   'W4 27.10.2026 : pieces du personnel, Urlaubskonten, Schulungen, PSA. Dispo : tous (Lage, PlanEdit, Todos). Mitarbeiter : sa part, lecture seule.')
on conflict (grundschluessel) do update
  set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz;
