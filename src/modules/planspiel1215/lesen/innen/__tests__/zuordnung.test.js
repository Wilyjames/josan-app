// PLANSPIEL-3 · 18.12.2026 — banc de LA table élément → intérieur (LOT 10, zuordnung.gen.json, généré par
// scripts/planspiel-1218/zuordnung.py). C'est la table que l'hôte branche : 1 412 éléments, aucun doublon.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import Z from "../zuordnung.gen.json";
import FICHE from "../../fiche.gen.json";

const INNEN = path.resolve(__dirname, "..");
const E = Z.elemente;
const ANKER = ["objekte", "ablaeufe", "signale", "gesten", "stand"];

describe("zuordnung.gen.json — la table unique", () => {
  it("1 412 éléments, exactement ceux de la fiche, aucun doublon", () => {
    const ids = Object.keys(E);
    const fiche = Object.keys(FICHE.elemente);
    expect(Z.anzahl).toBe(1412);
    expect(ids.length).toBe(1412);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual([...fiche].sort());
    const roh = fs.readFileSync(path.resolve(INNEN, "zuordnung.gen.json"), "utf8");
    expect((roh.match(/^  "[^"]+": \{/gm) || []).length).toBe(1412);
  });
  it("chaque lecteur nommé existe et est exporté par son fichier ; ancre connue", () => {
    const cache = {};
    for (const [k, z] of Object.entries(E)) {
      if (z.keinInneres) { expect(z.keinInneres, k).toMatch(/^kein Inneres \(.+\)$/); continue; }
      expect(z.datei, k).toMatch(/^lesen\/innen\/(profil\/)?[a-z]+\.js$/);
      const datei = path.resolve(INNEN, z.datei.replace(/^lesen\/innen\//, ""));
      cache[datei] ??= fs.readFileSync(datei, "utf8");
      expect(cache[datei], `${k} → ${z.datei}`).toMatch(new RegExp(`export (const|function|async function) ${z.leser}\\b`));
      expect(ANKER, k).toContain(z.anker);
      if (z.domaene === "zwilling") expect(typeof z.ziel, k).toBe("string");
    }
  });
  it("paie : kein Inneres (Lohn) ; santé et notation : kein Inneres", () => {
    for (const [k, z] of Object.entries(E)) if (/lohn|vorschuss|gehalt/i.test(k)) expect(z.keinInneres, k).toBe("kein Inneres (Lohn)");
    expect(E["abl.vorschuss"].keinInneres).toBe("kein Inneres (Lohn)");
    expect(E["mod.medizinisch"].keinInneres).toMatch(/Gesundheit/);
    expect(E["mod.notation"].keinInneres).toMatch(/Bewertung/);
    expect(JSON.stringify(E)).not.toMatch(/€|brutto|netto|Stundenlohn/i);
  });
  it("absences : l'état seulement (« abwesend »), jamais le motif", () => {
    const abw = Object.entries(E).filter(([k]) => /abwesen|urlaub|krank/i.test(k));
    expect(abw.length).toBeGreaterThan(5);
    for (const [k, z] of abw) if (!z.keinInneres) expect(z.hinweis, k).toBe("nur der Zustand « abwesend », nie der Grund");
  });
  it("chaque intérieur de PLANSPIEL-2 et de PLANSPIEL-3 est servi", () => {
    const dom = new Set(Object.values(E).map((z) => z.domaene).filter(Boolean));
    for (const d of ["profil", "mitarbeiter", "baustelle", "unterkunft", "fahrgemeinschaft", "antraege", "wochenplan", "berichte",
      "projekte", "qm", "verwaltung", "kommunikation", "signale", "finanzen", "zwilling", "kraftstoff", "fuhrpark", "material"])
      expect(dom.has(d), d).toBe(true);
  });
  it("remarques en allemand (aucun « non lu », « seulement », « partiel »)", () => {
    for (const [k, z] of Object.entries(E)) if (z.hinweis) expect(z.hinweis, k).not.toMatch(/non lu|seulement|partiel|fiche seule/);
  });
});
