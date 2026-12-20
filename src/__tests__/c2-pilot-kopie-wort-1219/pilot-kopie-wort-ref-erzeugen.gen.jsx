// ============================================================
//  GÉNÉRATEUR de pilot-kopie-wort-1219.json (banc pilot-kopie-wort-1219, ①) — méthode du n°106 (validée par COORD2 au n°128),
//  comme c2-constats-vsk-1219/ref/tafel-ref-erzeugen.gen.jsx. Préparation RECOPIÉE du banc (bouchons de paie, carte : toutes les clés
//  concept:v2_* AN, profils de pilot/plan.js + mitarbeiter, V2Pilot rendu au 2026-12-19) ; écrit les 80 empreintes sha256
//  (5 variantes AUS × 16 profils : les 15 de plan.js + mitarbeiter) sous { basis, ref }. Le banc n'est pas touché. La clé fix:pilot_kopie_wort_1219 n'est jamais « an ».
//  Lancement (jamais dans la suite : ce n'est pas un *.test.*) :
//    REF_BASIS=<sha10> node --import ./scripts/bank-wache.mjs node_modules/.bin/vitest run --config src/__tests__/c2-pilot-kopie-wort-1219/erzeugen.config.mjs
//  REF_ZIEL=<fichier> écrit ailleurs (contrôle) ; REF_HTML_DIR=<dossier> écrit aussi les rendus (relecture, hors dépôt).
//  Aucun fichier de paie n'est ouvert : noms écartés AVANT lecture (PAIE_NAME du banc), modules de paie bouchonnés.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { it, expect, afterEach, vi } from "vitest";
// PAIE (règle C1 07:44Z, COORD 07:58Z §4, COMPTE2 I148k) : le graphe d'import du banc atteint trois modules de paie (data/backendFlag.js →
// lib/lohnEntscheide1111.js et modules/lohn/lohnGruppeQuelle.js ; lib/roles.js et lib/rechte.js → lib/lohnKontoProfile.js).
// Ils sont remplacés par des bouchons AVANT tout chargement : le fichier réel n'est jamais ouvert (surveillant paie-garde.wache.mjs : « 0 paie »).
// Les noms viennent des lignes d'import des importeurs, jamais de la paie. Bouchons neutres : clé de paie AUS, aucun droit de paie.
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "lohn:entscheide_1111", lohnEntscheideQuelle: () => {} }));
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => (d == null || d === "" ? [] : [String(d)]), istLohnRecht: () => false }));
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
// Copie locale de d2.PAIE_NAME avec /i (règle reprise/c2-seul-paie-name-i-1219 @ 32300e1ecc) ; le banc vérifie qu'elle reste égale à d2.PAIE_NAME.
const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|^src\/__tests__\/[^/]*lohn[^/]*\/|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { standardRollen } from "../../lib/rechteKatalog.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { appTorSetzen, _appTorLeeren } from "../../modules/v2/kern/appTor.js";
import { _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { PROFILE } from "../../modules/v2/pilot/plan.js";
import { V2Pilot } from "../../modules/v2/ansicht/pilot/V2Pilot.jsx";

const WURZEL = process.cwd();
const REF = process.env.REF_ZIEL || new URL("./pilot-kopie-wort-1219.json", import.meta.url);
const SCHLUESSEL = "fix:pilot_kopie_wort_1219";
const ECHT = "concept:v2_echte_daten_1217";
const paieName = (p) => { const r = path.relative(WURZEL, p).split(path.sep).join("/"); return /(^|\/)lohn/i.test(r) || PAIE_NAME.test(r) || PAIE_NAME.test(`${r}/`); };
const v2Lesen = () => { const s = new Set(); const geh = (d) => { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); if (paieName(p)) continue;   // PAIE : exclu par son NOM, AVANT stat et lecture
  if (fs.statSync(p).isDirectory()) { if (n !== "__tests__") geh(p); } else if (/\.(js|jsx)$/.test(n) && !/lohn/i.test(n)) for (const m of fs.readFileSync(p, "utf8").matchAll(/"(concept:v2_[a-z0-9_]+)"/g)) s.add(m[1]); } };
  geh(path.join(WURZEL, "src")); return [...s].filter((k) => !/lohn/i.test(k)).sort(); };
const ALLE_V2 = v2Lesen();
const karte = (extra) => { const k = {}; for (const s of ALLE_V2) k[s] = "an"; k["fix:v2_sans_kopie_1219"] = "an"; Object.assign(k, extra);
  for (const [s, v] of Object.entries(k)) if (v === undefined) delete k[s]; schalterLeserSetzen(() => k); _readFromFuerBank(k); return k; };
const VARIANTEN_AUS = {
  absent: { [ECHT]: "an" },
  aus: { [ECHT]: "an", [SCHLUESSEL]: "aus" },
  gross: { [ECHT]: "an", [SCHLUESSEL]: "AN" },
  wahr: { [ECHT]: "an", [SCHLUESSEL]: true },
  echtAus: { [ECHT]: "aus", [SCHLUESSEL]: "an" },
};
const AN = { [ECHT]: "an", [SCHLUESSEL]: "an" };
const WER = [...PROFILE, "mitarbeiter"];
const zeigen = (drole) => {
  const ich = { name: "", rolle: drole, drole };
  akteurLeserSetzen(() => ich); setRechteZeilen(null); _appStandLeeren();
  appTorSetzen({ hatRecht: (name, profile) => (profile || []).some((r) => (standardRollen(name) || []).includes(r)), meineProfile: (x) => (x && x.drole ? [x.drole] : []) });
  try { return renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() }, h(V2Pilot, { ich, heute: "2026-12-19" }))); } catch (e) { return `FEHLER ${(e && e.message) || e}`; }
};
const sha = (t) => crypto.createHash("sha256").update(t).digest("hex");
afterEach(() => { _appTorLeeren(); _readFromFuerBank(null); schalterLeserSetzen(null); akteurLeserSetzen(null); setRechteZeilen(null); _appStandLeeren(); });

it("écrit les 80 empreintes (variantes AUS)", () => {
  const ref = {};
  for (const [v, extra] of Object.entries(VARIANTEN_AUS)) for (const d of WER) {
    karte(extra); const html = zeigen(d); ref[`${v}|${d}`] = sha(html);
    if (process.env.REF_HTML_DIR) fs.writeFileSync(path.join(process.env.REF_HTML_DIR, `${v}_${d || "-"}.html`), html);
  }
  expect(Object.keys(ref).length).toBe(Object.keys(VARIANTEN_AUS).length * WER.length);
  fs.writeFileSync(REF, JSON.stringify({ basis: process.env.REF_BASIS || "?", ref }, null, 1) + "\n");
});
