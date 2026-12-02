-- =============================================================================
-- 20261202000300 · NETZ — PERF (lot « m9/netz-perf ») ① : LES INDEX QUI MANQUAIENT AU MOTEUR ET À SES ÉCRANS.
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO. Prérequis : 20261201001000 … 20261201004200 (posées telles quelles).
--
-- AUCUNE CLÉ : des index, rien d'autre. Aucune fonction, aucune donnée, aucun droit touchés ; le résultat de CHAQUE requête
-- est le même (un index ne change que le plan). Seulement des tables du Netz que le MOTEUR écrit (netz_motor_aktionen,
-- netz_motor_vorgaenge) : aucune table qu'une requête d'utilisateur écrit en masse (app_state, notifications,
-- tagesbericht_* : intouchées — aucun coût ajouté au chemin d'une requête d'utilisateur). Les seules écritures humaines sur
-- ces deux tables sont les décisions de la Leitung (une ligne par geste) : une entrée d'index de plus, O(1).
--
-- MESURÉ (banc src/lib/zwilling/__tests__/netz-perf-1202-pglite.test.js, PGlite, 500 dossiers suivis, 13 Abläufe, 3 mois) :
--   ① netz_motor_aktionen_weiter_offen — le passage ⓑ (observer les dossiers) cherchait, PAR dossier, un relais en
--      attente (aktion = 'weitergeben', ablauf_id, anlass, nr, zustand wartet / vorgeschlagen) : un parcours COMPLET du journal
--      (15 000 lignes) × 500 dossiers = l'essentiel des 2,3 s du passage. Index partiel : quelques lignes.
--   ② netz_motor_aktionen_erstellt / _erledigt, netz_motor_vorgaenge_eroeffnet / _geschlossen — les fenêtres
--      « erstellt_am >= von OR erledigt_am >= von OR zustand … » de netz_zwilling_verlauf_roh (et de la Steuerung qui en tire
--      l'empreinte) : un parcours complet par branche → un BitmapOr.
--   ③ netz_motor_aktionen_leitung_offen / _leitung_entschieden — les deux listes de netz_leitung_lesen (« offen », 200 ;
--      « entschieden », 30) triées sans tri du journal entier.
-- Inverse : supabase/rollback/20261202000300_netz_perf_indizes_inverse.sql (JAMAIS JOUÉ D'OFFICE ; refuse 55000 tant
-- qu'une clé netz:* est "an" ; drop index if exists de CES index seulement — aucune donnée).
-- Fiche : docs/schalter/netz-perf-1202.md
-- =============================================================================

-- ① M9 (02.12) netz-perf : le relais en attente d'un dossier (hier : parcours du journal entier par dossier)
create index if not exists netz_motor_aktionen_weiter_offen on public.netz_motor_aktionen (ablauf_id, anlass, nr)
  where aktion = 'weitergeben' and zustand in ('wartet', 'vorgeschlagen');

-- ② M9 (02.12) netz-perf : les fenêtres du verlauf (hier : parcours complet par branche de l'OR)
create index if not exists netz_motor_aktionen_erstellt on public.netz_motor_aktionen (erstellt_am);
create index if not exists netz_motor_aktionen_erledigt on public.netz_motor_aktionen (erledigt_am) where erledigt_am is not null;
create index if not exists netz_motor_aktionen_offen on public.netz_motor_aktionen (zustand) where zustand in ('vorgeschlagen', 'wartet');
create index if not exists netz_motor_vorgaenge_eroeffnet on public.netz_motor_vorgaenge (eroeffnet_am);
create index if not exists netz_motor_vorgaenge_geschlossen on public.netz_motor_vorgaenge (geschlossen_am) where geschlossen_am is not null;

-- ③ M9 (02.12) netz-perf : les listes de la Leitung (hier : tri du journal entier)
create index if not exists netz_motor_aktionen_leitung_offen on public.netz_motor_aktionen (erstellt_am desc, id)
  where not simuliert and zustand in ('vorgeschlagen', 'wartet');
create index if not exists netz_motor_aktionen_leitung_entschieden on public.netz_motor_aktionen (erledigt_am desc nulls last, id)
  where not simuliert and erledigt_von is not null and erledigt_von <> 'motor';
