-- =============================================================================
-- INVERSE de 20261126250000 · TAGESBERICHT — la table signal → fonction → tâche sur les fonctions réelles.
-- Jamais joué d'office. Remet tagesbericht_vorrat_standard() à la définition posée par 20261125210000 ②bis À L'OCTET
-- (27 lignes, fonctions d'avant), mêmes droits (service_role seul). Aucune table, aucune donnée touchée : les lignes
-- posées par la GF (tagesbericht_signale) restent. À jouer AVEC le client remis à la table de 27 lignes.
-- =============================================================================

create or replace function public.tagesbericht_vorrat_standard()
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select '[
    {"typ": "schicht_problem", "funktion_id": "disposition", "aufgabe": "Schichten mit Problem klären"},
    {"typ": "schicht_unbestaetigt", "funktion_id": "disposition", "aufgabe": "Bestätigungen nachfassen"},
    {"typ": "einweisung_fehlt", "funktion_id": "disposition", "aufgabe": "Einweisungen vor Einsatz sichern"},
    {"typ": "fahrt_nach_planaenderung", "funktion_id": "disposition", "aufgabe": "Fahrgemeinschaften nach Planänderung"},
    {"typ": "unterkunft_fehlt", "funktion_id": "unterkunft", "aufgabe": "Unterkünfte buchen"},
    {"typ": "ln_fehlt", "funktion_id": "ln", "aufgabe": "LN der Woche einsammeln"},
    {"typ": "ln_abgelehnt", "funktion_id": "ln", "aufgabe": "Abgelehnte LN nachfassen"},
    {"typ": "ln_korrektur_angefordert", "funktion_id": "ln", "aufgabe": "Abgelehnte LN nachfassen"},
    {"typ": "ln_scan_ohne_zuordnung", "funktion_id": "ln", "aufgabe": "LN-Postfach abarbeiten"},
    {"typ": "ln_freigabe_ohne_empfaenger", "funktion_id": "ln", "aufgabe": "LN-Postfach abarbeiten"},
    {"typ": "ln_unterschrift_fehlt", "funktion_id": "ln", "aufgabe": "LN-Postfach abarbeiten"},
    {"typ": "ln_ruecklauf_zu_pruefen", "funktion_id": "ln", "aufgabe": "LN-Postfach abarbeiten"},
    {"typ": "ln_zuordnung_abweichung", "funktion_id": "ln", "aufgabe": "LN-Postfach abarbeiten"},
    {"typ": "kraftstoff_offen", "funktion_id": "tank", "aufgabe": "Kraftstoff-Anfragen entscheiden"},
    {"typ": "beleg_fehlt", "funktion_id": "tank", "aufgabe": "Tankbelege nachfassen"},
    {"typ": "ma_nicht_planbar", "funktion_id": "verwaltung", "aufgabe": "Sperren wegen Nachweisen lösen"},
    {"typ": "pflicht_vor_einsatz", "funktion_id": "verwaltung", "aufgabe": "Sperren wegen Nachweisen lösen"},
    {"typ": "nachweis_laeuft_ab", "funktion_id": "verwaltung", "aufgabe": "Ablaufende Nachweise erneuern"},
    {"typ": "kontrolle_offen", "funktion_id": "verwaltung", "aufgabe": "Kontrollen vervollständigen"},
    {"typ": "material_nicht_bereit", "funktion_id": "material", "aufgabe": "Material bereitstellen"},
    {"typ": "material_rueckgabe_ueberfaellig", "funktion_id": "material", "aufgabe": "Rückgaben einfordern"},
    {"typ": "fahrzeug_tuev_laeuft_ab", "funktion_id": "fuhrpark", "aufgabe": "TÜV-Termine vereinbaren"},
    {"typ": "fuehrerschein_laeuft_ab", "funktion_id": "fuhrpark", "aufgabe": "Führerscheine prüfen"},
    {"typ": "nk_wirksamkeit_offen", "funktion_id": "qm", "aufgabe": "Abweichungen bearbeiten"},
    {"typ": "nk_frist_ueberschritten", "funktion_id": "qm", "aufgabe": "Abweichungen bearbeiten"},
    {"typ": "nk_bewertung_offen", "funktion_id": "qm", "aufgabe": "Abweichungen bearbeiten"},
    {"typ": "dokument_auffaelligkeit", "funktion_id": "verwaltung", "aufgabe": "Datencenter-Auffälligkeiten sichten"}
  ]'::jsonb
$$;
revoke all on function public.tagesbericht_vorrat_standard() from public, anon, authenticated;
grant execute on function public.tagesbericht_vorrat_standard() to service_role;
