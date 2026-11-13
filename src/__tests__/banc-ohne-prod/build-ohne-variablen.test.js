// ============================================================
//  12.11.2026 · TRAIN 34 — PLUS DE REPLI CODÉ EN DUR (A.chef-lib, ordre A 06:45Z).
//  src/supabase.js retombait EN DUR sur l'adresse et la clé de la production
//  quand le build n'avait pas ses variables. Ce banc prouve :
//   ① le texte de src/supabase.js ne porte plus AUCUNE adresse *.supabase.co
//      ni clé publiable, et refuse de démarrer sans adresse, quel que soit le monde ;
//   ② `buildPruefen` (scripts/lib/banc-ohne-prod.mjs) : un build de déploiement
//      sans l'une des quatre variables VITE_SUPABASE_{URL,KEY}_{PRODUKTION,STAGING}
//      échoue en la nommant ; un build de banc (staging FAUSSE) a sa production morte ;
//   ③ un VRAI `vite build` lancé sans aucune VITE_SUPABASE_* échoue fort, avant
//      d'écrire quoi que ce soit ;
//   ④ le client de l'app, importé sans adresse de production, lève une erreur.
//  Les hôtes « réels » sont INVENTÉS (zzzz…supabase.co) : jamais ceux de la prod.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { FAUX_URL, FAUX_KEY, buildPruefen } from "../../../scripts/lib/banc-ohne-prod.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const P_URL = "https://zzzzprodbancinvente.supabase.co", S_URL = "https://zzzzstagbancinvente.supabase.co";
const VOLL = { VITE_SUPABASE_URL_PRODUKTION: P_URL, VITE_SUPABASE_KEY_PRODUKTION: "sb_publishable_invente_p",
  VITE_SUPABASE_URL_STAGING: S_URL, VITE_SUPABASE_KEY_STAGING: "sb_publishable_invente_s" };

describe("① src/supabase.js : aucun repli codé en dur", () => {
  const quelle = fs.readFileSync(path.join(WURZEL, "src/supabase.js"), "utf8");
  it("aucune adresse *.supabase.co ni clé publiable dans le texte du module", () => {
    expect(quelle).not.toMatch(/https?:\/\/[a-z0-9-]+\.supabase\.co/i);
    expect(quelle).not.toMatch(/sb_publishable_[A-Za-z0-9_]{8,}/);
  });
  it("le refus de démarrer sans adresse vaut pour TOUS les mondes (plus seulement staging)", () => {
    expect(quelle).toMatch(/^if \(IST_STAGING && \(!welt\.url \|\| !welt\.key\)\)$/m);   // staging, comme avant
    expect(quelle).toMatch(/if \(!IST_STAGING && \(!welt\.url \|\| !welt\.key\)\) throw new Error\(/);   // production : neuf (train 34)
  });
});

describe("② buildPruefen : le build de déploiement exige ses quatre variables", () => {
  it("aucune variable : REFUSÉ, les quatre nommées", () => {
    let fehler = null;
    try { buildPruefen({}, {}); } catch (e) { fehler = e; }
    expect(fehler).toBeTruthy();
    for (const n of Object.keys(VOLL)) expect(fehler.message).toContain(n);
  });
  for (const fehlt of Object.keys(VOLL)) {
    it(`sans ${fehlt} : REFUSÉ`, () => {
      const env = { ...VOLL }; delete env[fehlt];
      expect(() => buildPruefen(env, {})).toThrow(fehlt);
    });
    it(`${fehlt} vide (« » ou espaces) : REFUSÉ`, () => {
      expect(() => buildPruefen({ ...VOLL, [fehlt]: "  " }, {})).toThrow(fehlt);
    });
  }
  it("les quatre posées : déploiement, rien n'est écrit", () => {
    const schreiben = {};
    expect(buildPruefen({ ...VOLL }, schreiben)).toEqual({ art: "deploiement" });
    expect(schreiben).toEqual({});
  });
  it("production par les anciennes VITE_SUPABASE_URL / _KEY : accepté (repli par variable, pas par texte)", () => {
    const env = { VITE_SUPABASE_URL: P_URL, VITE_SUPABASE_KEY: "sb_publishable_invente_p",
      VITE_SUPABASE_URL_STAGING: S_URL, VITE_SUPABASE_KEY_STAGING: "sb_publishable_invente_s" };
    expect(buildPruefen(env, {})).toEqual({ art: "deploiement" });
  });
  it("build de banc (staging https://bank.supabase.co) avec la VRAIE production au conteneur : production posée MORTE", () => {
    const schreiben = {};
    expect(buildPruefen({ ...VOLL, VITE_SUPABASE_URL_STAGING: "https://bank.supabase.co", VITE_SUPABASE_URL: P_URL }, schreiben)).toEqual({ art: "banc" });
    expect(schreiben).toEqual({ VITE_SUPABASE_URL_PRODUKTION: FAUX_URL, VITE_SUPABASE_KEY_PRODUKTION: FAUX_KEY,
      VITE_SUPABASE_URL: FAUX_URL, VITE_SUPABASE_KEY: FAUX_KEY });
  });
  it("build de banc sans production : production posée morte, pas d'erreur", () => {
    const schreiben = {};
    expect(buildPruefen({ VITE_SUPABASE_URL_STAGING: "https://bank.supabase.co" }, schreiben)).toEqual({ art: "banc" });
    expect(schreiben.VITE_SUPABASE_URL_PRODUKTION).toBe(FAUX_URL);
  });
});

describe("③ un VRAI vite build sans VITE_SUPABASE_* échoue fort", () => {
  it("code de sortie ≠ 0, message « vite build REFUSÉ », dossier de sortie jamais écrit", () => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), "build-ohne-variablen-"));
    const ziel = path.join(out, "dist");
    const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITE_SUPABASE_|^VITEST|^TEST$|^NODE_ENV$/.test(k)));
    const r = spawnSync(process.execPath, ["node_modules/vite/bin/vite.js", "build", "--outDir", ziel, "--emptyOutDir", "--logLevel", "error"],
      { cwd: WURZEL, env: { ...env, NODE_ENV: "production" }, encoding: "utf8", timeout: 120_000 });
    expect(r.status, r.stdout + r.stderr).not.toBe(0);
    expect(r.stderr + r.stdout).toContain("vite build REFUSÉ");
    expect(r.stderr + r.stdout).toContain("VITE_SUPABASE_URL_PRODUKTION");
    expect(fs.existsSync(path.join(ziel, "index.html"))).toBe(false);
  }, 130_000);
});

describe("④ le client de l'app sans adresse de production refuse de démarrer", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); vi.resetModules(); });
  it("monde produktion, VITE_SUPABASE_URL_PRODUKTION et VITE_SUPABASE_URL vides : erreur qui les nomme", async () => {
    vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {}, key: () => null, length: 0 });
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("aucun réseau au banc")));
    for (const n of ["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_URL", "VITE_SUPABASE_KEY_PRODUKTION", "VITE_SUPABASE_KEY"]) vi.stubEnv(n, "");
    vi.stubEnv("VITE_UMGEBUNG", "test");
    for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
    vi.resetModules();
    await expect(import("../../supabase.js")).rejects.toThrow(/\[produktion\].*VITE_SUPABASE_URL_PRODUKTION/s);
  }, 60_000);
});
