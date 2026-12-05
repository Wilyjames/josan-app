// M10 (04.12) lot T10 « Apprendre complet » (clé client zwilling:lernen_komplett_1204) — les SCÈNES du banc AUS à l'octet.
// Empreintes md5 prises sur la BASE 05c911c11 (m3/train13-1204, avant tout changement du lot) : fixtures/zwilling-lernen-komplett-1204-aus.json.
// Deux familles : (1) les SORTIES PURES de zwillingLernen.js et entlastung.js sur l'extrait prod du 28.11
// (src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json : ids, noms, titres, fonctions des 48 modèles) avec une
// mesure inventée déterministe ; (2) le RENDU (vrai React, rendu serveur) de LernKarte, EntlastungKarte et du Cockpit qui les monte.
// DONNÉES INVENTÉES (mesure, délais, noms de fonctions génériques) ; aucun nom de personne, aucune donnée de paie.
import crypto from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LernKarte from "../components/LernKarte.jsx";
import EntlastungKarte from "../components/EntlastungKarte.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { lernSicht, fristVorschlaege, eskalationVorschlaege, verschiebbareSchritte, schrittSchutz, fristZeile, eskalationZeile, wandernZeile } from "../zwillingLernen.js";
import { entlastungSzenario } from "../entlastung.js";
import { SZENEN as LERN_SZENEN, KARTE_BASIS } from "./_lernen-aus-szenen.js";
import { PM, PF, PMESS, PLAUFEND } from "./_lernen-komplett-daten.js";

export { PM, PF, PMESS, PLAUFEND };

export const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const J = (x) => JSON.stringify(x);
/** Les sorties PURES (texte JSON) : nom → () → chaîne. */
export const PUR = Object.freeze({
  lernSicht: () => J(lernSicht({ messung: PMESS, modelle: PM, funktionen: PF })),
  lernSichtNull: () => J([lernSicht({ messung: null, modelle: PM, funktionen: PF }), lernSicht({ messung: { fehler: "x" }, modelle: PM, funktionen: PF })]),
  fristen: () => J(fristVorschlaege({ messung: PMESS, modelle: PM, funktionen: PF, max: 500 })),
  eskalation: () => J(eskalationVorschlaege({ messung: PMESS, modelle: PM, funktionen: PF, max: 500 })),
  wandern: () => J(verschiebbareSchritte({ modelle: PM, funktionen: PF, messung: PMESS, max: 500 })),
  wandernOhneMessung: () => J(verschiebbareSchritte({ modelle: PM, funktionen: PF, messung: null, minFaelle: 0, max: 500 })),
  schutz: () => J(PM.flatMap((m) => m.schritte.map((s) => [m.id, s.nr, schrittSchutz({ ablaufId: m.id, nr: s.nr, modell: m, schritt: s, funktionen: PF })]))),
  zeilen: () => {
    const s = lernSicht({ messung: PMESS, modelle: PM, funktionen: PF });
    return J([s.fristen.liste.map(fristZeile), s.eskalation.liste.map(eskalationZeile), s.wandern.liste.map((z) => wandernZeile(z, PF))]);
  },
  entlastung: () => J(entlastungSzenario({ modelle: PM, funktionen: PF, laufend: PLAUFEND, messung: PMESS })),
  entlastungOhneLast: () => J(entlastungSzenario({ modelle: PM, funktionen: PF, laufend: null, messung: null })),
  entlastungUngemessen: () => J(entlastungSzenario({ modelle: PM, funktionen: PF, laufend: PLAUFEND })),
});

const mit = (karte, f) => { schalterLeserSetzen(() => karte); try { return f(); } finally { schalterLeserSetzen(null); } };
const LERN_AN = { ...KARTE_BASIS, "zwilling:lernen_1203": "an" };
/** Les RENDUS : nom → (karte) → html (la carte reçoit en plus la clé du lot T10 sous ses formes AUS). */
export const RENDU = Object.freeze({
  lernKarteProd: (k) => mit({ ...LERN_AN, ...k }, () => renderToStaticMarkup(createElement(LernKarte, { ich: { drole: "chefin" }, messung: PMESS, modelle: PM, funktionen: PF }))),
  lernKarteNichtGelesen: (k) => mit({ ...LERN_AN, ...k }, () => renderToStaticMarkup(createElement(LernKarte, { ich: { drole: "chefin" }, messung: null, modelle: PM, funktionen: PF }))),
  lernKarteLeer: (k) => mit({ ...LERN_AN, ...k }, () => renderToStaticMarkup(createElement(LernKarte, { ich: { drole: "chefin" }, messung: { ...PMESS, schritte: [] }, modelle: PM, funktionen: PF }))),
  lernKarteAus: (k) => mit({ ...KARTE_BASIS, ...k }, () => renderToStaticMarkup(createElement(LernKarte, { ich: { drole: "chefin" }, messung: PMESS, modelle: PM, funktionen: PF }))),
  lernKarteEL: (k) => mit({ ...LERN_AN, ...k }, () => renderToStaticMarkup(createElement(LernKarte, { ich: { drole: "einsatzleiter" }, messung: PMESS, modelle: PM, funktionen: PF }))),
  entlastungKarte: (k) => mit({ ...KARTE_BASIS, "zwilling:qv2_entlastung_1203": "an", ...k }, () => renderToStaticMarkup(createElement(EntlastungKarte,
    { modelle: PM, funktionen: PF, laufend: PLAUFEND, messung: PMESS }))),
  cockpitLernen: (k) => LERN_SZENEN.cockpit({ ...LERN_AN, ...k }),
  cockpitLernenNichtGelesen: (k) => LERN_SZENEN.cockpitNichtGelesen({ ...LERN_AN, ...k }),
  cockpitEntlastung: (k) => LERN_SZENEN.cockpit({ ...LERN_AN, "zwilling:qv2_entlastung_1203": "an", ...k }),
  tabLernen: (k) => LERN_SZENEN.tab({ ...LERN_AN, ...k }),
});
