// ============================================================
//  GÉNÉRATEUR de ref/tafel-tete-7f29601cca.json (banc c2-constats-vsk-1219/tafel-quellen-frische-1219, ②) — option (a) de la
//  proposition à COORD2 (méthode du n°106, comme c2-vsk-1219/ref/vergleich-ref-erzeugen.gen.jsx). Mêmes rendus que le banc
//  (scène ../_scene.jsx, clé fix:v2_tafel_quellen_frische_1219 ABSENTE, 5 profils × 3 âges × echte_daten AN / AUS, Date figée au
//  2026-12-16T10:00:00Z, relais il y a 2 / 30 / 120 Min.) ; écrit les 30 empreintes sha256 sous { basis, ref }. Le banc n'est pas touché.
//  Lancement (jamais dans la suite : ce n'est pas un *.test.*) :
//    REF_BASIS=<sha10> node --import ./scripts/bank-wache.mjs node_modules/.bin/vitest run --config src/__tests__/c2-constats-vsk-1219/ref/erzeugen.config.mjs
//  REF_ZIEL=<fichier> écrit ailleurs (contrôle) ; REF_HTML_DIR=<dossier> écrit aussi les 30 HTML (relecture du diff, hors dépôt).
//  Aucun fichier de paie : la scène teste les noms AVANT toute lecture (banc ⑤).
// ============================================================
import { it, expect, vi } from "vitest";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { karte, alsProfil, melden, rendern, aufraeumen } from "../_scene.jsx";
import { echtStand } from "../../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { V2Tafel } from "../../../modules/v2/ansicht/tafel/V2Tafel.jsx";

const KEY = "fix:v2_tafel_quellen_frische_1219";
const ZIEL = process.env.REF_ZIEL || path.join(__dirname, "tafel-tete-7f29601cca.json");
const T0 = Date.parse("2026-12-16T10:00:00Z");
const M0 = Math.floor(T0 / 60000);
const PROFILE = ["chefin", "master", "einsatzleiter", "mitarbeiter", ""];
const ALTER = [2, 30, 120];
const sha = (s) => createHash("sha256").update(s).digest("hex");

it("écrit les 30 empreintes (clé absente)", () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(T0));
  const ref = {};
  try {
    for (const p of PROFILE) for (const a of ALTER) for (const e of [true, false]) {
      alsProfil(p); karte({ echt: e, extra: { [KEY]: undefined } }); melden(echtStand(), M0 - a);
      const html = rendern(h(V2Tafel));
      const k = `${p || "-"}|${a}|${e ? "echt" : "kopie"}`;
      ref[k] = sha(html);
      if (process.env.REF_HTML_DIR) fs.writeFileSync(path.join(process.env.REF_HTML_DIR, `${k.replace(/\|/g, "_")}.html`), html);
      aufraeumen();
    }
  } finally { vi.useRealTimers(); }
  expect(Object.keys(ref).length).toBe(30);
  fs.writeFileSync(ZIEL, JSON.stringify({ basis: process.env.REF_BASIS || "?", ref }, null, 1) + "\n");
});
