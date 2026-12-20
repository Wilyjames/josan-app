// ============================================================
//  C2 I148l (compte 2, 19.12.2026) — CONSTATS VSK : la scène locale des deux bancs (modèle : c2-vsk-1219/_scene.jsx,
//  origin/reprise/c2-seul-vsk-a-1219 @ 9c786ef9f6). Copies vérifiées sur le texte, jamais importées :
//  anschluss/__tests__/_rechte.js (standardZeilen, alsProfil) et c2-sans-kopie-1219/schluessel.js (c2Schluessel).
//  PAIE (voie a, C1 08:00Z) : l'import transitif est toléré ; la garde par le NOM (PAIE_NAME + « lohn » sans casse) est
//  appliquée AVANT tout stat ou lecture quand la scène parcourt src/.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PAIE_NAME } from "../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "../../lib/rechteSpeicher.js";
import { standardRollen } from "../../lib/rechteKatalog.js";
import { VERLAUF_RECHT } from "../../modules/v2/anschluss/sicht.js";

export { PAIE_NAME };
export const istPaie = (rel) => PAIE_NAME.test(rel) || /(^|\/)lohn/i.test(rel);
export const ECHT = "concept:v2_echte_daten_1217";
export const SANS_KOPIE = "fix:v2_sans_kopie_1219";

// --- copie de anschluss/__tests__/_rechte.js ---
export function standardZeilen() {
  const z = [];
  for (const recht of [...new Set(Object.values(VERLAUF_RECHT).flat())]) {
    for (const d of standardRollen(recht) || []) if (DROLE_ZU_ROLLE[d]) z.push({ rolle: DROLE_ZU_ROLLE[d], permission: recht });
  }
  return z;
}
export function alsProfil(drole) {
  akteurLeserSetzen(drole ? () => ({ name: "", rolle: drole, drole }) : null);
  setRechteZeilen(standardZeilen());
}

// --- copie de c2-sans-kopie-1219/schluessel.js (c2Schluessel) : le nom testé AVANT stat et lecture ---
const ZUGANG_ALLE = ["chiffres_1219", "ecran_dossier_1217", "ecran_krise_1217", "ecran_lage_1217", "ecran_lage_voll_1218", "ecran_mz_1217", "ecran_nutzen_1219",
  "ecran_selbst_1217", "ecran_stadt_1217", "ecran_tafel_1219", "ecran_terrain_1217", "ecran_vergleich_1217", "ecran_wochenplan_1217", "ergebnis_1218",
  "inverse_1219", "krise_voll_1218", "libellen_1218", "messen_1219", "niveau4_1219", "pilot_1219", "ressourcen_1219", "selbst_faelle_1217", "warum_1218"];
export const GELESEN = [];
export function c2Schluessel(wurzel = process.cwd()) {
  const s = new Set(ZUGANG_ALLE.map((k) => `concept:v2_${k}`));
  const gehen = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      const rel = path.relative(wurzel, p).split(path.sep).join("/");
      if (istPaie(rel)) continue;   // PAIE : AVANT tout stat ou lecture
      if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") gehen(p); continue; }
      if (!/\.(m?js|jsx)$/.test(e.name) || /\.test\./.test(e.name)) continue;
      GELESEN.push(rel);
      for (const m of fs.readFileSync(p, "utf8").matchAll(/concept:v2_[a-z0-9_]*[a-z0-9]/g)) s.add(m[0]);
    }
  };
  gehen(path.join(wurzel, "src"));
  return [...s].sort();
}

let ALLE = null;
/** La carte : toutes les clés concept:v2_* AN, echte_daten et sans_kopie selon `echt`, plus `extra` (undefined = retirée). */
export function karte({ echt = true, extra = {} } = {}) {
  if (!ALLE) ALLE = c2Schluessel();
  const k = Object.fromEntries(ALLE.map((x) => [x, "an"]));
  k[ECHT] = echt ? "an" : "aus"; k[SANS_KOPIE] = "an";
  for (const [s, v] of Object.entries(extra)) { if (v === undefined) delete k[s]; else k[s] = v; }
  _readFromFuerBank(k); schalterLeserSetzen(() => k);
  return k;
}
export const rendern = (el) => renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient({ defaultOptions: { queries: { retry: false } } }) }, el));
export const text = (html) => html.replace(/<style[^]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/\s+/g, " ").trim();
/** Le relais de l'app reçoit `stand` à la minute `gemeldet` (heure de LECTURE des sources). */
export function melden(stand, gemeldet) { _appStandLeeren(); if (stand) appStandMelden(stand, { an: () => true, jetzt: () => gemeldet }); }
export function aufraeumen() { _appStandLeeren(); schalterLeserSetzen(null); _readFromFuerBank(null); akteurLeserSetzen(null); setRechteZeilen(null); }
