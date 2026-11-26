-- =============================================================================
-- 20261126250000 · TAGESBERICHT — LA TABLE signal → fonction → tâche SUR LES FONCTIONS RÉELLES (Signale, capture GF).
-- En prod (clé tagesbericht:signale AN depuis le 26.11 20:43Z), 19 propositions sur 27 visaient des fonctions absentes du
-- Stamm (« disposition », « unterkunft », « ln »…). M8 a validé la table sur les fonctions RÉELLES (38 règles : les 27 de
-- T2 §4.3 puis les 11 des fiches C2, même ordre ; GO indépendant ; travail/M8/signale/mapping-signale.json). Ce fichier
-- recrée tagesbericht_vorrat_standard() À L'IDENTIQUE de ce tableau, pour que la jumelle du serveur et le client
-- (VORRAT_STANDARD de src/modules/tagesbericht/vorrat.js, banc : égalité sur les 38 lignes) comptent pareil.
-- =============================================================================
-- CE QUE CE FICHIER FAIT (rejouable ; AUCUNE table, AUCUNE donnée écrite, AUCUN droit neuf ou retiré ; AUCUN DELETE) :
--  ⓪ GARDE : la table d'origine (20261125210000) posée — tagesbericht_vorrat_standard() existe ; sinon P0001, rien posé.
--  ① tagesbericht_vorrat_standard() : la forme de 210000 ②bis à l'octet (language sql, immutable, search_path '',
--    mêmes droits : service_role seul ; jamais anon, authenticated ni public), seule la CONSTANTE change : 38 lignes ;
--    « aufgabe » null = sans tâche, voulu (aucune tâche ne porte un titre null : « Ohne feste Aufgabe »).
-- EFFET : pour un typ que la GF n'a pas posé, tagesbericht_vorrat_lesen et tagesbericht_vorrat_ruhe lisent la fonction
-- réelle ; une ligne de la GF (tagesbericht_signale) l'emporte toujours, même éteinte. Aucune règle de paie (banc).
-- ORDRE DE DÉPLOIEMENT : avec le client du même lot (VORRAT_STANDARD), après 20261126240000.
-- PAIE : aucun lien (aucune table de paie lue ni écrite ; tagesbericht_vorrat_ist_lohn reste la garde des lecteurs).
-- ROLLBACK : supabase/rollback/20261126250000_tagesbericht_vorrat_standard_reell_inverse.sql remet la constante de
-- 20261125210000 ②bis à l'octet. Banc : src/modules/tagesbericht/__tests__/vorrat-pglite.test.js ⑥bis.
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
do $garde$
begin
  if to_regprocedure('public.tagesbericht_vorrat_standard()') is null then
    raise exception '20261125210000_tagesbericht_vorrat doit être posée avant 20261126250000'
      using errcode = 'P0001';
  end if;
end
$garde$;

