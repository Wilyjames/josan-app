// @vitest-environment node
// ============================================================
//  12.11.2026 · M2.chef-profils-2 — BANC VITEST DES SONDES NAVIGATEUR du profil dispo-l (réécriture DÉCLARÉE).
//  Règle A (…dvpj §1) : un navigateur de banc ne part QUE de vitest, dont les setupFiles posent la garde
//  (setup-netzsperre + setup-banc-ohne-prod, arbre contenant @6dfaaf9adb), sans les 4 VITE_SUPABASE_*,
//  sous scripts/profils-1111/lanceur-sur.sh (proxy-piège, N imprimé, N = 0 exigé).
//  Chaque sonde scripts/profils-1111/dispo-l-*.rouge.mjs exporte lauf() ; son corps et ses conditions sont
//  ceux de l'ancienne sonde node. UN expect par sonde, sur le même code qu'avant : 0 = vert ; 1/3/4/5 = rouge
//  (faute prouvée, voulu) ; 2 = banc cassé. Module de harnais neuf pour chaque sonde.
//  Le BUILD n'est PAS fait ici (M2 07:23Z §2) : une étape de build seule, sans navigateur, le pose avant vitest
//  (outils-chef-profils/bauen-sondes.mjs) et donne son dossier dans SONDES_DIST ; le banc ne fait que le servir.
// ============================================================
import { describe, it, expect, beforeAll, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { istFalscheAdresse } from "../../../scripts/lib/banc-ohne-prod.mjs";

const DOSSIER = path.resolve("scripts/profils-1111");
const SONDES = fs.readdirSync(DOSSIER).filter((f) => f.startsWith("dispo-l-") && f.endsWith(".rouge.mjs")).sort();

beforeAll(() => {
  execSync("git merge-base --is-ancestor 6dfaaf9adb HEAD", { stdio: "ignore" });   // lève si la garde manque
  for (const [k, v] of Object.entries(process.env))
    if (k.startsWith("VITE_SUPABASE_URL") && !istFalscheAdresse(v)) throw new Error(`garde : ${k} n'est pas une adresse morte`);
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.HTTPS_PROXY || "")) throw new Error("garde : pas sous lanceur-sur.sh (proxy-piège absent)");
  if (!process.env.SONDES_DIST || !fs.existsSync(path.join(process.env.SONDES_DIST, "index.html"))) throw new Error("garde : pas de dist construit AVANT vitest (SONDES_DIST)");
});

describe.sequential("dispo-l — sondes navigateur (vitest + garde)", () => {
  for (const f of SONDES) {
    it(f, async () => {
      vi.resetModules();
      const lignes = []; const log = vi.spyOn(console, "log").mockImplementation((...a) => { lignes.push(a.join(" ")); });
      let r;
      try { r = await (await import(pathToFileURL(path.join(DOSSIER, f)).href)).lauf(); }
      finally { log.mockRestore(); }
      const json = lignes.filter((l) => l.startsWith("{")).pop() || lignes.slice(-1)[0] || "";
      console.info(`${f} : code ${r.code} ; ${json.slice(0, 240)}`);
      if (process.env.SONDES_VERDICTS) fs.appendFileSync(process.env.SONDES_VERDICTS, `${f} : code ${r.code} ; ${json.slice(0, 240).replace(/\n/g, " ")}\n`);   // vitest 4 tait la console des tests verts
      expect(r.code, `${f} (code ${r.code}, 2 = banc cassé) ${json.slice(0, 400)}`).toBe(0);
    }, 900_000);
  }
});
