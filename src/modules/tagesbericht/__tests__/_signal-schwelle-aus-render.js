// ============================================================
//  M10 (04.12) lot S — LE RENDU des bancs AUS (vrai React, rendu serveur) : l'onglet Abläufe avec le Cockpit (Leitung, hors
//  Leitung), « Vorschläge des Netzes » avec la Steuerung, la carte « Einstellung testen » du lot R (repliée dans le Cockpit ;
//  ouverte avec un verlauf ; ouverte sur un brouillon « signal_schwelle »). Le MÊME fichier a servi à prendre les empreintes
//  de la base (35e5c3b641 : Cockpit, Steuerung ; 46bdc677da : la carte du lot R après la revue M3, avant le lot S). DONNÉES INVENTÉES.
// ============================================================
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import NetzVorschlaege from "../components/NetzVorschlaege.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { STANDARD } from "../../../lib/zwilling/reglerSimulation.js";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, JETZT } from "./_netz-cockpit-daten.js";
import { GF } from "./_netz-leitstand-daten.js";

export const KARTE = Object.freeze({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an",
  "netz:leitung_bildschirm_1201": "an", "zwilling:steuerung_1201": "an", "netz:echt_anwenden_1202": "an", "netz:schutz_liste_1202": "an",
  "zwilling:leitstand_1201": "an", "netz:cockpit_1202": "an", "zwilling:was_waere_1203": "an" });
const START = { modelle: M, funktionen: F, laufend: LAUFEND, vorschlaege: VORSCHLAEGE, leitstand: GF, cockpit: { vorschlaege: VORSCHLAEGE, leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN } };
const pt = (n) => `pt_${String(n).padStart(12, "0")}`;
export const VERLAUF = Object.freeze({
  format: 2, stichtag: "2026-11-30", von: "2026-11-02", tage: 28, schalter: { stufen_an: true, testmodus: false },
  einstellungen: { version: 4, werte: { ...STANDARD, stufe_max: 3 } },
  stufen: [{ art: "ablauf", element: "krankmeldung", aktion: "alle", stufe: 2 }],
  ablaeufe: M.map((m) => ({ id: m.id, schritte: m.schritte.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, frist_werktage: s.frist_werktage })) })),
  schutz: { "ablauf:krankmeldung": null, "schritt:krankmeldung#1": null },
  vorschlaege: [1, 2, 3].map((i) => ({ id: pt(i), tun: "starten", ablauf_id: "krankmeldung", nr: null, anlass: `k:${pt(50 + i)}`, quelle: "glocke:krank_gemeldet",
    stand: "offen", erstellt_am: `2026-11-1${i}T08:00:00Z`, entschieden_am: null })),
  aktionen: [{ id: pt(90), schluessel: `schliessen:vorschlag:${pt(1)}`, aktion: "schliessen", vorschlag_id: pt(1), ablauf_id: "krankmeldung", nr: 1, signal: "glocke:krank_gemeldet",
    stufe: 1, simuliert: false, zustand: "ausgefuehrt", erstellt_am: "2026-11-11T09:00:00Z" }],
  vorgaenge: [], dossiers: [], feiertage: [], gf_anzahl: 1, funktionen: [],
});
const REGLAGE_VERSIONEN = { liste: [], ablaeufe: M.map((m) => ({ id: m.id, version: 1 })) };

const mit = (karte, f) => { schalterLeserSetzen(() => karte); try { return f(); } finally { schalterLeserSetzen(null); } };
// Jahreswechsel (8dbed0ad4d3, 23.12.2026, sans clé) : une échéance s'écrit avec son année. Une paire, mot pour mot, une fois au plus ; le reste se compare à la base.
const JAHR = ["(seit 30.11.2026).", "(seit 30.11.)."];
const ohneJahr = (h) => { if (h.split(JAHR[0]).length > 2) throw new Error("NON PROUVÉ : l'échéance avec l'année est là plusieurs fois"); return h.replace(JAHR[0], JAHR[1]); };
export const cockpit = (karte, drole) => mit(karte, () => ohneJahr(renderToStaticMarkup(createElement(AblaufVerwaltung, { ich: { name: "Leitung", drole }, repo: {}, gesten: {}, stamm: {}, start: START, jetzt: JETZT }))));
export const steuerung = (karte) => mit(karte, () => renderToStaticMarkup(createElement(NetzVorschlaege, { darfEntscheiden: true, modelle: M, start: VORSCHLAEGE, startStand: { lauf: "x" }, jetzt: JETZT })));

/** La carte du lot R ouverte (start : verlauf + versions déjà lus) ; avec un brouillon `entwurf` tendu avant le rendu. null si
 *  la carte n'existe pas (base 35e5c3b641). */
export async function regelKarte(karte, entwurf = null) {
  let NetzRegelTest; let ze;
  try {
    NetzRegelTest = (await import("../components/NetzRegelTest.jsx")).default;
    ze = await import("../zwillingEntwurf.js");
  } catch { return null; }
  ze._bancEntwurfZuruecksetzen();
  const ab = ze.entwurfAbonnieren(() => {});
  try {
    if (entwurf) ze.entwurfOeffnen(ze.entwurfNeu(entwurf));
    return mit(karte, () => renderToStaticMarkup(createElement(NetzRegelTest, { modelle: M, funktionen: F, start: { verlauf: VERLAUF, versionen: REGLAGE_VERSIONEN } })));
  } finally { ab(); ze._bancEntwurfZuruecksetzen(); }
}
export const SCHWELLE_ENTWURF = Object.freeze({ art: "signal_schwelle", signal: "glocke:krank_gemeldet", wert: 4, quelle: "lernen", beleg: { n: 3, tage: 28 } });
