// ============================================================
//  Z1 · Q6 16.6 (13.12.2026) — les libellés des règles et le tri de la carte « Aus den Fakten » (pur).
//  Seules les règles NOMMÉES s'affichent : aucun identifiant brut à l'écran.
// ============================================================
export const REGEL_TEXT = Object.freeze({
  schicht_problem: "Schicht mit Problem", ma_nicht_planbar: "Person nicht planbar", schicht_unbestaetigt: "Schicht unbestätigt",
  abwesenheit_offen: "Abwesenheit offen", einweisung_fehlt: "Einweisung fehlt", pflicht_vor_einsatz: "Pflicht vor dem Einsatz",
  nachweis_laeuft_ab: "Nachweis läuft ab", unterkunft_fehlt: "Unterkunft fehlt", fahrt_nach_planaenderung: "Fahrt nach Planänderung",
  material_nicht_bereit: "Material nicht bereit", ln_fehlt: "Leistungsnachweis fehlt", ln_abgelehnt: "Leistungsnachweis abgelehnt",
  ln_freigabe_ohne_empfaenger: "LN-Freigabe ohne Empfänger", lv_alarm: "LV-Alarm", kraftstoff_offen: "Kraftstoff offen",
  aufgabe_ueberfaellig: "Aufgabe überfällig", aufgabe_blockiert: "Aufgabe blockiert", nk_bewertung_offen: "NK-Bewertung offen",
  ausfall: "Ausfall einer Schicht",
});
const ZEIGEN = 6;

/** Les lignes à montrer : règles nommées seulement (aucun identifiant brut à l'écran), les plus chargées d'abord. */
export function vorausblickZeilen(vb) {
  if (!vb || !Array.isArray(vb.regeln)) return null;
  const bekannt = vb.regeln.filter((r) => r && REGEL_TEXT[r.regel] && (r.diese_woche || r.offen || r.prognose_naechste || r.droht));
  return { zeilen: bekannt.slice(0, ZEIGEN), weitere: chiffresLageAn() ? weitereRegeln(vb, bekannt.slice(0, ZEIGEN)) : Math.max(0, bekannt.length - ZEIGEN) };   // L6 hotfix:chiffres_lage_1215 : toutes les règles avec des cas (AUS : les nommées seules)
}
import { chiffresLageAn, weitereRegeln } from "../../../lib/hotfixChiffresLage1215.js";   // REPRISE 15.12 (L6)
