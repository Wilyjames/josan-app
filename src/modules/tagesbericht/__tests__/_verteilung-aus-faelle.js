// M10-A4 (04.12) t16-verteilung : LES RENDUS « AUS » COMPARÉS À L'OCTET (empreintes md5 prises sur la base ecb654f141,
// fixtures/zwilling-verteilung-1204-aus.json, AVANT la ligne de montage dans NetzCockpit). Vrai React, rendu serveur.
// DONNÉES INVENTÉES, aucun nom de personne.
import crypto from "node:crypto";
import { createElement } from "react";
import { mitFesterZeit } from "./_feste-zeit.js";
import { renderToStaticMarkup as roh } from "react-dom/server"; import { vorJahr } from "./_datumMitJahr1223.js"; const renderToStaticMarkup = (e) => vorJahr(roh(e));
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";
import { GF } from "./_netz-leitstand-daten.js";

export const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const MESS = { tage: 30, von: "2026-11-04", bis: "2026-12-03", gesamt: { n: 42, median_wt: 2, mit_frist: 40, im_soll: 30 },
  schritte: [], funktionen: [], engpaesse: [], auto_geschlossen: 0, auto_gruende: {} };
const COCKPIT_AN = { ...KARTE_NETZ, "netz:cockpit_1202": "an", "zwilling:was_waere_1203": "an", "zwilling:messung_1203": "an" };
const VOLL = { ...COCKPIT_AN, "zwilling:qv2_entlastung_1203": "an", "zwilling:rejeu_reglage_1203": "an", "zwilling:lernen_1203": "an" };
const START = { modelle: M, funktionen: F, laufend: LAUFEND, vorschlaege: VORSCHLAEGE, leitstand: GF, zuordnungen: [] };
const STARTC = { ...START, cockpit: { vorschlaege: VORSCHLAEGE, leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN, messung: MESS } };

const ssr = (karte, el) => {
  schalterLeserSetzen(() => karte);
  try { return mitFesterZeit(() => renderToStaticMarkup(el)); } finally { schalterLeserSetzen(null); }
};
const leitung = (karte, start, drole = "chefin") => ssr(karte, createElement(AblaufVerwaltung, { ich: { name: "Leitung", drole }, repo: {}, gesten: {}, stamm: {}, start, jetzt: JETZT }));

/** name → (karte) → html : chaque cas est rendu sous une carte de clés donnée (on y ajoute la clé du lot sous ses formes AUS). */
export const FAELLE = Object.freeze({
  leitung_tab: (k) => leitung({ ...KARTE_NETZ, ...k }, START),
  leitung_cockpit: (k) => leitung({ ...COCKPIT_AN, ...k }, STARTC),
  leitung_cockpit_voll: (k) => leitung({ ...VOLL, ...k }, STARTC),
  buero_cockpit_voll: (k) => leitung({ ...VOLL, ...k }, STARTC, "statistiker"),
});