-- ① ---------------------------------------------------------------------------
create or replace function public.tagesbericht_vorrat_standard()
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select '[
    {"typ": "schicht_problem", "funktion_id": "einsatzleitung", "aufgabe": "Baustelle verfolgen"},
    {"typ": "schicht_unbestaetigt", "funktion_id": "einsatzleitung", "aufgabe": "Wochenplan senden und Bestätigungen nachhalten"},
    {"typ": "einweisung_fehlt", "funktion_id": "einsatzleitung", "aufgabe": null},
    {"typ": "fahrt_nach_planaenderung", "funktion_id": "einsatzleitung", "aufgabe": "Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen"},
    {"typ": "unterkunft_fehlt", "funktion_id": "rechnung_unterkunft", "aufgabe": "Unterkünfte suchen und buchen"},
    {"typ": "ln_fehlt", "funktion_id": "ln_ausgang", "aufgabe": "LN-Anforderungen senden und anmahnen"},
    {"typ": "ln_abgelehnt", "funktion_id": "ln_ausgang", "aufgabe": "LN pflegen"},
    {"typ": "ln_korrektur_angefordert", "funktion_id": "ln_ausgang", "aufgabe": "LN pflegen"},
    {"typ": "ln_scan_ohne_zuordnung", "funktion_id": "ln_ausgang", "aufgabe": "LN pflegen"},
    {"typ": "ln_freigabe_ohne_empfaenger", "funktion_id": "ln_ausgang", "aufgabe": "LN pflegen"},
    {"typ": "ln_unterschrift_fehlt", "funktion_id": "ln_ausgang", "aufgabe": "LN pflegen"},
    {"typ": "ln_ruecklauf_zu_pruefen", "funktion_id": "ln_ausgang", "aufgabe": "LN pflegen"},
    {"typ": "ln_zuordnung_abweichung", "funktion_id": "ln_ausgang", "aufgabe": "LN pflegen"},
    {"typ": "kraftstoff_offen", "funktion_id": "tank_ln", "aufgabe": "Tankanfragen bearbeiten und freigeben"},
    {"typ": "beleg_fehlt", "funktion_id": "tank_ln", "aufgabe": "Fehlende Belege anmahnen und Belegverlust erfassen"},
    {"typ": "ma_nicht_planbar", "funktion_id": "verwaltung", "aufgabe": "Ablauf von Nachweisen überwachen und Dokumente anfordern"},
    {"typ": "pflicht_vor_einsatz", "funktion_id": "verwaltung", "aufgabe": "Ablauf von Nachweisen überwachen und Dokumente anfordern"},
    {"typ": "nachweis_laeuft_ab", "funktion_id": "verwaltung", "aufgabe": "Ablauf von Nachweisen überwachen und Dokumente anfordern"},
    {"typ": "kontrolle_offen", "funktion_id": "verwaltung", "aufgabe": null},
    {"typ": "material_nicht_bereit", "funktion_id": "material_logistik", "aufgabe": "Nicht erhalten, Verlust und Defekt bearbeiten"},
    {"typ": "material_rueckgabe_ueberfaellig", "funktion_id": "material_logistik", "aufgabe": "Ausgabe & Rücknahme Baustellen"},
    {"typ": "fahrzeug_tuev_laeuft_ab", "funktion_id": "lager_fuhrpark", "aufgabe": "Fuhrpark — Anmeldung, TÜV, Wartung"},
    {"typ": "fuehrerschein_laeuft_ab", "funktion_id": "fuhrpark_uebergabe", "aufgabe": "Führerscheine der Fahrer kontrollieren"},
    {"typ": "nk_wirksamkeit_offen", "funktion_id": "qm", "aufgabe": "Nichtkonformitäten bewerten und Maßnahmen verfolgen"},
    {"typ": "nk_frist_ueberschritten", "funktion_id": "qm", "aufgabe": "Nichtkonformitäten bewerten und Maßnahmen verfolgen"},
    {"typ": "nk_bewertung_offen", "funktion_id": "qm", "aufgabe": "Nichtkonformitäten bewerten und Maßnahmen verfolgen"},
    {"typ": "dokument_auffaelligkeit", "funktion_id": "verwaltung", "aufgabe": null},
    {"typ": "anforderung_ueberfaellig_bestaetigung", "funktion_id": "einsatzleitung", "aufgabe": "Wochenplan senden und Bestätigungen nachhalten"},
    {"typ": "anforderung_ueberfaellig_ln", "funktion_id": "ln_ausgang", "aufgabe": "LN-Anforderungen senden und anmahnen"},
    {"typ": "anforderung_ueberfaellig_kraftstoff", "funktion_id": "tank_ln", "aufgabe": "Fehlende Belege anmahnen und Belegverlust erfassen"},
    {"typ": "anforderung_ueberfaellig_verfuegbarkeit", "funktion_id": "einsatzleitung", "aufgabe": null},
    {"typ": "anforderung_ueberfaellig_anschlaege", "funktion_id": "einsatzleitung", "aufgabe": null},
    {"typ": "anforderung_ueberfaellig_checkliste", "funktion_id": "sicherung", "aufgabe": "Baustellencheck"},
    {"typ": "tausch_offen", "funktion_id": "einsatzleitung", "aufgabe": "Abwesenheiten und Ersatz einplanen"},
    {"typ": "lv_alarm", "funktion_id": "rechnungswesen", "aufgabe": "Nachträge erfassen, prüfen und beim Kunden einreichen"},
    {"typ": "bestand_niedrig", "funktion_id": "material_logistik", "aufgabe": "Lagerbestand verfolgen"},
    {"typ": "fahrzeug_bedarf", "funktion_id": "fuhrpark_uebergabe", "aufgabe": "Fahrzeugbedarf aus dem Wochenplan decken"},
    {"typ": "rechnung_fehlt", "funktion_id": "ln_ausgang", "aufgabe": "Rechnung der Baustelle im Plan bestätigen (RE-Haken)"}
  ]'::jsonb
$$;
revoke all on function public.tagesbericht_vorrat_standard() from public, anon, authenticated;
grant execute on function public.tagesbericht_vorrat_standard() to service_role;
