// M10-V5 (04.12) porte visuelle, lot T11 (clé netz:cockpit_alle_1204) : « Meine Ablauf-Schritte » d'un compte Einsatzleitung
// (?wer=el) et le Cockpit en lecture. Réponse de netz_cockpit_teil INVENTÉE (fonctions et Abläufe génériques, aucun nom).
import { szene } from "../../../modules/tagesbericht/__tests__/browser/_zwilling-jumeau-szene.jsx";
import { KARTE_AN } from "../../../modules/tagesbericht/__tests__/browser/_zwilling-jumeau-daten.js";
import { _bancCockpitAlleClientSetzen } from "../../../modules/tagesbericht/cockpitAlle.js";
import { PROD } from "./_v5-prod.js";

const TEIL = { heute: "2026-12-04", profil: "einsatzleitung", gelesen: { dossiers: true, aufgaben: true }, status: { echt: true, automatisch: true },
  heute_erledigt: 2,
  laeufe: [
    { ablauf_id: "arbeitsunfall", nr: 2, funktion_id: "sicherung", farbe: "rot", motiv: "kein_traeger", frist: "2026-12-04", erledigt: 1, gesamt: 3 },
    { ablauf_id: "fahrzeugwechsel", nr: 1, funktion_id: "einsatzleitung", farbe: "orange", motiv: "verspaetet", frist: "2026-12-01", erledigt: 0, gesamt: 2 },
    { ablauf_id: "baustelle_vorbereiten", nr: 2, funktion_id: "fuhrpark_uebergabe", farbe: "gruen", motiv: null, frist: "2026-12-09", erledigt: 1, gesamt: 2 },
    { ablauf_id: "fahrgemeinschaft_ausfall", nr: 1, funktion_id: "einsatzleitung", farbe: "gruen", motiv: null, frist: "2026-12-10", erledigt: 2, gesamt: 3 }],
  vorschlaege: [{ tun: "starten", ablauf_id: "urlaub_antrag", nr: null }, { tun: "erinnern", ablauf_id: "arbeitsunfall", nr: 2 }], vorschlaege_anzahl: 2,
  im_soll_anteil: 0.75, fenster_tage: 90 };
window.__rufeAlle = [];
_bancCockpitAlleClientSetzen({ rpc: async (n) => { window.__rufeAlle.push(n); return { data: n === "netz_cockpit_teil" ? TEIL : null, error: null }; } });
szene({ ...KARTE_AN, ...PROD, "netz:cockpit_alle_1204": "an" });
