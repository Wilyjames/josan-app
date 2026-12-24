// Ordre du Chef (24.12.2026) : « tu me les remets dans tous les modules ». La Lage garde son haut (19:40) ; tout le reste est de nouveau visible dessous, sans clic.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const lies = (p) => readFileSync(p, "utf8");
describe("rien de replié dans la Lage", () => {
  it("toutes les vues de la Lage se posent seules, juste sous le haut ; le neuf (« Mehr zur Lage »), qui n'est qu'information, est tout en bas et fermé", () => {
    const s = lies("src/modules/smart/components/LageNeu.jsx");
    expect(s).toMatch(/setTimeout\(\(\) => setZahlen\(true\), ALLES_MS\)/); expect(s).toContain("return () => clearTimeout(t); }, []);");
    const ort = ['alt("oben")', 'anker="lage.liegt"', 'alt("rest")', 'anker="lage.mehr"'].map((x) => s.indexOf(x));
    expect(ort.every((x) => x > 0)).toBe(true); expect([...ort].sort((x, y) => x - y)).toEqual(ort);
    expect(s).not.toContain("Alle Zahlen und Ansichten");   // plus de clic en trop
  });
  it("une Frist montre ses Ketten sans clic ; plusieurs réunies tiennent sur une ligne", () => { expect(lies("src/modules/ketten/components/ErneuerungVorschlaege.jsx")).toContain("<details open={g.fristen.length === 1}>"); });
});
