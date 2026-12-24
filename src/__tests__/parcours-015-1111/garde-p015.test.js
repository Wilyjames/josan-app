// @vitest-environment node
// ============================================================
//  M1.ba-02 · 12.11.2026 — BANC DE LA GARDE p099 des 2 bancs navigateur parcours-015 (environnement node : jsdom n est pas dans le dépôt)
//  (src/__tests__/parcours-015-1111/_garde-p015.mjs). AUCUN navigateur, aucun build : la garde seule,
//  sur des environnements INVENTÉS (aucune vraie adresse, aucune vraie clé), et le texte des deux bancs
//  (lu, jamais importé).
//   ROUGE : la garde REFUSE chaque cas interdit (hors du piège, proxy de session, proxy d'outil, adresse ou
//           clé Supabase réelle, staging présente même morte).
//   VERT  : elle LAISSE PASSER le cas permis (lanceur-sur.sh + env -u : proxys au piège, prod morte du plugin).
//   PLACE : dans les deux bancs, elle est la PREMIÈRE ligne du beforeAll, avant le build et le navigateur.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { pruefen, gardeP015, NETZ, FAUX_URL, FAUX_KEY, WERKZEUG_ALLE, viteBin, bauUmgebung } from "./_garde-p015.mjs";

const PIEGE = "http://127.0.0.1:18999";
const ECHT = "https://zzzzzzzzzzzzzzzzzzzz.supabase.co";            // inventé, de la forme d'un projet réel
/** Le cas PERMIS : ce que voit un banc lancé par lanceur-sur.sh (env -u), après le plugin bancOhneProd. */
const erlaubt = () => ({
  ...Object.fromEntries(NETZ.map((k) => [k, PIEGE])), NO_PROXY: "127.0.0.1,localhost,.localhost",
  NODE_USE_ENV_PROXY: "1",
  VITE_SUPABASE_URL_PRODUKTION: FAUX_URL, VITE_SUPABASE_KEY_PRODUKTION: FAUX_KEY,
  VITE_SUPABASE_URL: FAUX_URL, VITE_SUPABASE_KEY: FAUX_KEY, VITE_UMGEBUNG: "test",
});

describe("garde p015 · les constantes mortes = celles de scripts/lib/banc-ohne-prod.mjs (texte lu, jamais importé)", () => {
  it("FAUX_URL, FAUX_KEY et les faux hôtes sont identiques", () => {
    const t = fs.readFileSync(path.join(process.cwd(), "scripts/lib/banc-ohne-prod.mjs"), "utf8");
    const g = fs.readFileSync(path.join(process.cwd(), "src/__tests__/parcours-015-1111/_garde-p015.mjs"), "utf8");
    expect(t).toContain(`export const FAUX_URL = "${FAUX_URL}";`);
    expect(t).toContain(`export const FAUX_KEY = "${FAUX_KEY}";`);
    const hoste = (x) => x.match(/const FAUX_HOTES = new Set\(\[.*?\]\);/)[0];   // « [::1] » porte un crochet : correspondance paresseuse jusqu'à « ]); »
    expect(hoste(g)).toBe(hoste(t));
    const fn = (x) => x.match(/return FAUX_HOTES\.has\(h\)[^\n]*/)[0];
    expect(fn(g)).toBe(fn(t));
  });
});

describe("garde p015 · VERT : le cas permis passe", () => {
  it("lanceur-sur.sh + env -u : aucune raison, gardeP015 ne lève pas", () => {
    expect(pruefen(erlaubt())).toEqual([]);
    expect(() => gardeP015(erlaubt())).not.toThrow();
  });
  it("un proxy d'outil vers le piège, et un port quelconque du piège, sont permis", () => {
    const e = { ...erlaubt(), ...Object.fromEntries(NETZ.map((k) => [k, "http://127.0.0.1:20001/"])), npm_config_https_proxy: "http://127.0.0.1:20001" };
    expect(pruefen(e)).toEqual([]);
  });
});

