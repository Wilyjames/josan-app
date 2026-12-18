// PLANSPIEL-3 · 18.12.2026 — banc de la correspondance élément → intérieur (LOT 9, zuordnungP3.gen.json, généré).
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import Z from "../zuordnungP3.gen.json";
import FICHE from "../../fiche.gen.json";

const INNEN = path.resolve(__dirname, "..");
const E = Z.elemente;

describe("zuordnungP3.gen.json", () => {
  it("chaque élément existe dans la fiche ; chaque intérieur nommé existe et exporte son lecteur", () => {
    expect(Z.anzahl).toBe(Object.keys(E).length);
    expect(Z.anzahl).toBeGreaterThan(500);
    for (const [k, z] of Object.entries(E)) {
      expect(FICHE.elemente[k], k).toBeTruthy();
      if (z.keinInneres) { expect(z.keinInneres, k).toMatch(/^kein Inneres \(.+\)$/); continue; }
      const datei = path.resolve(INNEN, "..", "..", z.datei.replace(/^lesen\//, "lesen/"));
      const src = fs.readFileSync(path.resolve(INNEN, z.datei.replace(/^lesen\/innen\//, "")), "utf8");
      expect(src, `${k} → ${z.datei}`).toMatch(new RegExp(`export (const|function) ${z.leser}\\b`));
      expect(["objekte", "ablaeufe", "signale", "gesten", "stand"], k).toContain(z.anker);
      void datei;
    }
  });
  it("paie : kein Inneres (Lohn) ; santé et notation : kein Inneres", () => {
    for (const [k, z] of Object.entries(E)) if (/lohn|vorschuss|gehalt/i.test(k)) expect(z.keinInneres, k).toBe("kein Inneres (Lohn)");
    expect(E["mod.medizinisch"].keinInneres).toMatch(/Gesundheit/);
    expect(E["mod.notation"].keinInneres).toMatch(/Bewertung/);
  });
  it("absences : l'état seulement (« abwesend »)", () => {
    const abw = Object.entries(E).filter(([k]) => /abwesen|urlaub/.test(k));
    expect(abw.length).toBeGreaterThan(5);
    for (const [k, z] of abw) if (!z.keinInneres) expect(z.hinweis, k).toMatch(/« abwesend », nie der Grund/);
  });
  it("un élément par signal pointe sur l'ancre signale avec son code", () => {
    for (const [k, z] of Object.entries(E)) if (k.startsWith("sig.") && !z.keinInneres && !z.hinweis) expect(z, k).toMatchObject({ anker: "signale", filter: { code: k.slice(4) } });
  });
});
