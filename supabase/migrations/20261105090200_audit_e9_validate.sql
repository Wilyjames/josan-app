-- =============================================================================
-- AUDIT 05.11.2026 · LOT E9 · AUD-BACK-G6-013 — VALIDATE des 5 CHECK posés
-- NOT VALID par 20261105090000_audit_e9_status_check_4.sql (4) et
-- 20261105090100_audit_e9_warueck_status_st.sql (1).
--
-- Mesure à blanc (scripts/status-check-e9-trocken.mjs + comptage de `st` sur
-- bestaetigung_kv_rueckmeldungen, lecture seule) juste avant la pose : 0 ligne
-- hors liste sur les 5, en staging comme en prod. Validés le 05.11.2026 en
-- staging puis en prod (train 15, délégation du propriétaire), un par un.
-- Cette migration rend la reconstruction (PGlite) identique à la base réelle :
-- sans elle, db-manifest vergleich verrait 5 « NOT VALID ».
-- Idempotente : VALIDATE d'une contrainte déjà valide ne fait rien.
--
-- Retour arrière : aucun nécessaire (une contrainte validée se retire par les
-- « drop constraint » écrits en tête de 090000 et 090100).
-- Bancs : src/__tests__/audit-e9/*.test.js
-- =============================================================================
alter table public.fahrgemeinschaft_probleme validate constraint fahrgemeinschaft_probleme_typ_liste;
alter table public.kaskaden validate constraint kaskaden_art_liste;
alter table public.lohn_exporte validate constraint lohn_exporte_art_liste;
alter table public.dokumentationen validate constraint dokumentationen_art_liste;
alter table public.bestaetigung_kv_rueckmeldungen validate constraint bestaetigung_kv_rueckmeldungen_status_liste;
