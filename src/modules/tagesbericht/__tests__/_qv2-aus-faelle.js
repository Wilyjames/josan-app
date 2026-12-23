// M10 (03.12) zwilling-qv2-entlastung : LES RENDUS « AUS » COMPARÉS À L'OCTET (empreintes md5 prises sur la base fc3f77f57a,
// fixtures/zwilling-qv2-entlastung-1203-aus.json). Vrai React, rendu serveur. DONNÉES INVENTÉES, aucun nom de personne.
import { ohneFristJahr } from "./_fristJahr1223.js";
import crypto from "node:crypto";
import { createElement } from "react";
import { mitFesterZeit } from "./_feste-zeit.js";
import { renderToStaticMarkup } from "react-dom/server";
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import MeineAblaufSchritte from "../components/MeineAblaufSchritte.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";
import { GF } from "./_netz-leitstand-daten.js";

export const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const MESS = { tage: 30, von: "2026-11-04", bis: "2026-12-03", gesamt: { n: 42, median_wt: 2, mit_frist: 40, im_soll: 30 },
  schritte: [], funktionen: [], engpaesse: [], auto_geschlossen: 0, auto_gruende: {} };
const COCKPIT_AN = { ...KARTE_NETZ, "netz:cockpit_1202": "an", "zwilling:was_waere_1203": "an", "zwilling:messung_1203": "an" };
const START = { modelle: M, funktionen: F, laufend: LAUFEND, vorschlaege: VORSCHLAEGE, leitstand: GF, zuordnungen: [] };
const STARTC = { ...START, cockpit: { vorschlaege: VORSCHLAEGE, leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN, messung: MESS } };
const SCHRITT = { aufgabe: { id: "t-1", deadline: "2026-12-04" }, name: "Urlaubsantrag", nr: 2, anzahl: 3, schritt: { titel: "Einsatz planen" }, naechster: null };

const ssr = (karte, el) => {
  schalterLeserSetzen(() => karte);
  try { return ohneFristJahr(mitFesterZeit(() => renderToStaticMarkup(el))); } finally { schalterLeserSetzen(null); }
};
const leitung = (karte, start) => ssr(karte, createElement(AblaufVerwaltung, { ich: { name: "Leitung", drole: "chefin" }, repo: {}, gesten: {}, stamm: {}, start, jetzt: JETZT }));
const meine = (karte, drole, start) => ssr(karte, createElement(MeineAblaufSchritte, { heute: "2026-12-03", ich: { kontoId: "k-1", name: "Büro", drole }, gesten: {}, start }));

/** name → (karte) → html : chaque cas est rendu sous une carte de clés donnée (on y ajoute la clé du lot sous ses formes AUS). */
export const FAELLE = Object.freeze({
  leitung_tab: (k) => leitung({ ...KARTE_NETZ, ...k }, START),
  leitung_cockpit: (k) => leitung({ ...COCKPIT_AN, ...k }, STARTC),
  el_schritte: (k) => meine({ ...KARTE_NETZ, ...k }, "einsatzleiter", [SCHRITT]),
  el_leer: (k) => meine({ ...KARTE_NETZ, ...k }, "einsatzleiter", []),
  abteilung_schritte: (k) => meine({ ...KARTE_NETZ, ...k }, "fuhrpark", [SCHRITT]),
  abteilung_leer: (k) => meine({ ...KARTE_NETZ, ...k }, "fuhrpark", []),
  buero_schritte: (k) => meine({ ...KARTE_NETZ, ...k }, "statistiker", [SCHRITT]),
  buero_leer: (k) => meine({ ...KARTE_NETZ, ...k }, "statistiker", []),
});
