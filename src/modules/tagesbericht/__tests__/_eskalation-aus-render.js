// ============================================================
//  M10 (04.12) lot G2 « paliers d'escalade réels » — LE RENDU des bancs AUS (vrai React, rendu serveur). N'importe QUE des
//  modules de la base prod 3ae450df14 : le MÊME fichier a servi à prendre les empreintes de la base (fixtures/
//  zwilling-eskalation-1204-aus.json) AVANT tout changement du lot. Scènes : le Cockpit (Leitung, Büro) avec les lots L et R
//  allumés, la carte du lot L (mesure lue), la carte du lot R (ouverte ; brouillon d'escalade du lot L en noms ; brouillon Lohn ;
//  forme globale « nom:jours »), l'onglet Abläufe. DONNÉES INVENTÉES, aucune personne, aucune donnée de paie.
// ============================================================
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import NetzCockpit from "../components/NetzCockpit.jsx";
import LernKarte from "../components/LernKarte.jsx";
import NetzRegelTest from "../components/NetzRegelTest.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { STANDARD } from "../../../lib/zwilling/reglerSimulation.js";
import * as ze from "../zwillingEntwurf.js";
import { VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";
import { LM, LF, LMESS } from "./_zwilling-lernen-daten.js";
import { verlaufVon } from "./browser/_zwilling-jumeau-daten.js";

/** Les clés d'hier + les lots L et R allumés (la clé G2 est ajoutée par le banc). */
export const KARTE_LR = Object.freeze({ ...KARTE_NETZ, "netz:cockpit_1202": "an", "zwilling:messung_1203": "an", "zwilling:was_waere_1203": "an",
  "zwilling:lernen_1203": "an", "zwilling:rejeu_reglage_1203": "an" });
const AN = { netz: true, leitung: true, steuerung: true, echt: true, messung: true, wasWaere: true };
const LESEN = { vorschlaege: VORSCHLAEGE, leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN, messung: LMESS };
const VERLAUF = verlaufVon(STANDARD);
const REGLAGE = { liste: [], ablaeufe: LM.filter((m) => !m.archiviert).map((m) => ({ id: m.id, version: m.version })) };
const mit = (karte, f) => { schalterLeserSetzen(() => karte); try { return f(); } finally { schalterLeserSetzen(null); } };

/** La carte du lot R ouverte (verlauf et versions déjà lus), avec un brouillon tendu avant le rendu. */
function regel(karte, entwurf) {
  ze._bancEntwurfZuruecksetzen();
  const ab = ze.entwurfAbonnieren(() => {});
  try {
    if (entwurf) ze.entwurfOeffnen(ze.entwurfNeu(entwurf));
    return mit(karte, () => renderToStaticMarkup(createElement(NetzRegelTest, { modelle: LM, funktionen: LF, start: { verlauf: VERLAUF, versionen: REGLAGE } })));
  } finally { ab(); ze._bancEntwurfZuruecksetzen(); }
}
export const KETTE_ENTWURF = Object.freeze({ art: "eskalation", ablaufId: "baustelle_vorbereiten", nr: 1, wert: ["erinnerung", "vertretung", "leitung"], quelle: "lernen",
  beleg: { n: 9, mit_frist: 9, im_soll: 3, anteil: 33, tage: 30 } });
export const LOHN_ENTWURF = Object.freeze({ art: "eskalation", ablaufId: "monatsabschluss_lohn", nr: 1, wert: ["erinnerung"], quelle: "lernen", beleg: { n: 8, tage: 30 } });
export const GLOBAL_ENTWURF = Object.freeze({ art: "eskalation", ablaufId: "baustelle_vorbereiten", nr: null, wert: ["erinnerung:2", "vertretung:3", "leitung:4"], quelle: "hand" });

/** Les scènes : nom → (carte, drole?) → html. */
export const SZENEN = Object.freeze({
  cockpit: (k, drole = "chefin") => mit(k, () => renderToStaticMarkup(createElement(NetzCockpit,
    { modelle: LM, funktionen: LF, laufend: [], ich: { drole }, an: AN, start: LESEN, jetzt: JETZT }))),
  lernKarte: (k, drole = "chefin") => mit(k, () => renderToStaticMarkup(createElement(LernKarte, { ich: { drole }, messung: LMESS, modelle: LM, funktionen: LF }))),
  regelOffen: (k) => regel(k, null),
  regelKette: (k) => regel(k, KETTE_ENTWURF),
  regelLohn: (k) => regel(k, LOHN_ENTWURF),
  regelGlobal: (k) => regel(k, GLOBAL_ENTWURF),
});
