// Étape de BUILD SEULE des sondes d'un profil (M2 07:23Z §2) : node, AUCUN navigateur, lancée sous lanceur-sur.sh
// (env -u des VITE_SUPABASE_*), NODE_ENV=production, hors vitest. Appelle la fonction de build DU HARNAIS (même dossier,
// mêmes marques) ; à défaut, sa commande vite build exacte. Le banc vitest ne fait ensuite que servir ce dist.
// Usage (cwd = l'arbre du profil, TMPDIR = BANK_TMP = dossier du banc) : node bauen-sondes.mjs <profil>
import path from "node:path";
import os from "node:os";
import fs from "node:fs";
import { execSync } from "node:child_process";
import { pathToFileURL } from "node:url";
const P = process.argv[2]; const R = process.cwd(); const T = process.env.BANK_TMP;
if (!T || os.tmpdir() !== T) throw new Error("BANK_TMP et TMPDIR doivent être le dossier du banc");
for (const k of Object.keys(process.env)) if (/^VITE_SUPABASE_|^VITEST|^TEST$/.test(k)) throw new Error("environnement non propre : " + k);
process.env.NODE_ENV = "production";
const lib = (f) => import(pathToFileURL(path.join(R, "scripts/profils-1111", f)).href);
const vb = (dist, env) => execSync(`npx vite build --outDir ${JSON.stringify(dist)} --emptyOutDir`, { cwd: R, stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, ...env } });
const FAKE = { VITE_SUPABASE_URL_STAGING: "https://bank.supabase.co", VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" };
const ziel = {
  "dispo-l": async () => (await lib("dispo-l-lib.mjs")).distAssurer(),
  "gf-f": async () => { const m = await lib("gf-f-lib.mjs"); await m.bauen(true); return m.DIST; },
  "gf-l": async () => { const d = path.join(T, "josan-gf-l-dist"); vb(d, { ...FAKE, VITE_MA_SCHLANK: "aus" }); return d; },
  "off-c": async () => (await lib("off-c-build.mjs")).bauen({ neu: true }),
  "off-l": async () => { const d = path.join(T, "off-l-dist-A"); await (await lib("off-l-lib.mjs")).bauen(d, { neu: true }); return d; },
  "tl-l": async () => (await lib("tl-l-banc.mjs")).bauen().dist,
  "lohn-c": async () => { const d = path.join(T, "lohn-c-dist"); vb(d, { ...FAKE, VITE_MA_SCHLANK: "aus" }); return d; },
  "gf-c": async () => { const d = path.join(T, "josan-gf-c-dist"); vb(d, FAKE); return d; },
  "verw-c": async () => { const d = path.join(T, "josan-verw-c-dist"); vb(d, FAKE); return d; },
};
if (!ziel[P]) throw new Error("profil sans sondes : " + P);
const d = await ziel[P]();
if (!fs.existsSync(path.join(d, "index.html"))) throw new Error("build sans index.html : " + d);
console.log("BUILD-OK " + P + " → " + d);
