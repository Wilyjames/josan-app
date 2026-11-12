// M1.ba-14 · 12.11.2026 — GARDE DES AIDES NAVIGATEUR (banc statique, sans navigateur).
// Ligne de M1 (09:36Z) : la source du Chrome complet était dans des AIDES de la prod (harnisch, tank-buehne,
// _buehne, _browser, _chromium, _feuille, sonde) et dans scripts/v10/gemeinsam.mjs. Ce banc lit leur TEXTE
// (il ne les importe pas) et éprouve la garde commune src/__tests__/_garde-aide-navigateur.mjs.
// (Il cite les mots qu'il cherche : le filtre transitif de ba-02 le compte donc « navigateur » — faux positif,
// il ne lance rien.)
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { FAUX_URL, FAUX_KEY } from "../../../scripts/lib/banc-ohne-prod.mjs";
import { containerWerte, supaLeer, envOhneSupa, textPruefen, paketPruefen, devEnvPruefen, startOptionen, markeDa, markeSetzen } from "../_garde-aide-navigateur.mjs";

const AIDES = [
  "src/__tests__/corr-g3-divers-1111/harnisch.mjs", "src/__tests__/parcours-094-1111/harnisch.mjs", "src/__tests__/parcours-084-1111/harnisch.mjs",
  "src/__tests__/mod-mab3-1111/harnisch.mjs", "src/__tests__/rev-components-1111/harnisch-084.mjs",
  "src/__tests__/mod-mab3-1111/tank-buehne.mjs", "src/__tests__/corr-g3-divers-1111/tank-buehne.mjs", "src/__tests__/preuves-1111/tank-buehne.mjs",
  "src/__tests__/parcours-093-1111/_buehne.js", "src/__tests__/rev-components-1111/_buehne.js", "src/__tests__/corr-g3-divers-1111/_buehne.js",
  "src/__tests__/mod-rev-ma-design-1111/_browser.js", "src/__tests__/mod-gemeinsam-1111/_chromium.js", "src/__tests__/u-styles-hotfix-1111/_feuille.js",
  "src/__tests__/parcours-068-1111/sonde.mjs", "src/__tests__/preuves-1111/p068-sonde.mjs",
];
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const CHEMIN = new RegExp(["execut" + "ablePath", "CHROME" + "_PATH", "/opt/pw-" + "browsers"].join("|"));

