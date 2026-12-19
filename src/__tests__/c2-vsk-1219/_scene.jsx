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
import { setRechteZeilen, DROLE_ZU_ROLLE } from "../../lib/rechteSpeicher.js";
import { standardRollen } from "../../lib/rechteKatalog.js";
import { VERLAUF_RECHT } from "../../modules/v2/anschluss/sicht.js";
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
export function standardZeilen() {
  const z = [];
  for (const recht of [...new Set(Object.values(VERLAUF_RECHT).flat())]) {
    for (const d of standardRollen(recht) || []) if (DROLE_ZU_ROLLE[d]) z.push({ rolle: DROLE_ZU_ROLLE[d], permission: recht });
  }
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
