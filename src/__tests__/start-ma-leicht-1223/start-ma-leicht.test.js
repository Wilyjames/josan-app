// Z4 · 23.12.2026 — ce que le téléphone d'un Mitarbeiter télécharge : ni le Planspiel ni la Statistik du bureau.
// Mesuré avant : une petite lecture du démarrage (App.jsx : Lohn-Einstellungen) vivait dans geteilt-spaet et faisait descendre
// geteilt-spaet et geteilt-mz, 1,96 Mo gz sur 6,7, avant « Heute » ; l'onglet Team, les Anträge et la réserve hors ligne aussi.
// Jugé sur un vrai build, par les noms de fichiers : ni navigateur, ni réseau, ni borne de temps.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { MA_FAUL } from "../../../scripts/lib/ma-vorrat.mjs";

const RACINE = path.resolve(import.meta.dirname, "../../.."), BUERO = /\/geteilt-(spaet|mz)-/;
let dist, eigen, M;
beforeAll(async () => {
  if (process.env.BANC_DIST) dist = process.env.BANC_DIST;
  else {
    eigen = fs.mkdtempSync(path.join(process.env.BANK_TMP || os.tmpdir(), "start-ma-leicht-")); dist = path.join(eigen, "dist");
    process.env.VITE_SUPABASE_URL_STAGING = "http://127.0.0.1:9"; process.env.VITE_SUPABASE_KEY_STAGING = "sb_publishable_banc_ohne_prod";
    const { build } = await import("vite"); const env = process.env.NODE_ENV; process.env.NODE_ENV = "production";
    try { await build({ root: RACINE, configFile: path.join(RACINE, "vite.config.js"), mode: "production", logLevel: "silent", build: { outDir: dist, emptyOutDir: true, manifest: true } }); } finally { process.env.NODE_ENV = env; }
  }
  M = JSON.parse(fs.readFileSync(path.join(dist, ".vite", "manifest.json"), "utf8"));
}, 300000);
afterAll(() => { if (eigen) fs.rmSync(eigen, { recursive: true, force: true }); });

const huelle = (k, s = new Set()) => { if (!M[k] || s.has(k)) return s; s.add(k); for (const i of M[k].imports || []) huelle(i, s); return s; };
const dateien = (k) => [...huelle(k)].map((x) => "/" + M[x].file);
/** Les morceaux où vit un module : le sien, ou celui qui l'a pris (le manifeste ne nomme que les entrées et les morceaux). */
const quelltexte = () => fs.readdirSync(path.join(dist, "assets")).filter((f) => /^geteilt-(spaet|mz)-.*\.js$/.test(f)).map((f) => fs.readFileSync(path.join(dist, "assets", f), "utf8")).join("\n");

describe("le démarrage du Mitarbeiter ne tire pas le bureau", () => {
  it("témoin : le build a bien les deux paquets du bureau, et l'app", () => {
    const alle = Object.values(M).map((e) => "/" + e.file); expect(alle.some((f) => /\/geteilt-spaet-/.test(f))).toBe(true); expect(huelle("index.html").size).toBeGreaterThan(1); expect(M["src/legacy/App.jsx"]).toBeTruthy();
  });
  it("l'app et la page : aucun import statique vers le bureau ; la lecture des Lohn-Einstellungen n'y vit plus", () => {
    expect([...dateien("index.html"), ...dateien("src/legacy/App.jsx")].filter((f) => BUERO.test(f))).toEqual([]);
    expect(fs.readFileSync(path.join(RACINE, "src/legacy/App.jsx"), "utf8")).toContain('import("../modules/lohn/einstellungen/repository.js")');
    const satz = "Lohn-Einstellungen sind noch nicht freigeschaltet"; expect(fs.readFileSync(path.join(RACINE, "src/modules/lohn/einstellungen/repository.js"), "utf8")).toContain(satz);
    expect(quelltexte()).not.toContain(satz);
  });
  it("chaque écran du Mitarbeiter, à sa première ouverture : sans le bureau", () => {
    expect(MA_FAUL.filter((q) => M[q]).flatMap((q) => dateien(q).filter((f) => BUERO.test(f)).map((f) => `${q} → ${f}`))).toEqual([]);
  });
  it("les petits morceaux réunis (faul-klein) : le téléphone en ouvre plusieurs (signature du client, appel d'urgence, retrait d'une confirmation), aucun ne tire le bureau", () => {
    const k = Object.keys(M).find((x) => /\/faul-klein-[^/]+\.js$/.test("/" + M[x].file)); expect(k).toBeTruthy(); expect(dateien(k).filter((f) => BUERO.test(f))).toEqual([]);
  });
  it("la réserve hors ligne du Service Worker : sans le bureau, et elle attend que la page soit ouverte", () => {
    const sw = fs.readFileSync(path.join(dist, "sw.js"), "utf8"), liste = JSON.parse(sw.match(/MA_VORRAT ?= ?(\[[^;]*?\])/)[1]);
    expect(liste.length).toBeGreaterThan(10); expect(liste.filter((f) => /\/geteilt-(app-spaet|beginn)-|\/faul-ville-/.test(f) || BUERO.test(f))).toEqual([]); expect(Number(sw.match(/VORRAT_VERZUG_MS ?= ?(\d+)/)[1])).toBeGreaterThanOrEqual(8000);
  });
});
