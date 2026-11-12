// Outil du profil off-c (pas un banc) : build de prod local vers un dossier hors dépôt, branché sur le double Supabase du banc.
import path from "node:path";
export const FAKE = "https://bank.supabase.co";
export const DIST = path.resolve(process.env.OFFC_DIST || path.join(process.env.BANK_TMP || "/tmp", "josan-offc-dist"));
export async function bauen({ neu = false } = {}) {
  const fs = await import("node:fs");
  if (!neu && fs.existsSync(path.join(DIST, "index.html"))) return DIST;
  Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" });
  const { build } = await import("vite");
  const base = (await import(path.join(process.cwd(), "vite.config.js"))).default;
  const cfg = typeof base === "function" ? base({ command: "build", mode: "production" }) : base;
  await build({ ...cfg, configFile: false, root: process.cwd(), logLevel: "error", build: { ...cfg.build, outDir: DIST, emptyOutDir: true } });
  return DIST;
}
if (import.meta.url === `file://${process.argv[1]}`) { const d = await bauen({ neu: true }); console.log("build:", d); }
