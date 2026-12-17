-- =============================================================================
-- 20261217201200 · C8 rouges de la pose 1217 (REPRISE, 17.12.2026) — signale_v2_plan.ablauf suit le catalogue du code de la pose.
-- La pose 1217 a régénéré le catalogue (rassembler.mjs, 535 Abläufe) : les Abläufe tirés du SCAN que 15 signaux citaient
-- (notation_kv__3, ln_roh, verwaltung_kv, lib_nkroh, …) sont désormais couverts par les dissections, sous d'autres ids ;
-- src/modules/signale1216/signalPlan.js les renvoie au pas de même profil (banc signalPlan-1216 ②, ③) et 20261216300000 est
-- régénérée (bases neuves). Ici, pour les bases POSÉES (prod, staging) : la seule colonne `ablauf`, par égalité sur la clé
-- `typ`, 12 ligne(s) ; profils, canal et Fristen inchangés. Deux signaux restent sans pas, avec leur raison (ohneAblauf) :
-- ln_freigabe_ohne_empfaenger (le Empfänger est réglé par GF/Admin) et tagesbericht_erinnerung (aucun pas « jedes »).
-- Aucune fonction serveur ne lit signale_v2_plan.ablauf (stocké seulement) : aucun effet sur l'envoi. Idempotente.
-- Inverse : supabase/rollback/20261217201200_signale_v2_plan_ablauf_inverse.sql.
-- =============================================================================
update public.signale_v2_plan as p set ablauf = v.ablauf
  from (values
    ('ln_abgelehnt', 'd2_ln_klaerung#1'::text),
    ('ln_abgelehnt_eskalation', 'd2_ln_klaerung#1'::text),
    ('ln_digital_zurueckgesetzt', 'd2_ln_dossier_phase#1'::text),
    ('ln_klaerung_ueberfaellig', 'd2_ln_klaerung#1'::text),
    ('ma_nachweis_eingereicht', 'd4_verwaltung_personalakte_dokument#2'::text),
    ('nachweis_eingereicht', 'd4_verwaltung_personalakte_dokument#2'::text),
    ('notenvorschlag_offen', 'd2_notation_vorschlag_entscheiden#2'::text),
    ('plan_lv', 'projekte_ablauf_lv_lose_fuehren#2'::text),
    ('statistik_daten_unvollstaendig', 'd4_statistik_befund#1'::text),
    ('stellungnahme_erinnerung', 'd2_notation_schuldfrage#1'::text),
    ('stellungnahme_ohne_antwort', 'd2_notation_schuldfrage#1'::text),
    ('tagesbericht_erinnerung', null::text)
  ) as v (typ, ablauf)
 where p.typ = v.typ and p.ablauf is distinct from v.ablauf;
