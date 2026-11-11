// Audit métier 10.11.2026 · tank-fuhrpark m1 — à l'étape ① (« Welche Schicht? »), une Schicht déjà couverte
// par une Anfrage vivante du MA porte « schon angefragt ». Avant : rien, le doublon n'apparaissait que chez le manager.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as logic from "../logic.js";

const quelle = readFileSync(fileURLToPath(new URL("../components/KraftstoffAnfrage.jsx", import.meta.url)), "utf8");

describe("audit 10.11 tank m1 — Schicht schon angefragt", () => {
  it("anfrageFuerSchicht trouve la Schicht principale, une Baustelle servie, un jour de Fahrt — pas une demande refusée", () => {
    expect(typeof logic.anfrageFuerSchicht).toBe("function");
    const f = logic.anfrageFuerSchicht;
    const anfragen = [
      { id: "a1", status: "eingereicht", schichtId: "s1" },
      { id: "a2", status: "angenommen", schichtId: "s9", baustellen: [{ schichtId: "s2" }] },
      { id: "a3", status: "offen", schichtId: "s8", fahrten: [{ schichtId: "s3" }] },
      { id: "a4", status: "abgelehnt", schichtId: "s4" },
      { id: "a5", status: "storniert", schichtId: "s5" },
    ];
    expect(f(anfragen, "s1").id).toBe("a1");
    expect(f(anfragen, "s2").id).toBe("a2");
    expect(f(anfragen, "s3").id).toBe("a3");
    expect(f(anfragen, "s4")).toBeNull();
    expect(f(anfragen, "s5")).toBeNull();
    expect(f(anfragen, "s6")).toBeNull();
    expect(f(null, "s1")).toBeNull();
    expect(f(anfragen, "")).toBeNull();
  });

  it("l'étape ① affiche la puce « schon angefragt » sur la carte de la Schicht", () => {
    expect(quelle).toMatch(/anfrageFuerSchicht\(kraftstoff\.anfragen, schichtId\)/);
    expect(quelle).toMatch(/schonAngefragt\(s\.schichtId\) && <span className="kf-chip orange" data-anker="kraftstoff\.schicht-schon-angefragt"/);
  });
});
