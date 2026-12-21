// ============================================================
//  12.11.2026 · TRAIN 34 — LE dist/ DU HOOK session-start EST FACTICE (A.chef-lib, décision A 06:55Z ②).
//  `.claude/hooks/session-start.sh` (bauen_wenn_noetig) bâtissait dist/ avec les VRAIES
//  VITE_SUPABASE_* du conteneur à chaque reprise. Ce banc joue la VRAIE fonction du hook,
//  avec un `npm` de banc qui note l'environnement reçu, et prouve :
//   ① le build reçoit des adresses FACTICES (127.0.0.1:9), jamais celles du conteneur ;
//   ② un dist/ qui porte une adresse réelle est SUPPRIMÉ puis rebâti ;
//   ③ un dist/ propre n'est pas rebâti (les 4,4 s ne sont payées qu'une fois).
//  Les adresses « réelles » sont INVENTÉES (zzzz…supabase.co).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const HOOK = fs.readFileSync(path.join(WURZEL, ".claude/hooks/session-start.sh"), "utf8");
const P_URL = "https://zzzzprodbancinvente.supabase.co", S_URL = "https://zzzzstagbancinvente.supabase.co";

/** Les définitions du hook (variables DIST_*, fonctions), sans ses actions de démarrage. */
function hookDefinitionen() {
  const a = HOOK.indexOf("DIST_FAUX_URL=");
  const e = HOOK.indexOf("# Le clone du cloud est SUPERFICIEL");
  expect(a, "le hook définit DIST_FAUX_URL").toBeGreaterThan(0);
  return HOOK.slice(a, e);
}

function spielen(distInhalt) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hook-dist-factice-"));
  fs.mkdirSync(path.join(dir, "scripts/lib"), { recursive: true });
  fs.copyFileSync(path.join(WURZEL, "scripts/lib/banc-ohne-prod.mjs"), path.join(dir, "scripts/lib/banc-ohne-prod.mjs"));
  fs.writeFileSync(path.join(dir, "package.json"), '{"type":"module"}');
  fs.symlinkSync(path.join(WURZEL, "node_modules"), path.join(dir, "node_modules"));
  if (distInhalt != null) { fs.mkdirSync(path.join(dir, "dist/assets"), { recursive: true }); fs.writeFileSync(path.join(dir, "dist/index.html"), "<!doctype html>"); fs.writeFileSync(path.join(dir, "dist/assets/a.js"), distInhalt); }
  const bin = path.join(dir, ".bin"); fs.mkdirSync(bin);
  // npm de banc : note l'environnement reçu, puis pose un dist/ minimal
  fs.writeFileSync(path.join(bin, "npm"), '#!/bin/bash\nenv | grep "^VITE_SUPABASE_" | sort > npm-env.txt\necho "$@" > npm-args.txt\nmkdir -p dist && echo "<!doctype html>" > dist/index.html\n');
  fs.chmodSync(path.join(bin, "npm"), 0o755);
  const skript = `set -euo pipefail\n${hookDefinitionen()}\nbauen_wenn_noetig\n`;
  const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITE_SUPABASE_/.test(k))), PATH: `${bin}:${process.env.PATH}`,
    VITE_SUPABASE_URL_PRODUKTION: P_URL, VITE_SUPABASE_KEY_PRODUKTION: "sb_publishable_invente_p",
    VITE_SUPABASE_URL_STAGING: S_URL, VITE_SUPABASE_KEY_STAGING: "sb_publishable_invente_s", VITE_SUPABASE_URL: P_URL, VITE_SUPABASE_KEY: "sb_publishable_invente_p" };
  const r = spawnSync("bash", ["-c", skript], { cwd: dir, env, encoding: "utf8", timeout: 60_000 });
  const lies = (n) => (fs.existsSync(path.join(dir, n)) ? fs.readFileSync(path.join(dir, n), "utf8") : null);
  return { r, npmEnv: lies("npm-env.txt"), npmArgs: lies("npm-args.txt"), altesJs: fs.existsSync(path.join(dir, "dist/assets/a.js")) };
}

describe("hook session-start · dist/ factice", () => {
  it("① dist/ absent : le build reçoit 127.0.0.1:9 pour les deux mondes, aucune adresse du conteneur", () => {
    const { r, npmEnv, npmArgs } = spielen(null);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(npmArgs).toMatch(/^run build/);
    expect(npmEnv).toContain("VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9");
    expect(npmEnv).toContain("VITE_SUPABASE_URL_STAGING=http://127.0.0.1:9");
    expect(npmEnv).not.toMatch(/supabase\.co/);
    expect(npmEnv).not.toMatch(/^VITE_SUPABASE_URL=/m);
    expect(npmEnv).not.toMatch(/^VITE_SUPABASE_KEY=/m);
  }, 70_000);
  it("② dist/ qui porte une adresse réelle : supprimé, puis rebâti factice", () => {
    const { r, npmEnv, altesJs } = spielen(`const u="${P_URL}";`);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain("supprime");
    expect(altesJs, "l'ancien paquet est parti").toBe(false);
    expect(npmEnv).toContain("VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9");
  }, 70_000);
  it("③ dist/ propre (adresses factices) : rien n'est rebâti", () => {
    const { r, npmEnv, altesJs } = spielen('const u="http://127.0.0.1:9";const v="https://bank.supabase.co";');
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(npmEnv, "npm n'a pas été appelé").toBeNull();
    expect(altesJs).toBe(true);
  }, 70_000);
});
