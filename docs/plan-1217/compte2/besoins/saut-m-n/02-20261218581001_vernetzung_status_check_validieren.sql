-- =============================================================================
-- 20261218581001 · BESOIN compte 2 (saut-m-n/02, I118, 19.12.2026) — suite de 20261218581000 (ajout NOT VALID) :
-- le parcours de public.zwilling_auftraege pour valider zwilling_auftraege_status_check, sous SHARE UPDATE EXCLUSIVE
-- (lectures et écritures de la table continuent). Aucune donnée écrite, aucun droit. Paie : aucune.
-- Inverse : supabase/rollback/20261218581001_vernetzung_status_check_validieren_inverse.sql (rien à défaire : l'inverse de
-- 581000 retire et repose la contrainte, validée).
-- =============================================================================
set local lock_timeout = '5s';
alter table public.zwilling_auftraege validate constraint zwilling_auftraege_status_check;
