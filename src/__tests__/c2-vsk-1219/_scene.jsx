// ============================================================
//  C2-VSK (I150k, compte 2) — LA SCÈNE LOCALE des bancs vraies données (règle C1 07:44Z, COORD2 08:12Z) : copies de
//  c2-echt-r-serie-1219/_buehne.jsx (zeigen, karte, text, kopieMarken, KOPIE_SPUR, A61, SCHIRME), de
//  anschluss/__tests__/_rechte.js (standardZeilen, alsProfil, rechteLeeren) et de c2-sans-kopie-1219/schluessel.js (c2Schluessel).
//  Ces trois fichiers ne sont plus IMPORTÉS (leurs graphes chargent la paie) ; ils sont relus comme TEXTE par ohne-paie-1219.test.js,
//  qui vérifie chaque copie. c2Schluessel : le nom est testé (PAIE_NAME de d2-alt-spuren.mjs, + « lohn » sans casse) AVANT
//  toute lecture ; aucun fichier de paie n'est ouvert. Les modules de paie du graphe des écrans sont remplacés par ./_ohnePaie.js.
// ============================================================
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as FAUL from "../../components/FaulerBildschirm.jsx";
import * as RECHTE from "../../lib/rechte.js";
import * as FIXSICHT from "../../lib/fixProfileSicht1216.js";
import * as TOR from "../../modules/v2/kern/appTor.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { appStandMelden, appStandTeilMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";   // C3 K-ROUGES-ESSAI-B : plus de rechteKatalog/sicht (copie de la table I163k, sans paie)
import { V2LageKopf } from "../../modules/v2/ansicht/V2LageKopf.jsx";
import { V2LageVoll } from "../../modules/v2/ansicht/lage/V2LageVoll.jsx";
import { V2WochenplanBand } from "../../modules/v2/ansicht/V2WochenplanBand.jsx";
import { V2Dossier } from "../../modules/v2/ansicht/V2Dossier.jsx";
import { V2Vergleich } from "../../modules/v2/ansicht/V2Vergleich.jsx";
import { V2Krise } from "../../modules/v2/ansicht/V2Krise.jsx";
import { V2Tafel } from "../../modules/v2/ansicht/tafel/V2Tafel.jsx";

import { c2Schluessel } from "./_schluessel.js";   // la liste des clés et la garde de paie (sans écran : Chromium s'en sert aussi)
export { PAIE_NAME, istPaie, c2Schluessel } from "./_schluessel.js";

