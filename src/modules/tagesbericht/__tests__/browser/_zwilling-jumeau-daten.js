// ============================================================
//  ZWILLING · DONNÉES DU BANC DE BOUT EN BOUT (M10, 04.12 ; zwilling-jumeau-1204-e2e-browser.test.js). DONNÉES INVENTÉES :
//  des fonctions et des Abläufe génériques (ceux du lot L), aucun nom de personne, aucune donnée de paie (des jours ouvrés).
//  Ce fichier n'importe QUE des modules présents dans la base prod 35e5c3b641 : la scène AUS se joue aussi sur la base.
// ============================================================
import { VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ } from "../_netz-cockpit-daten.js";
import { LM as LERN_M, LF as LERN_F, LMESS as LERN_MESS } from "../_zwilling-lernen-daten.js";
import G from "../../../../lib/zwilling/katalogModelle.gen.json";

/** Les Abläufe du lot L (inventés, mesurés) + ceux du catalogue du jumeau (instantané 28.11, ids et fonctions seulement) : la
 *  Entlastung (QV-2) ne propose que des étapes CLASSÉES au catalogue. Même id des deux côtés : la version du lot L gagne. */
const LM_IDS = new Set(LERN_M.map((m) => m.id));
const lesbar = (id) => id.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
export const LM = [...LERN_M, ...G.modelle.filter((m) => !LM_IDS.has(m.id)).map((m) => ({ ...m, name: lesbar(m.id) }))];
const NAMEN = { sicherung: "Sicherung", tank_ln: "Tank", qm: "QM" };
const LF_IDS = new Set(LERN_F.map((f) => f.id));
export const LF = [...LERN_F, ...G.funktionen.filter((f) => !LF_IDS.has(f.id))
  .map((f) => ({ id: f.id, name: NAMEN[f.id] || lesbar(f.id) }))];
/** La mesure du lot L + une étape mesurée d'un Ablauf du catalogue (fahrgemeinschaft_ausfall · 1, Einsatzleitung, 7 cas). */
export const LMESS = { ...LERN_MESS, schritte: [...LERN_MESS.schritte,
  { ablauf_id: "fahrgemeinschaft_ausfall", nr: 1, funktion_id: "einsatzleitung", n: 7, median_wt: 2, mittel_wt: 2, mit_frist: 7, im_soll: 5 }] };
/** Les clés d'hier (toutes AN en prod pour le Cockpit, la mesure, le Leitstand) — sans les 3 clés M10. */
export const KARTE_HIER = { ...KARTE_NETZ, "netz:cockpit_1202": "an", "zwilling:was_waere_1203": "an", "zwilling:messung_1203": "an",
  "netz:leitstand_1201": "an" };
/** + les 3 clés M10. */
export const KARTE_AN = { ...KARTE_HIER, "zwilling:lernen_1203": "an", "zwilling:rejeu_reglage_1203": "an", "zwilling:qv2_entlastung_1203": "an" };

const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const vorgang = (i, ablauf, nr, funktion, frist, auf, zu) => ({ id: uid(i), ablauf_id: ablauf, nr, anlass: `pt_${String(i).padStart(12, "0")}`, signal: null,
  herkunft: "dossier", funktion_id: funktion, traeger_da: true, frist, eroeffnet_am: auf, stand: zu ? "geschlossen" : "offen", geschlossen_am: zu,
  durch_motor: false, grund: null, vorschlag_id: null });
/** 4 semaines (forme 2 de netz_zwilling_verlauf) : « Verkehrsschilder bestellen » (Frist 3) fermée en 4 jours ouvrés, 6 fois ;
 *  fahrzeugwechsel · 1, 3 fois ; fahrgemeinschaft_ausfall · 1 (Einsatzleitung, candidat Entlastung), 7 fois. */
export function verlaufVon(werte) {
  return {
    format: 2, stichtag: "2026-12-02", von: "2026-11-04", tage: 28, schalter: { stufen_an: false, testmodus: false },
    einstellungen: { version: 7, werte: { ...werte, testmodus: false } }, stufen: [],
    ablaeufe: LM.filter((m) => !m.archiviert).map((m) => ({ id: m.id, schritte: m.schritte.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, frist_werktage: s.frist_werktage })) })),
    schutz: Object.fromEntries(LM.filter((m) => !m.archiviert).flatMap((m) => [[`ablauf:${m.id}`, null],
      ...m.schritte.map((s) => [`schritt:${m.id}#${s.nr}`, s.funktion_id === "personal_lohn" ? "paie" : m.id === "auslagen" ? "geld" : null])])),
    stand: "0123456789abcdef0123456789abcdef", feiertage: [],
    funktionen: LF.map((f) => ({ id: f.id, ohne_traeger: [], ohne_vertretung: [] })), gf_anzahl: 1, vorschlaege: [], aktionen: [], dossiers: [],
    vorgaenge: [
      ...Array.from({ length: 6 }, (_, i) => vorgang(100 + i, "baustelle_vorbereiten", 1, "einsatzleitung", "2026-11-13", "2026-11-10T08:00:00Z", "2026-11-16T09:00:00Z")),
      ...Array.from({ length: 3 }, (_, i) => vorgang(200 + i, "fahrzeugwechsel", 1, "einsatzleitung", "2026-11-12", "2026-11-10T08:00:00Z", "2026-11-11T09:00:00Z")),
      ...Array.from({ length: 7 }, (_, i) => vorgang(300 + i, "fahrgemeinschaft_ausfall", 1, "einsatzleitung", "2026-11-18", "2026-11-17T08:00:00Z", "2026-11-19T09:00:00Z")),
    ],
  };
}
/** Le Leitstand filtré (netz_leitstand) d'un compte Einsatzleitung. */
export const LEITSTAND_EL = { stichtag: "2026-12-03", profil: "einsatzleitung", gelesen: { dossiers: true, aufgaben: true },
  netz: { gruen: 1, orange: 1, rot: 0, laeufe: [
    { dossier: "d1", ablauf_id: "baustelle_vorbereiten", nr: 1, funktion_id: "einsatzleitung", motiv: "verspaetet", farbe: "orange", frist: "2026-12-01" },
    { dossier: "d2", ablauf_id: "fahrzeugwechsel", nr: 2, funktion_id: "fuhrpark_uebergabe", motiv: null, farbe: "gruen", frist: "2026-12-09" }],
    funktionen: [] }, blockaden: {}, masse: { fenster_tage: 90, im_soll_anteil: 0.75, signale: { offen: 1, angenommen: 1, verworfen: 0, automatisch_geschlossen: 0 } } };
/** Les réponses du client simulé (aucun réseau). */
export function daten(werte) {
  return { tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE, netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN,
    netz_schutz_einstufung: { an: true, anzahl_offen: 0, anzahl_frei: 0, offen: [], klassen: {} }, netz_messung: LMESS,
    netz_zwilling_verlauf: verlaufVon(werte), netz_leitstand: LEITSTAND_EL, tagesbericht_stamm_lesen: { funktionen: LF },
    netz_reglage_versionen: { liste: [], ablaeufe: LM.filter((m) => !m.archiviert).map((m) => ({ id: m.id, version: m.version })) },
    netz_reglage_anwenden: { version: 1, ablauf_id: "baustelle_vorbereiten", ablauf_version: 2 } };
}
export const SCHRITT_EL = { aufgabe: { id: "t-1", deadline: "2026-12-04" }, name: "Baustelle vorbereiten", nr: 3, anzahl: 3, schritt: { titel: "Einsatz planen" }, naechster: null };
