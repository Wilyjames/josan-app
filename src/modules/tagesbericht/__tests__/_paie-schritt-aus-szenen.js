// M10 (04.12) lot T14 « la paie par étape / Alles auf Stufe 3 » — les SCÈNES du banc AUS à l'octet côté client (rendu serveur,
// VRAI React) et les CALCULS purs touchés par le lot (stufeVon, lernSicht, schrittSchutz, entlastungSzenario). Utilisées par le
// banc (netz-paie-schritt-1204-aus.test.jsx) ET par le générateur de l'empreinte prise sur la BASE 87cb4ad10 (T0 + train14,
// avant tout changement du lot) — fixtures/netz-paie-schritt-1204-aus.json. Ce fichier n'importe RIEN du lot (il tourne sur la
// base). DONNÉES INVENTÉES (le catalogue généré : ids, fonctions, délais).
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import NetzCockpit from "../components/NetzCockpit.jsx";
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { stufeVon, einstellungVon, STANDARD } from "../../../lib/zwilling/reglerSimulation.js";
import { lernSicht, schrittSchutz } from "../zwillingLernen.js";
import { entlastungSzenario } from "../entlastung.js";
import G from "../../../lib/zwilling/katalogModelle.gen.json";
import { VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";
import { LM, LF, LMESS } from "./_zwilling-lernen-daten.js";

/** le Cockpit avec les deux cartes que le lot touche (« Das Netz lernt », « Entlastung ») allumées */
export const KARTE_BASIS = Object.freeze({ ...KARTE_NETZ, "netz:cockpit_1202": "an", "zwilling:messung_1203": "an", "zwilling:was_waere_1203": "an",
  "zwilling:lernen_1203": "an", "zwilling:qv2_entlastung_1203": "an", "netz:schutz_liste_1202": "an" });
const AN = { netz: true, leitung: true, steuerung: true, echt: true, messung: true, wasWaere: true };
const LESEN = { vorschlaege: VORSCHLAEGE, leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN };
const mit = (karte, f) => { schalterLeserSetzen(() => karte); try { return f(); } finally { schalterLeserSetzen(null); } };
const cockpit = (karte, messung = LMESS) => mit(karte, () => renderToStaticMarkup(createElement(NetzCockpit,
  { modelle: LM, funktionen: LF, laufend: [], ich: { drole: "chefin" }, an: AN, start: { ...LESEN, messung }, jetzt: JETZT })));
const tab = (karte) => mit(karte, () => renderToStaticMarkup(createElement(AblaufVerwaltung,
  { ich: { name: "Leitung", drole: "chefin" }, repo: {}, gesten: {}, stamm: {}, start: { modelle: LM, funktionen: LF, laufend: [], vorschlaege: VORSCHLAEGE, cockpit: { ...LESEN, messung: LMESS } }, jetzt: JETZT })));

/** Les scènes rendues : nom → (carte) → html */
export const SZENEN = Object.freeze({
  cockpit: (k) => cockpit(k),
  cockpitNichtGelesen: (k) => cockpit(k, null),
  tab: (k) => tab(k),
});

// ---- les calculs purs ----
const MODELLE = G.modelle.filter((m) => !m.archiviert);
const SCHRITTE = MODELLE.flatMap((m) => (m.schritte || []).map((s) => ({ m, s })));
const AKT = ["starten", "schliessen", "weitergeben", "erinnern"];
const VERLAUF = Object.freeze({ format: 2, stichtag: "2026-12-03", tage: 28, schalter: { stufen_an: true, testmodus: false },
  einstellungen: { version: 7, werte: { ...STANDARD, stufe_max: 3 } },
  stufen: [{ art: "ablauf", element: "fahrzeug_schaden", aktion: "alle", stufe: 2 }, { art: "schritt", element: "austritt#2", aktion: "erinnern", stufe: 3 },
    { art: "schritt", element: "auslagen#1", aktion: "alle", stufe: 0 }],
  schutz: {}, geld_stufe1: { an: true, geld: ["auslagen#1", "strafzettel#1"] } });
const MESS = { tage: 30, gesamt: { n: 40 }, schritte: SCHRITTE.slice(0, 60).map(({ m, s }, i) => ({ ablauf_id: m.id, nr: s.nr, funktion_id: s.funktion_id,
  n: 5 + (i % 7), median_wt: 1 + (i % 4), mit_frist: 5, im_soll: 3 })) };
/** param : les options passées en plus (klassen null / absent) — la base les ignore */
export const RECHNUNGEN = Object.freeze({
  stufeVon: (extra) => {
    const e = einstellungVon(VERLAUF, VERLAUF.einstellungen.werte ? { werte: VERLAUF.einstellungen.werte, stufen: VERLAUF.stufen } : undefined);
    const v = { ...VERLAUF, ...extra };
    return JSON.stringify(SCHRITTE.flatMap(({ m, s }) => AKT.map((aktion) => stufeVon(v, e, { aktion, ablauf: m.id, nr: s.nr }))));
  },
  lernSicht: (extra) => JSON.stringify(lernSicht({ messung: LMESS, modelle: LM, funktionen: LF, ...extra })),
  lernKatalog: (extra) => JSON.stringify(lernSicht({ messung: MESS, modelle: MODELLE, funktionen: [], ...extra })),
  schrittSchutz: (extra) => JSON.stringify(SCHRITTE.map(({ m, s }) => schrittSchutz({ ablaufId: m.id, nr: s.nr, modell: m, schritt: s, funktionen: [], ...extra }))),
  entlastung: (extra) => JSON.stringify(entlastungSzenario({ modelle: MODELLE, funktionen: [], laufend: [], messung: MESS, ...extra })),
});
