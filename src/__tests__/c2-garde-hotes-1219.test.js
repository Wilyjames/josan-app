// ============================================================
//  C2-GARDE-HOTES (compte 2, lot I57, 19.12.2026) — le compte 2 ne peut JAMAIS ajouter un hôte Supabase au bundle.
//  Un VRAI `vite build` FACTICE, dans un dossier temporaire, avec un environnement ENTIÈREMENT faux :
//   - toutes les VITE_SUPABASE_* du conteneur sont retirées (elles portent la production et le staging réels :
//     src/supabase.js, table WELTEN, les lit d'abord) ;
//   - VITE_SUPABASE_URL = faux, VITE_SUPABASE_URL_STAGING = https://bank.supabase.co → `buildPruefen`
//     (scripts/lib/banc-ohne-prod.mjs) reconnaît un build de BANC et pose la production morte.
//  Le banc liste les hôtes *.supabase.co / *.supabase.in distincts de dist/ (hors faux et bank) et compare leurs
//  EMPREINTES sha256 à la liste figée de la base : un hôte en plus → ROUGE. Les noms ne sont jamais écrits ni
//  affichés : seulement des empreintes et des nombres.
//  Base c2-integration @0b46020f32 : AUCUN hôte (le code n'en porte aucun en dur ; les deux hôtes vus par la
//  recette « VITE_SUPABASE_URL=faux » venaient des variables du conteneur, pas du code).
//  Contre-épreuve : un second vrai build, avec UN import en plus vers un hôte inventé → ROUGE.
//  Durée mesurée : ~10 s par build (2 builds) ; sous 2 min → aucune variable d'activation.
//  Lancer seul : TZ=UTC npx vitest run src/__tests__/c2-garde-hotes-1219.test.js --maxWorkers=1
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/** La liste figée de la base (empreintes sha256 des noms d'hôte, jamais les noms). Vide à @0b46020f32. */
export const FIGEE = Object.freeze([]);

const AUSGENOMMEN = new Set(["bank.supabase.co", "faux.supabase.co"]);
const HOST = /\b((?:[a-z0-9-]+\.)+supabase\.(?:co|in))\b/gi;
const TEXT = /\.(m?js|cjs|html|css|json|webmanifest|txt|svg|xml|map)$/i;
export const empreinte = (h) => crypto.createHash("sha256").update(h.toLowerCase()).digest("hex");

/** Les empreintes des hôtes distincts d'un dist/ (hors faux et bank), triées. */
export function hostEmpreintes(dir) {
  const hosts = new Set();
  const geh = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { geh(p); continue; }
      if (!TEXT.test(e.name)) continue;
      for (const m of fs.readFileSync(p, "utf8").matchAll(HOST)) {
        const h = m[1].toLowerCase();
        if (!AUSGENOMMEN.has(h)) hosts.add(h);
      }
    }
  };
  geh(dir);
  return [...hosts].map(empreinte).sort();
}
/** Ce qui est EN PLUS de la liste figée (empreintes seulement). */
export const enPlus = (liste, figee = FIGEE) => liste.filter((x) => !figee.includes(x));

/** L'environnement factice : rien du conteneur ne passe (ni VITE_SUPABASE_*, ni marques de vitest). */
function fauxEnv() {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITE_SUPABASE_|^VITEST|^TEST$|^NODE_ENV$/.test(k)));
  return { ...env, NODE_ENV: "production",
    VITE_SUPABASE_URL: "https://faux.supabase.co", VITE_SUPABASE_KEY: "faux", VITE_SUPABASE_ANON_KEY: "faux",
    VITE_SUPABASE_URL_STAGING: "https://bank.supabase.co", VITE_SUPABASE_KEY_STAGING: "faux" };
}

/** Un vrai build ; `einschub` : une ligne ajoutée au point d'entrée (src/main.jsx), pour la contre-épreuve. */
function bauen(einschub) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "c2-garde-hotes-"));
  const out = path.join(tmp, "dist");
  const skript = path.join(tmp, "bauen.mjs");
  fs.writeFileSync(skript, `
import { build } from ${JSON.stringify(pathToFileURL(path.join(WURZEL, "node_modules/vite/dist/node/index.js")).href)};
const einschub = ${JSON.stringify(einschub || "")};
await build({ root: ${JSON.stringify(WURZEL)}, configFile: ${JSON.stringify(path.join(WURZEL, "vite.config.js"))}, logLevel: "error",
  build: { outDir: ${JSON.stringify(out)}, emptyOutDir: true },
  plugins: einschub ? [{ name: "c2-garde-hotes-einschub", enforce: "pre",
    transform(code, id) { return id.split("?")[0].endsWith("/src/main.jsx") ? code + "\\n" + einschub + "\\n" : null; } }] : [] });
`);
  // argv « build » : vite.config.js pose les interrupteurs de build (build-schalter.json) comme `npx vite build`.
  const r = spawnSync(process.execPath, [skript, "build"], { cwd: WURZEL, env: fauxEnv(), encoding: "utf8", timeout: 170_000 });
  return { status: r.status, out, tmp };
}

describe("C2-GARDE-HOTES · aucun hôte Supabase en plus dans un build factice", () => {
  let basis;
  beforeAll(() => { basis = bauen(); }, 180_000);
  afterAll(() => { if (basis) fs.rmSync(basis.tmp, { recursive: true, force: true }); });

  it("le build factice réussit et sort ses assets", () => {
    expect(basis.status).toBe(0);
    const n = fs.readdirSync(path.join(basis.out, "assets")).length;
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThanOrEqual(400);
  });
  it("les hôtes du dist (empreintes) : aucun en plus de la liste figée de la base", () => {
    const liste = hostEmpreintes(basis.out);
    expect(enPlus(liste)).toEqual([]);
    expect(liste.length).toBeLessThanOrEqual(FIGEE.length);
  });
  it("le faux hôte des bancs est bien vu puis écarté (la lecture marche)", () => {
    let vu = false;
    const geh = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name);
      if (e.isDirectory()) geh(p); else if (TEXT.test(e.name) && fs.readFileSync(p, "utf8").includes("bank.supabase.co")) vu = true; } };
    geh(basis.out);
    expect(vu).toBe(true);
  });
  it("contre-épreuve : UN import en plus vers un hôte inventé → une empreinte en plus (rouge)", () => {
    const erfunden = "zz-c2-garde-hotes-contre-epreuve.supabase.co";
    const r = bauen(`globalThis.__c2GardeHotes = "https://${erfunden}/rest/v1";`);
    expect(r.status).toBe(0);
    const plus = enPlus(hostEmpreintes(r.out));
    expect(plus).toEqual([empreinte(erfunden)]);
    fs.rmSync(r.tmp, { recursive: true, force: true });
  }, 180_000);
  it("la liste figée ne porte que des empreintes sha256, jamais un nom", () => {
    for (const x of FIGEE) expect(x).toMatch(/^[0-9a-f]{64}$/);
    expect(fs.readFileSync(fileURLToPath(import.meta.url), "utf8")).not.toMatch(/https:\/\/[a-z0-9]{20}\.supabase\.(co|in)/);
  });
});
