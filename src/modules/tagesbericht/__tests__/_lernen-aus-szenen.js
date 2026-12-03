// M10 (03.12) zwilling-lernen — les SCÈNES du banc AUS à l'octet (rendu serveur, VRAI React). Utilisées par le banc ET par le
// générateur de l'empreinte prise sur la base fc3f77f57a (fixtures/zwilling-lernen-1203-aus.json). DONNÉES INVENTÉES.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import NetzCockpit from "../components/NetzCockpit.jsx";
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";
import { LM, LF, LMESS } from "./_zwilling-lernen-daten.js";

export const KARTE_BASIS = { ...KARTE_NETZ, "netz:cockpit_1202": "an", "zwilling:messung_1203": "an", "zwilling:was_waere_1203": "an" };
const AN = { netz: true, leitung: true, steuerung: true, echt: true, messung: true, wasWaere: true };
const LESEN = { vorschlaege: VORSCHLAEGE, leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN };
const mit = (karte, f) => { schalterLeserSetzen(karte === null ? null : () => karte); try { return f(); } finally { schalterLeserSetzen(null); } };
const cockpit = (karte, { messung = LMESS, ich = { drole: "chefin" }, an = AN } = {}) => mit(karte, () => renderToStaticMarkup(createElement(NetzCockpit,
  { modelle: LM, funktionen: LF, laufend: [], ich, an, start: { ...LESEN, messung }, jetzt: JETZT })));
const tab = (karte, ich = { name: "Leitung", drole: "chefin" }) => mit(karte, () => renderToStaticMarkup(createElement(AblaufVerwaltung,
  { ich, repo: {}, gesten: {}, stamm: {}, start: { modelle: LM, funktionen: LF, laufend: [], vorschlaege: VORSCHLAEGE, cockpit: { ...LESEN, messung: LMESS } }, jetzt: JETZT })));
/** Les scènes : nom → (carte, ich?) → html (`ich` : le compte qui regarde ; défaut la Leitung). */
export const SZENEN = Object.freeze({
  cockpit: (k, ich) => cockpit(k, ich ? { ich } : {}),
  cockpitNichtGelesen: (k, ich) => cockpit(k, { messung: null, ...(ich ? { ich } : {}) }),
  cockpitOhneMessungKey: (k, ich) => cockpit(k, { an: { ...AN, messung: false }, ...(ich ? { ich } : {}) }),
  tab: (k) => tab(k),
});
