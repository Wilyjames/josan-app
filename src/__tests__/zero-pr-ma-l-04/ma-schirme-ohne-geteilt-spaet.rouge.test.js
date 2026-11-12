// ============================================================
//  PR-ma-l-04 · BANC ROUGE VOULU (M2.t-urgent, 12.11.2026) — mesure seulement.
//  Les écrans du Mitarbeiter (Heute, Team, Tank, Material, Profil, Dokument) tirent
//  `geteilt-spaet` EN ENTIER (≈ 378 Ko gz sur le build du 34) à leur 1re ouverture.
//  Jugé sur des NOMS de fichiers : manifeste d'un vrai `vite build` (build de BANC :
//  staging fausse, production posée morte par banc-ohne-prod), fermeture des imports
//  STATIQUES de chaque écran, moins ce que le démarrage a déjà tiré. Aucune borne de temps,
//  aucun navigateur, aucun réseau. Compteur : scripts/zero-pr-1111/pr-ma-l-04-zaehler.mjs.
//  Rouge aujourd'hui ; vert quand scripts/lib/chunk-plan.mjs ne colle plus geteilt-spaet
//  derrière les écrans MA (après la fonte de off-l-04 au 35, ordre M2 15:00Z) → renommer sans .rouge.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { MA_SCHIRME, zaehlen, fermeture, istSpaet } from "../../../scripts/zero-pr-1111/pr-ma-l-04-zaehler.mjs";

const RACINE = path.resolve(import.meta.dirname, "../../..");
let dist, eigen, manifest, zeilen;

beforeAll(async () => {
  if (process.env.BANC_DIST) dist = process.env.BANC_DIST;
  else {
    eigen = fs.mkdtempSync(path.join(process.env.BANK_TMP || os.tmpdir(), "pr-ma-l-04-"));
    dist = path.join(eigen, "dist");
    process.env.VITE_SUPABASE_URL_STAGING = "http://127.0.0.1:9";
    process.env.VITE_SUPABASE_KEY_STAGING = "sb_publishable_banc_ohne_prod";
    const { build } = await import("vite");
    // vitest pose NODE_ENV=test (React de développement, 2× plus de fichiers) : le build de banc est celui de la prod.
    const avant = process.env.NODE_ENV; process.env.NODE_ENV = "production";
    try { await build({ root: RACINE, configFile: path.join(RACINE, "vite.config.js"), mode: "production", logLevel: "silent", build: { outDir: dist, emptyOutDir: true, manifest: true } }); }
    finally { process.env.NODE_ENV = avant; }
  }
  manifest = JSON.parse(fs.readFileSync(path.join(dist, ".vite", "manifest.json"), "utf8"));
  zeilen = zaehlen(manifest);
}, 300000);
afterAll(() => { if (eigen) fs.rmSync(eigen, { recursive: true, force: true }); });

describe("PR-ma-l-04 · un écran du Mitarbeiter ne tire pas geteilt-spaet", () => {
  it("⓪ témoin : le manifeste porte le démarrage, geteilt-spaet et un chunk pour chaque écran MA", () => {
    expect(fermeture(manifest, "index.html").size).toBeGreaterThan(0);
    expect(Object.values(manifest).some((e) => istSpaet(e.file))).toBe(true);
    expect(zeilen.filter((z) => z.fehlt).map((z) => z.quelle)).toEqual([]);
    expect(new Set(MA_SCHIRME.map(([r]) => r))).toEqual(new Set(["heute", "team", "tank", "material", "profil", "dokument"]));
  });
  it("① ROUGE VOULU : aucun écran MA ne tire geteilt-spaet par ses imports statiques", () => {
    const fautes = zeilen.filter((z) => z.spaet.length).map((z) => `${z.reiter} ${path.basename(z.quelle)} → ${z.spaet.join(", ")}`);
    expect(fautes, "écrans MA qui tirent geteilt-spaet").toEqual([]);
  });
});
