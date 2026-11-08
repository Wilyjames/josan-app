-- =============================================================================
-- AUDIT 05.11.2026 · LOT E8 · AUD-BACK-G6-013 — VALIDATE des 13 CHECK de statut
-- posés NOT VALID par 20261105070000_audit_e8_status_check_12.sql.
--
-- Mesure à blanc (scripts/status-check-12-trocken.mjs, lecture seule) juste
-- avant la pose : 0 ligne hors liste sur les 13, en staging comme en prod.
-- Validés le 05.11.2026 en staging puis en prod (train 13, go prod de Wilfrid),
-- un par un. Cette migration rend la reconstruction (PGlite) identique à la
-- base réelle : sans elle, db-manifest vergleich verrait 13 « NOT VALID ».
-- Idempotente : VALIDATE d'une contrainte déjà valide ne fait rien.
--
-- Retour arrière : aucun nécessaire (une contrainte validée se retire par le
-- « drop constraint » écrit en tête de 20261105070000).
-- Bank : src/__tests__/audit-e8/e8-status-check-12-pglite.test.js
-- =============================================================================
alter table public.kraftstoff_kv_eintraege validate constraint kraftstoff_kv_eintraege_status_liste;
alter table public.antraege_kv_eintraege validate constraint antraege_kv_eintraege_status_liste;
alter table public.antraege_kv_eintraege validate constraint antraege_kv_eintraege_typ_liste;
alter table public.koordination_kv_eintraege validate constraint koordination_kv_eintraege_status_liste;
alter table public.ln_kv_anfragen validate constraint ln_kv_anfragen_status_liste;
alter table public.notation_kv_eintraege validate constraint notation_kv_eintraege_status_liste;
alter table public.fahrgemeinschaft_vorschlaege validate constraint fahrgemeinschaft_vorschlaege_status_liste;
alter table public.statistik_entscheidung_verlauf validate constraint statistik_entscheidung_verlauf_status_liste;
alter table public.todo_status_verlauf validate constraint todo_status_verlauf_von_status_liste;
alter table public.todo_status_verlauf validate constraint todo_status_verlauf_nach_status_liste;
alter table public.unterkuenfte validate constraint unterkuenfte_status_liste;
alter table public.steuerfall_antworten validate constraint steuerfall_antworten_art_liste;
alter table public.fahrzeug_dokumente validate constraint fahrzeug_dokumente_art_liste;
