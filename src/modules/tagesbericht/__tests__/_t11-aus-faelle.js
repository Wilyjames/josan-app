// M10-A10 (04.12) lot T11 « Cockpit für alle + echte Pause » : LES RENDUS « AUS » COMPARÉS À L'OCTET. Empreintes md5 prises sur la
// base ecb654f141 (prod) AVANT tout changement du lot (fixtures/netz-t11-1204-aus.json, écrites par T11_FIXTURE_SCHREIBEN=1).
// Vrai React, rendu serveur. DONNÉES INVENTÉES, aucun nom de personne.
import crypto from "node:crypto";
import { createElement } from "react";
import { mitFesterZeit } from "./_feste-zeit.js";
import { renderToStaticMarkup as roh } from "react-dom/server"; import { vorJahr } from "./_datumMitJahr1223.js"; const renderToStaticMarkup = (e) => vorJahr(roh(e));
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import MeineAblaufSchritte from "../components/MeineAblaufSchritte.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";
import { GF } from "./_netz-leitstand-daten.js";

export const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const MESS = { tage: 30, von: "2026-11-04", bis: "2026-12-03", gesamt: { n: 42, median_wt: 2, mit_frist: 40, im_soll: 30 },
  schritte: [], funktionen: [], engpaesse: [], auto_geschlossen: 0, auto_gruende: {} };
/** Les clés du réseau et du jumeau ALLUMÉES en prod au 04.12 (dossier intégral §B1), côté client. */
export const KARTE_PROD = Object.freeze({ ...KARTE_NETZ, "netz:cockpit_1202": "an", "netz:echt_fortsetzen_1202": "an", "netz:vorschlaege_folgen_1202": "an",
  "netz:leitstand_1201": "an", "netz:qv_vorschlaege_1203": "an", "zwilling:was_waere_1203": "an", "zwilling:messung_1203": "an", "zwilling:lernen_1203": "an",
  "zwilling:qv2_entlastung_1203": "an", "zwilling:rejeu_reglage_1203": "an", "zwilling:signal_schwelle_1204": "an", "zwilling:steuerung_tempo_1204": "an" });
const COCKPIT_AN = { ...KARTE_NETZ, "netz:cockpit_1202": "an" };
const START = { modelle: M, funktionen: F, laufend: LAUFEND, vorschlaege: VORSCHLAEGE, leitstand: GF, zuordnungen: [] };
const cockpit = (extra = {}) => ({ ...START, cockpit: { vorschlaege: VORSCHLAEGE, leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN, messung: MESS, ...extra } });
const FRAGT = { echt: true, automatisch: false };
const TEST = { echt: false, automatisch: false };
const SCHRITT = { aufgabe: { id: "t-1", deadline: "2026-12-04" }, name: "Urlaubsantrag", nr: 2, anzahl: 3, schritt: { titel: "Einsatz planen" }, naechster: null };

const ssr = (karte, el) => {
  schalterLeserSetzen(() => karte);
  try { return mitFesterZeit(() => renderToStaticMarkup(el)); } finally { schalterLeserSetzen(null); }
};
const leitung = (karte, start) => ssr(karte, createElement(AblaufVerwaltung, { ich: { name: "Leitung", drole: "chefin" }, repo: {}, gesten: {}, stamm: {}, start, jetzt: JETZT }));
const meine = (karte, drole, start) => ssr(karte, createElement(MeineAblaufSchritte, { heute: "2026-12-03", ich: { kontoId: "k-1", name: "Büro", drole }, gesten: {}, start }));

/** name → (clés ajoutées) → html. `leitung_*` : l'onglet Abläufe de la Leitung ; les autres : « Mein Tagesbericht ». */
export const FAELLE = Object.freeze({
  leitung_tab: (k) => leitung({ ...KARTE_NETZ, ...k }, START),
  leitung_cockpit: (k) => leitung({ ...COCKPIT_AN, ...k }, cockpit()),
  leitung_prod_auto: (k) => leitung({ ...KARTE_PROD, ...k }, cockpit()),
  leitung_prod_fragt: (k) => leitung({ ...KARTE_PROD, ...k }, cockpit({ echt: FRAGT })),
  leitung_prod_test: (k) => leitung({ ...KARTE_PROD, ...k }, cockpit({ echt: TEST })),
  el_schritte: (k) => meine({ ...KARTE_NETZ, ...k }, "einsatzleiter", [SCHRITT]),
  el_leer: (k) => meine({ ...KARTE_NETZ, ...k }, "einsatzleiter", []),
  el_prod_schritte: (k) => meine({ ...KARTE_PROD, ...k }, "einsatzleiter", [SCHRITT]),
  el_prod_leer: (k) => meine({ ...KARTE_PROD, ...k }, "einsatzleiter", []),
  abteilung_prod_schritte: (k) => meine({ ...KARTE_PROD, ...k }, "fuhrpark", [SCHRITT]),
  abteilung_prod_leer: (k) => meine({ ...KARTE_PROD, ...k }, "fuhrpark", []),
  buero_prod_schritte: (k) => meine({ ...KARTE_PROD, ...k }, "statistiker", [SCHRITT]),
  leitung_prod_meine: (k) => meine({ ...KARTE_PROD, ...k }, "chefin", [SCHRITT]),
});