describe("aides navigateur : jamais le Chrome complet", () => {
  it.each(AIDES)("%s : aucun chemin d'exécutable, la garde commune est importée", (p) => {
    const s = lies(p);
    expect(CHEMIN.test(s), "chemin vers le Chrome complet").toBe(false);
    expect(s).toContain("_garde-aide-navigateur.mjs");
    expect(s).toMatch(/startOptionen\(/);
  });
  it("aucune AUTRE aide de src/__tests__ (hors *.test.*, hors fautes/ et outils/ déclarés) ne lance un chemin d'exécutable", () => {
    const treffer = [];
    const lauf = (d) => { for (const n of fs.readdirSync(d)) { const f = path.join(d, n); const st = fs.statSync(f);
      if (st.isDirectory()) { if (n !== "node_modules") lauf(f); continue; }
      if (!/\.(m?js|jsx|cjs)$/.test(n) || /\.test\./.test(n) || /\.rouge\.js$/.test(n)) continue;
      const s = fs.readFileSync(f, "utf8"); if (/\.launch\(/.test(s) && CHEMIN.test(s)) treffer.push(path.relative(process.cwd(), f)); } };
    lauf(path.join(process.cwd(), "src"));
    // Déclarés au RAPPORT, non lancés par vitest : un outil de captures (node, hors banc).
    expect(treffer.filter((f) => f !== "src/modules/dispoteam/__tests__/outils/team-captures.mjs")).toEqual([]);
  });
  it("les aides qui servent un VRAI build filtrent l'env (envOhneSupa), posent la marque et vérifient le paquet", () => {
    for (const p of AIDES.filter((x) => /harnisch/.test(x))) { const s = lies(p);
      expect(s, p).toContain("...envOhneSupa(), ...envTot(),"); expect(s, p).toContain("paketPruefen(DIST); markeSetzen(DIST);"); expect(s, p).toMatch(/&& markeDa\(DIST\)\) return;/);
      expect(s, p).toContain('export const CHROME = kopflosDa() ? "headless-shell" : null;'); }
    for (const p of AIDES.filter((x) => /sonde/.test(x))) { const s = lies(p);
      expect(s, p).toMatch(/delete process\.env\[k\]/); expect(s, p).toContain("...envTot(), VITE_SUPABASE_URL_STAGING: FAKE"); expect(s, p).toContain("paketPruefen(DIST, ENV_VORHER);"); }
  });
  it("les aides qui assemblent une scène portent supaLeer() et coupent les WebSocket", () => {
    for (const p of AIDES.filter((x) => /tank-buehne|_buehne|_browser|_chromium/.test(x))) { const s = lies(p);
      expect(s, p).toContain("supaLeer()"); expect(s, p).toMatch(/await wsZu\(ctx\)/); }
    expect(lies("src/__tests__/u-styles-hotfix-1111/_feuille.js")).toMatch(/await wsZu\(ctx\)/);
  });
  it("scripts/v10/gemeinsam.mjs : chromePfad refuse sous vitest (les outils de campagne, hors banc, restent tels quels)", async () => {
    const { chromePfad } = await import("../../../scripts/v10/gemeinsam.mjs");
    expect(() => chromePfad()).toThrow(/refusé sous vitest/);
  });
});

describe("la garde commune", () => {
  const ENV = { VITE_SUPABASE_URL: "https://wirklich-geheim.example", VITE_SUPABASE_KEY_STAGING: "sb_publishable_xyz", ANDERS: "1", VITEST: "true", NODE_ENV: "test" };
  it("startOptionen n'a jamais de chemin d'exécutable", () => {
    expect(Object.keys(startOptionen(["--x"]))).toEqual(["args"]);
    expect(startOptionen(["--x"]).args).toEqual(["--no-sandbox", "--x"]);
  });
  it("supaLeer pose les adresses MORTES de banc-ohne-prod (jamais undefined : supabase.js retomberait sur la prod en dur)", () => {
    const d = supaLeer({ VITE_SUPABASE_URL_NEU: "x", VITE_SUPABASE_KEY_NEU: "y" });
    expect(d["import.meta.env.VITE_SUPABASE_URL_NEU"]).toBe(JSON.stringify(FAUX_URL));
    expect(d["import.meta.env.VITE_SUPABASE_KEY_NEU"]).toBe(JSON.stringify(FAUX_KEY));
    expect(d["import.meta.env.VITE_SUPABASE_URL_PRODUKTION"]).toBe(JSON.stringify(FAUX_URL));
    expect(Object.values(d).includes("undefined")).toBe(false);
  });
  it("envOhneSupa retire VITE_SUPABASE_*, VITEST et NODE_ENV, garde le reste", () => {
    expect(envOhneSupa(ENV)).toEqual({ ANDERS: "1" });
  });
  it("textPruefen et paketPruefen lèvent sur une valeur du conteneur, passent sinon", () => {
    expect(() => textPruefen("var u='https://wirklich-geheim.example'", "x", ENV)).toThrow(/garde navigateur/);
    expect(textPruefen("var u=undefined", "x", ENV)).toBe(true);
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "garde-aide-"));
    try {
      expect(() => paketPruefen(d, ENV)).toThrow(/paquet vide/);
      fs.writeFileSync(path.join(d, "a.js"), "ok"); expect(paketPruefen(d, ENV)).toBe(1);
      fs.mkdirSync(path.join(d, "assets")); fs.writeFileSync(path.join(d, "assets", "b.js"), "k='sb_publishable_xyz'");
      expect(() => paketPruefen(d, ENV)).toThrow(/assets\/b\.js/);
      expect(markeDa(d)).toBe(false); markeSetzen(d); expect(markeDa(d)).toBe(true);
    } finally { fs.rmSync(d, { recursive: true, force: true }); }
  });
  it("containerWerte ignore les valeurs mortes que banc-ohne-prod pose sous vitest", () => {
    expect(containerWerte({ VITE_SUPABASE_URL_PRODUKTION: FAUX_URL, VITE_SUPABASE_KEY_PRODUKTION: FAUX_KEY, VITE_SUPABASE_URL: "https://echt.example" })).toEqual(["https://echt.example"]);
  });
  it("devEnvPruefen lève sur une adresse vivante ou une valeur du conteneur, passe sur les adresses mortes", () => {
    expect(() => devEnvPruefen({ config: { env: { VITE_SUPABASE_URL: "https://x.supabase.co" } } }, {})).toThrow(/serveur vite/);
    expect(() => devEnvPruefen({ config: { env: { VITE_SUPABASE_KEY: "sb_publishable_xyz" } } }, ENV)).toThrow(/VITE_SUPABASE_KEY/);
    expect(devEnvPruefen({ config: { env: { VITE_SUPABASE_URL_PRODUKTION: FAUX_URL, VITE_SUPABASE_KEY_PRODUKTION: FAUX_KEY, MODE: "x" } } }, ENV)).toBe(true);
  });
});
