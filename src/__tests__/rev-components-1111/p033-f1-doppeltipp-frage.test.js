// (repris de a/parcours-033-1111, vert depuis rev-components 18 / b2ae3d9989, P009-06) — était ROUGE VOULU : téléphone, Kraftstoff › Anfragen › « Ja, ablehnen » touché deux fois — le 2e tap tombe sur
// l'onglet « Lage » de la barre du bas et quitte Kraftstoff — à verdir par la correction dans
// src/components/FrageHost.jsx:55 (voir doppeltipp-frage.rouge.mjs et docs/PARCOURS-1111/033.md, F1).
// Le banc construit le VRAI build de prod (URL Supabase fictive) dans un dossier temporaire et joue la sonde
// dans Chromium, réseau coupé hors 127.0.0.1. Sans Chromium, il se tait (convention ext11.ma-mobil-390).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { execFileSync, spawnSync } from "node:child_process";

const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
const SONDE = path.resolve("src/__tests__/rev-components-1111/p033-f1-doppeltipp-frage.sonde.mjs");

describe.skipIf(!CHROME)("PARCOURS 033 · F1 — double tap sur la boîte de confirmation", () => {
  it("ROUGE : après un double tap sur « Ja, ablehnen », on reste dans Kraftstoff", () => {
    const dist = fs.mkdtempSync(path.join(os.tmpdir(), "parcours-033-"));
    try {
      const umwelt = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^VITE_|^NODE_ENV$|^TEST$/.test(k)));   // le build de prod, pas l environnement du banc
      execFileSync("node", ["node_modules/vite/bin/vite.js", "build", "--outDir", dist, "--emptyOutDir", "--logLevel", "error"], { stdio: ["ignore", "ignore", "pipe"],
        env: { ...umwelt, VITE_SUPABASE_URL_STAGING: "https://bank.supabase.co", VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "aus" } });
      const r = spawnSync(process.execPath, [SONDE, "--dist", dist], { encoding: "utf8", env: { ...process.env, TZ: "UTC" }, timeout: 400000 });
      expect(r.status, "banc cassé : " + (r.stderr || "").slice(0, 300)).not.toBe(2);
      expect(r.stdout).toContain("VERT");
      expect(r.status).toBe(0);
    } finally { fs.rmSync(dist, { recursive: true, force: true }); }
  }, 900000);
});
