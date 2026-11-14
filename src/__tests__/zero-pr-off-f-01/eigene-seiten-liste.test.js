// ZERO PR-off-f-01 (M2.fix-profils-off-ma, 11.11.2026) — la liste EIGENE_SEITEN de public/sw.js suit le dossier public/.
// Une page HTML ajoutée à public/ sans entrer dans la liste redeviendrait « la coquille » hors ligne (PR-off-f-01).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const RACINE = path.resolve(import.meta.dirname, "../../..");
const sw = fs.readFileSync(path.join(RACINE, "public/sw.js"), "utf8");
const liste = JSON.parse((/const EIGENE_SEITEN = new Set\((\[[^\]]*\])\);/.exec(sw) || [])[1] || "null");

function htmlDateien(dir, pre = "") {
  const aus = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) aus.push(...htmlDateien(path.join(dir, e.name), pre + "/" + e.name));
    else if (/\.html?$/i.test(e.name)) aus.push(pre + "/" + e.name);
  }
  return aus;
}

describe("PR-off-f-01 · EIGENE_SEITEN = les pages HTML de public/", () => {
  it("la liste se lit dans public/sw.js", () => {
    expect(Array.isArray(liste)).toBe(true);
  });
  it("chaque .html de public/ y est, sous son nom et sous l'adresse que Cloudflare sert", () => {
    const fehlt = [];
    for (const f of htmlDateien(path.join(RACINE, "public"))) {
      const ohne = f.replace(/\/index\.html?$/i, "/").replace(/\.html?$/i, "");
      for (const u of [f, ohne]) if (!liste.includes(u)) fehlt.push(u);
    }
    expect(fehlt).toEqual([]);
  });
  it("la coquille n'y est jamais", () => {
    for (const u of ["/", "/index.html"]) expect(liste).not.toContain(u);
  });
});