// --- copie de anschluss/__tests__/_rechte.js ---
const STANDARD_TABELLE = Object.freeze([
  ["ansicht.plan", ["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "materialwirtschaft", "ln_manager", "projektmanager", "qualitaetsmanagement"]],
  ["ansicht.antr", ["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzleiter", "verwaltung", "lohn", "qualitaetsmanagement"]],
  ["ansicht.abwesenheiten", ["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "verwaltung", "lohn", "qualitaetsmanagement"]],
  ["ansicht.dokumente", ["administrator", "geschaeftsfuehrung", "verwaltung", "qualitaetsmanagement"]],
  ["ansicht.schulungen", ["administrator", "geschaeftsfuehrung", "verwaltung", "qualitaetsmanagement"]],
  ["ansicht.urlaubverw", ["administrator", "geschaeftsfuehrung", "verwaltung", "lohn", "qualitaetsmanagement"]],
  ["ansicht.psakleidung", ["administrator", "geschaeftsfuehrung", "verwaltung", "qualitaetsmanagement"]],
  ["ansicht.kosten", ["administrator", "geschaeftsfuehrung", "verwaltung", "qualitaetsmanagement"]],
  ["ansicht.fzliste", ["administrator", "geschaeftsfuehrung", "einsatzleiter", "fahrgemeinschaft", "kraftstoff", "fuhrpark", "qualitaetsmanagement"]],
  ["ansicht.fzzuord", ["administrator", "geschaeftsfuehrung", "einsatzleiter", "fahrgemeinschaft", "kraftstoff", "fuhrpark", "qualitaetsmanagement"]],
  ["ansicht.fzprotokoll", ["administrator", "geschaeftsfuehrung", "einsatzleiter", "kraftstoff", "fuhrpark", "qualitaetsmanagement"]],
  ["ansicht.fzpostfach", ["administrator", "geschaeftsfuehrung", "einsatzleiter", "kraftstoff", "fuhrpark", "qualitaetsmanagement"]],
  ["ansicht.fzfuehrerschein", ["administrator", "geschaeftsfuehrung", "einsatzleiter", "kraftstoff", "fuhrpark", "qualitaetsmanagement"]],
  ["ansicht.fzadac", ["administrator", "geschaeftsfuehrung", "einsatzleiter", "kraftstoff", "fuhrpark", "qualitaetsmanagement"]],
  ["ansicht.fzwartung", ["administrator", "geschaeftsfuehrung", "einsatzleiter", "kraftstoff", "fuhrpark", "qualitaetsmanagement"]],
  ["ansicht.fzereignis", ["administrator", "geschaeftsfuehrung", "einsatzleiter", "kraftstoff", "fuhrpark", "qualitaetsmanagement"]],
  ["ansicht.fzfahrten", ["administrator", "geschaeftsfuehrung", "einsatzleiter", "kraftstoff", "fuhrpark", "qualitaetsmanagement"]],
  ["ansicht.fzversicherung", ["administrator", "geschaeftsfuehrung", "kraftstoff", "fuhrpark", "verwaltung", "qualitaetsmanagement"]],
  ["ansicht.fzkosten", ["administrator", "geschaeftsfuehrung", "kraftstoff", "fuhrpark", "verwaltung", "qualitaetsmanagement"]],
  ["ansicht.unterkunft", ["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "verwaltung", "qualitaetsmanagement"]],
  ["ansicht.material", ["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzleiter", "materialwirtschaft", "qualitaetsmanagement"]],
  ["ansicht.matverfolgung", ["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzleiter", "materialwirtschaft", "qualitaetsmanagement"]],
].map((z) => Object.freeze([z[0], Object.freeze(z[1])])));
export function standardZeilen() {
  const z = [];
  for (const [permission, rollen] of STANDARD_TABELLE) for (const rolle of rollen) z.push({ rolle, permission });
  return z;
}
export function alsProfil(drole, zeilen = standardZeilen()) {
  akteurLeserSetzen(drole ? () => ({ name: "", rolle: drole, drole }) : null);
  setRechteZeilen(zeilen);
}
export function rechteLeeren() { akteurLeserSetzen(null); setRechteZeilen(null); }

// --- copie de c2-echt-r-serie-1219/_buehne.jsx ---
export const ECHT = "concept:v2_echte_daten_1217";
export const A61 = { faul: typeof FAUL.faul, hatRecht: Object.keys(RECHTE).length, meineProfile: Object.keys(FIXSICHT).length };
if (typeof TOR.appTorTeil("faul") !== "function") TOR.appTorSetzen({ faul: FAUL.faul });
export const faulImTor = () => typeof TOR.appTorTeil("faul");
export const SCHIRME = {
  lage: (heute) => h(V2LageKopf, { daten: null, faelle: [], heute }),
  lageVoll: (heute) => h(V2LageVoll, { daten: null, faelle: [], heute, onGehZu: () => {} }),
  wochenplan: () => h(V2WochenplanBand), dossier: () => h(V2Dossier), vergleich: () => h(V2Vergleich), krise: () => h(V2Krise),
  tafel: () => h(V2Tafel),   // + (I150k) le tableau de bord 6.4, que tafelHost.jsx charge à la demande sous la Lage
};
export const KOPIE_SPUR = ["data-v2-kopie", "alle Daten erfunden", "R-A", "R-B", "Mitarbeiter X", "Verstärkung Y", "14.12.2026, 18:00",
  "Baustelle A", "Baustelle B", "Tor 5", "k-fakt", "k-prog", "k-s-", "Übung (fiktiv)", "(erfunden)", "Übungsannahme", "Gerechnet auf einer Kopie",
  "data-v2-erfunden", "data-v2-simulation"];
let KARTE_AN = null;
export function karte(an = true) {
  if (!KARTE_AN) KARTE_AN = { ...Object.fromEntries(c2Schluessel().map((k) => [k, "an"])), [ECHT]: "an", "fix:v2_sans_kopie_1219": "an" };
  const k = an ? KARTE_AN : Object.fromEntries(Object.entries(KARTE_AN).filter(([x]) => x !== ECHT));
  _readFromFuerBank(k); schalterLeserSetzen(() => k);
  return k;
}
export const text = (html) => html.replace(/<style[^]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/\s+/g, " ").trim();
export const kopieMarken = (html) => KOPIE_SPUR.filter((m) => html.includes(m));
const TEIL = ["fuhrpark", "material", "unterkuenfte", "katalog", "schulungen", "maDokumente", "dokumentTypen", "vertretungsplan"];
export function zeigen(schirm, stand, { an = true, heute = "2026-12-16", profil = "chefin", gemeldet = null } = {}) {
  alsProfil(profil);
  karte(an);
  _appStandLeeren();
  const jetzt = gemeldet == null ? undefined : () => gemeldet;
  if (stand) {
    appStandMelden(stand, { an: () => true, ...(jetzt ? { jetzt } : {}) });
    const teil = Object.fromEntries(TEIL.filter((k) => stand[k] !== undefined).map((k) => [k, stand[k]]));
    if (Object.keys(teil).length) appStandTeilMelden(teil, { an: () => true, ...(jetzt ? { jetzt } : {}) });
  }
  const html = renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient({ defaultOptions: { queries: { retry: false } } }) }, SCHIRME[schirm](heute)));
  return { html, text: text(html) };
}
export function aufraeumen() { _appStandLeeren(); schalterLeserSetzen(null); _readFromFuerBank(null); }
