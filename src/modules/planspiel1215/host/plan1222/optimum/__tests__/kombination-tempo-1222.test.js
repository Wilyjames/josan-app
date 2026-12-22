// OPTIMUM P1 — LA VITESSE : une grande entreprise inventée, 420 Schichten, 160 personnes, 6 malades toute la semaine, 2 pannes.
import { describe, it, expect } from "vitest";
import { besteKombination } from "../kombination.js";
import { grosseWoche } from "./_grosseWoche.js";

describe("grande semaine", () => {
  it("420 Schichten : une réponse en moins de 5 secondes, avec des heures sauvées", () => {
    const { w, wege } = grosseWoche();
    besteKombination(w, { ohnePersonen: ["p000"] }, { wege });                 // à chaud
    const t = performance.now();
    const r = besteKombination(w, { ohnePersonen: ["p000", "p001", "p002", "p003", "p005", "p008"], ohneFahrzeuge: ["F0", "F9"] }, { wege });
    const ms = performance.now() - t;
    expect(w.engagements).toHaveLength(420);
    expect(r.betroffen.length).toBeGreaterThan(15);
    expect(r.optionen).toHaveLength(3);
    expect(r.optionen[0].minuten.entsperrt).toBeGreaterThan(0);
    expect(r.optionen[0].minuten.verloren).toBeLessThan(r.vorher.minutenVerloren);
    if (process.env.OPTIMUM_MESSEN) process.stderr.write(`${JSON.stringify({ ms: Math.round(ms), betroffen: r.betroffen.length, vorher: r.vorher.stunden, option1: r.optionen[0].stunden, suche: r.suche, kandidaten: r.kandidaten.length })}\n`);
    expect(ms).toBeLessThan(5000);
  }, 30000);
});
