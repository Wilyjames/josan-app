// ROUGE VOULU : P035-1 (« → offen » défait d'un tap une décision, sans question ni motif — App.jsx:13637), P035-2 (boutons de décision désactivés peints actifs — refonte/kommunikation.js:221), P035-3 (aide Einsatzleitung fausse, « Chefin » — App.jsx:13502) — à verdir par les corrections dans src/legacy/App.jsx et src/styles/refonte/kommunikation.js
//
// Enveloppe vitest de la sonde d'écran `schirm-035.rouge.mjs` : elle construit le VRAI build de prod (Supabase
// doublé, local seulement) — ou prend celui de P035_DIST —, joue les trois gestes dans Chromium sur le monde de
// banc PGlite, et juge chaque faute séparément. Lent (build + monde ≈ 3-5 min) : timeout large.
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";

const ROOT = process.cwd();
let sortie = "";
beforeAll(() => {
  let dist = process.env.P035_DIST;
  if (!dist) {
    dist = fs.mkdtempSync(path.join(os.tmpdir(), "p035-dist-"));
    execFileSync("npx", ["vite", "build", "--outDir", dist, "--emptyOutDir", "--logLevel", "error"], { cwd: ROOT, stdio: "pipe",
      env: { ...process.env, VITE_SUPABASE_URL_STAGING: "https://bank.supabase.co", VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "aus" } });
    const sw = path.join(dist, "sw.js"); fs.writeFileSync(sw, fs.readFileSync(sw, "utf8").replaceAll("__BUILD__", "bank"));
  }
  const r = spawnSync("node", [path.join(ROOT, "src/__tests__/parcours-035-1111/schirm-035.rouge.mjs"), "--dist", dist], { cwd: ROOT, env: { ...process.env, TZ: "UTC" }, encoding: "utf8" });
  if (r.status === 2 || r.status == null) throw new Error("sonde cassée : " + (r.stderr || "").slice(-400));
  sortie = r.stdout;
}, 900000);

const zeile = (n) => (sortie.split("\n").find((l) => l.startsWith(n)) || "");
describe("parcours 035 — Anträge en Disposition, joué dans le vrai build", () => {
  it("P035-2 ① « Bestätigen » désactivé se voit désactivé", () => { expect(zeile("①"), sortie).toMatch(/→ VERT/); });
  it("P035-1 ② « → offen » sur un Urlaub genehmigt pose une question et ne défait rien d'un tap", () => { expect(zeile("②"), sortie).toMatch(/→ VERT/); });
  it("P035-3 ③ la bande d'aide Einsatzleitung dit la vraie répartition (ni « Chefin »)", () => { expect(zeile("③"), sortie).toMatch(/→ VERT/); });
});
