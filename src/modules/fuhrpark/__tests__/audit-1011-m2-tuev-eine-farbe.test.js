// Audit métier 10.11.2026 · tank-fuhrpark m2 — un véhicule à 21 jours du TÜV était « rouge » dans « TÜV & Wartung »
// (≤ 30) et « orange » dans la Fahrzeugliste (≤ 30 / ≤ 7). Une seule échelle de couleur : la TÜV-Ampel.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path"; import { fileURLToPath } from "node:url";
import * as logic from "../logic.js";

const quelle = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "../components/FuhrparkBereich.jsx"), "utf8");
const now = new Date("2026-11-10T10:00:00Z");
const inTagen = (n) => { const d = new Date(now); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

describe("audit 10.11 tank m2 — TÜV : une seule couleur", () => {
  it("tuevAmpelFarbe = la couleur de la Fahrzeugliste (gris quand ce n'est qu'un rappel)", () => {
    expect(typeof logic.tuevAmpelFarbe).toBe("function");
    for (const n of [-3, 0, 5, 7, 8, 21, 30, 31, 45, 60]) {
      const ampel = logic.tuevInfo(inTagen(n), now).farbe;
      expect(logic.tuevAmpelFarbe(inTagen(n), now)).toBe(ampel === "gruen" ? "grau" : ampel);
    }
    expect(logic.tuevAmpelFarbe(inTagen(21), now)).toBe("orange");
    expect(logic.tuevAmpelFarbe(inTagen(45), now)).toBe("grau");
    expect(logic.tuevAmpelFarbe(null, now)).toBe("grau");
  });

  it("le radar « TÜV & Wartung » garde sa fenêtre J-60 mais prend la couleur de l'Ampel", () => {
    const f = { id: "f1", kennzeichen: "GG-JS 305", tuevBis: inTagen(21), status: "aktiv" };
    expect(logic.wartungFaellig([f], now)).toHaveLength(1);
    expect(quelle).toMatch(/wartungFaellig\(fp\.fahrzeuge, now\)[^\n]*x\.tuev = \{ \.\.\.x\.tuev, farbe: tuevAmpelFarbe\(x\.fahrzeug\.tuevBis, now\)/);
    expect(quelle).not.toMatch(/orange ≤ 60 Tage · rot ≤ 30 Tage/);
  });
});
