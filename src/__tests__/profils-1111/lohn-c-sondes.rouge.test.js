// @vitest-environment node
// ============================================================
//  12.11.2026 · M2.chef-profils-2 — BANC VITEST DES SONDES NAVIGATEUR du profil lohn-c (réécriture DÉCLARÉE).
//  Règle A (…dvpj §1) : un navigateur de banc ne part QUE de vitest, dont les setupFiles posent la garde
//  (setup-netzsperre + setup-banc-ohne-prod, arbre contenant @6dfaaf9adb), sans les 4 VITE_SUPABASE_*,
//  sous scripts/profils-1111/lanceur-sur.sh (proxy-piège, N imprimé, N = 0 exigé).
//  Chaque sonde scripts/profils-1111/lohn-c-*.rouge.mjs exporte lauf() ; son corps et ses conditions sont
//  ceux de l'ancienne sonde node. UN expect par sonde, sur le même code qu'avant : 0 = vert ; 1/3/4/5 = rouge
//  (faute prouvée, voulu) ; 2 = banc cassé. Module de harnais neuf et BANK_TMP neuf pour chaque sonde, comme
//  quand chaque sonde était un processus à part.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { istFalscheAdresse } from "../../../scripts/lib/banc-ohne-prod.mjs";

const DOSSIER = path.resolve("scripts/profils-1111");
const SONDES = fs.readdirSync(DOSSIER).filter((f) => f.startsWith("lohn-c-") && f.endsWith(".rouge.mjs")).sort();

beforeAll(() => {
  execSync("git merge-base --is-ancestor 6dfaaf9adb HEAD", { stdio: "ignore" });   // lève si la garde manque
  for (const [k, v] of Object.entries(process.env))
    if (k.startsWith("VITE_SUPABASE_URL") && !istFalscheAdresse(v)) throw new Error(`garde : ${k} n'est pas une adresse morte`);
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.HTTPS_PROXY || "")) throw new Error("garde : pas sous lanceur-sur.sh (proxy-piège absent)");
  // lohn-c : les deux sondes servent un build de banc (comme rejeu-t33 : adresse factice https://bank.supabase.co).
  const dist = fs.mkdtempSync(path.join(os.tmpdir(), "lohn-c-dist-"));
  execSync(`npx vite build --outDir ${JSON.stringify(dist)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, VITE_SUPABASE_URL_STAGING: "https://bank.supabase.co", VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "aus" } });
  process.env.LOHN_C_DIST = dist;
});

afterAll(() => { if (process.env.LOHN_C_DIST) fs.rmSync(process.env.LOHN_C_DIST, { recursive: true, force: true }); });

describe.sequential("lohn-c — sondes navigateur (vitest + garde)", () => {
  for (const f of SONDES) {
    it(f, async () => {
      vi.resetModules();
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bk-"));
      const avant = { BANK_TMP: process.env.BANK_TMP, TMPDIR: process.env.TMPDIR };
      Object.assign(process.env, { BANK_TMP: tmp, TMPDIR: tmp });
      const lignes = []; const log = vi.spyOn(console, "log").mockImplementation((...a) => { lignes.push(a.join(" ")); });
      let r;
      try { r = await (await import(pathToFileURL(path.join(DOSSIER, f)).href)).lauf(); }
      finally {
        log.mockRestore();
        for (const [k, v] of Object.entries(avant)) if (v == null) delete process.env[k]; else process.env[k] = v;
        fs.rmSync(tmp, { recursive: true, force: true });
      }
      const json = lignes.filter((l) => l.startsWith("{")).pop() || lignes.slice(-1)[0] || "";
      console.info(`${f} : code ${r.code} ; ${json.slice(0, 240)}`);
      expect(r.code, `${f} (code ${r.code}, 2 = banc cassé) ${json.slice(0, 400)}`).toBe(0);
    }, 900_000);
  }
});