describe("garde p015 · ROUGE : chaque cas interdit est refusé", () => {
  const faelle = {
    "hors du lanceur (aucun proxy)": () => { const e = erlaubt(); for (const k of NETZ) delete e[k]; return e; },
    "proxy de la session, pas le piège": () => ({ ...erlaubt(), HTTPS_PROXY: "http://21.0.0.9:15004", https_proxy: "http://21.0.0.9:15004" }),
    "un seul proxy manquant (ALL_PROXY)": () => { const e = erlaubt(); delete e.ALL_PROXY; return e; },
    "piège sur un autre hôte que 127.0.0.1": () => ({ ...erlaubt(), HTTP_PROXY: "http://localhost.evil:18999" }),
    "NODE_USE_ENV_PROXY absent (fetch de Node 22 sortirait à côté du piège)": () => { const e = erlaubt(); delete e.NODE_USE_ENV_PROXY; return e; },
    "NODE_USE_ENV_PROXY autre que « 1 »": () => ({ ...erlaubt(), NODE_USE_ENV_PROXY: "0" }),
    "proxy npm à côté du piège": () => ({ ...erlaubt(), npm_config_https_proxy: "http://21.0.0.9:15004" }),
    "global-agent à côté du piège": () => ({ ...erlaubt(), GLOBAL_AGENT_HTTPS_PROXY: "http://21.0.0.9:15004" }),
    "adresse Supabase réelle (prod)": () => ({ ...erlaubt(), VITE_SUPABASE_URL_PRODUKTION: ECHT }),
    "clé Supabase réelle (prod)": () => ({ ...erlaubt(), VITE_SUPABASE_KEY_PRODUKTION: "sb_publishable_echt_erfunden" }),
    "staging présente (même morte : le plugin ne la pose que si le conteneur la portait)": () => ({ ...erlaubt(), VITE_SUPABASE_URL_STAGING: FAUX_URL, VITE_SUPABASE_KEY_STAGING: FAUX_KEY }),
    "une variable VITE_SUPABASE_* inconnue, réelle": () => ({ ...erlaubt(), VITE_SUPABASE_URL_ALT: ECHT }),
  };
  for (const [name, env] of Object.entries(faelle)) {
    it(name, () => {
      const nein = pruefen(env());
      expect(nein.length, name).toBeGreaterThan(0);
      expect(() => gardeP015(env())).toThrow(/\[garde p015\] REFUS/);
    });
  }
  it("le message nomme les variables, JAMAIS leur valeur", () => {
    const e = { ...erlaubt(), VITE_SUPABASE_URL_PRODUKTION: ECHT, VITE_SUPABASE_KEY_PRODUKTION: "sb_publishable_echt_erfunden", HTTPS_PROXY: "http://21.0.0.9:15004" };
    let m = "";
    try { gardeP015(e); } catch (x) { m = String(x.message); }
    expect(m).toContain("VITE_SUPABASE_URL_PRODUKTION");
    expect(m).not.toContain(ECHT);
    expect(m).not.toContain("sb_publishable_echt_erfunden");
    expect(m).not.toContain("21.0.0.9");
  });
  it("LE CAS RÉEL : un enfant lancé par le vrai lanceur-sur.sh passe la garde ; le même enfant, sans lui, est refusé", () => {
    const garde = path.resolve("src/__tests__/parcours-015-1111/_garde-p015.mjs");
    const kind = [process.execPath, "--input-type=module", "-e", `import { pruefen } from ${JSON.stringify("file://" + garde)}; console.log("P015 " + JSON.stringify(pruefen()));`];
    const lauf = (cmd, args) => JSON.parse(String(execFileSync(cmd, args, { encoding: "utf8", timeout: 60_000, stdio: ["ignore", "pipe", "ignore"], env: { ...process.env, HTTPS_PROXY: "http://21.0.0.9:15004" } })).match(/^P015 (.*)$/m)[1]);
    expect(lauf("bash", [path.resolve("scripts/profils-1111/lanceur-sur.sh"), ...kind])).toEqual([]);
    expect(lauf(kind[0], kind.slice(1)).length).toBeGreaterThan(0);
  }, 90_000);
});

describe("garde p015 · PLACE dans les deux bancs (texte lu, jamais importé)", () => {
  for (const f of ["tl-abwesenheiten-schirm", "tl-antraege-schirm"]) {
    it(`${f} : importe la garde, et l'appelle en PREMIÈRE ligne du beforeAll, avant le build et le navigateur`, () => {
      const t = fs.readFileSync(path.join(process.cwd(), "src/__tests__/parcours-015-1111", f + ".test.js"), "utf8");
      expect(t).toMatch(/import \{ gardeP015(, viteBin, bauUmgebung)? \} from "\.\/_garde-p015\.mjs";/);   // train 36 : la garde porte aussi les aides du build
      const m = t.match(/beforeAll\(async \(\) => \{\n([^\n]*)\n/);
      expect(m && m[1].trim().startsWith("gardeP015();")).toBe(true);
      const i = t.indexOf("gardeP015();");
      expect(i).toBeLessThan(t.indexOf("await bauen();"));
      expect(i).toBeLessThan(t.indexOf("browser = await"));   // le lancement du navigateur
      expect(t.split("gardeP015();").length - 1).toBe(1);
    });
  }
});

describe("garde p015 · TRAIN 36 : le build des deux bancs, sans npx", () => {
  it("viteBin : ./node_modules/.bin/vite exécutable est rendu ; absent → REFUS (jamais npx)", () => {
    expect(viteBin(process.cwd())).toBe(path.join(process.cwd(), "node_modules", ".bin", "vite"));
    const leer = fs.mkdtempSync(path.join(os.tmpdir(), "garde-p015-"));
    try { expect(() => viteBin(leer)).toThrow(/\[garde p015\] REFUS/); } finally { fs.rmSync(leer, { recursive: true, force: true }); }
  });
  it("bauUmgebung : les 11 proxys d'outils retirés, les proxys du piège gardés, NODE_USE_ENV_PROXY=1", () => {
    const ein = { ...Object.fromEntries(NETZ.map((k) => [k, "http://127.0.0.1:18999"])), NO_PROXY: "127.0.0.1",
      ...Object.fromEntries(WERKZEUG_ALLE.map((k) => [k, "http://21.0.0.9:15004"])), VITE_SUPABASE_URL_STAGING: "https://bank.supabase.co", NODE_USE_ENV_PROXY: "0" };
    const aus = bauUmgebung(ein);
    expect(WERKZEUG_ALLE.length).toBe(11);
    for (const k of WERKZEUG_ALLE) expect(aus[k], k).toBeUndefined();
    for (const k of [...NETZ, "NO_PROXY"]) expect(aus[k], k).toBe(ein[k]);
    expect(aus.NODE_USE_ENV_PROXY).toBe("1");
    expect(aus.VITE_SUPABASE_URL_STAGING).toBe("https://bank.supabase.co");
  });
  for (const f of ["tl-abwesenheiten-schirm", "tl-antraege-schirm"]) {
    it(`${f} : plus aucun npx ; le build passe par viteBin(ROOT) et bauUmgebung(…)`, () => {
      const t = fs.readFileSync(path.join(process.cwd(), "src/__tests__/parcours-015-1111", f + ".test.js"), "utf8");
      expect(t).not.toMatch(/\bnpx\b/);
      expect(t).toContain("execSync(`${JSON.stringify(viteBin(ROOT))} build ");
      expect(t).toContain("env: bauUmgebung({");
    });
  }
});
