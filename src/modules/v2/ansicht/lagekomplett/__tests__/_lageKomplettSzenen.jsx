// K-LAGE · K-EMPREINTES-2 — les 5 scénarios de la Lage complète, partagés entre le banc (arbre testé) et le rendu de l'« avant »
// (worktree : HEAD moins les blocs du lot, _lageKomplettLot.js). Données INVENTÉES.
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { LageVollAnsicht } from "../../lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../lage/kopie.js";

export const SCHLUESSEL = "concept:v2_lage_komplett_1219";
export const BASIS = { "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_lage_voll_1218": "an" };
const KOPIE = () => ({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: KOPIE_STAND, kopf: null, quellen: {} });
const EINSAETZE = [
  { sid: "s1", iso: "2026-12-14", stunden: 8, baustelle: "A", geplant: true, stufen: { 3: true } },
  { sid: "s2", iso: "2026-12-14", stunden: 8, baustelle: "B", geplant: true, stufen: { 3: false } },
  { sid: "s3", iso: "2026-12-13", stunden: 8, baustelle: "B", geplant: true, stufen: {} },
];
export const SZENEN = {
  "kopie-prognose": () => h(LageVollAnsicht, { quelle: KOPIE(), kette: { glieder: [] }, einsaetze: [], heute: "2026-12-14", dossierAn: true }),
  "kopie-festgestellt": () => h(LageVollAnsicht, { quelle: KOPIE(), kette: null, einsaetze: null, heute: "2026-12-14", startModus: "festgestellt" }),
  "kopie-einsaetze": () => h(LageVollAnsicht, { quelle: KOPIE(), kette: { glieder: [{ nr: 3, gemessen: true, wirksam: 8 }] }, einsaetze: EINSAETZE, heute: "2026-12-14", dossierAn: false, onGehZu: () => {} }),
  "echt-ungelesen": () => h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: false, jetzt: KOPIE_JETZT, stand: null, kopf: null, quellen: { Wochenplan: "nicht gelesen" } }, kette: null, einsaetze: null, heute: "2026-12-14" }),
  leer: () => h(LageVollAnsicht, { quelle: null, kette: null, einsaetze: null, heute: "" }),
};
/** Rend les 5 scénarios avec la carte `karte` (ou une fonction lecteur). */
export function rendern(karte) {
  const aus = {};
  for (const [name, szene] of Object.entries(SZENEN)) { schalterLeserSetzen(typeof karte === "function" ? karte : () => karte); aus[name] = renderToStaticMarkup(szene()); }
  schalterLeserSetzen(null);
  return aus;
}
