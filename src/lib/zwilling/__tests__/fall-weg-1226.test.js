// JUMEAU-1 · 26.12.2026 — le chemin d'une affaire : cause et suite (fallWeg1226.js)
import { describe, it, expect } from "vitest";
import { fallWeg } from "../fallWeg1226.js";
import { URSACHEN, DIENST } from "../loesen/vertrag.js";
import { dossierOeffnen } from "../dossier1225.js";

const D = (art, id, mehr = {}) => dossierOeffnen({ art, titel: "x", dinge: [{ id }], ...mehr });
describe("fallWeg", () => {
  it("eine fehlende Person beginnt bei den Mitarbeitern, ein Recht beim Administrator, alles andere bei seinem Dienst", () => {
    expect(fallWeg(D("person", "schicht:3-1")).ursache).toBe("mitarbeiter");
    expect(fallWeg(D("recht", "kompass:a")).ursache).toBe("master");
    expect(fallWeg(D("fahrzeug", "fahrzeug:1")).ursache).toBe("fuhrpark");
    expect(fallWeg(D("bett", "bett:1")).ursache).toBe("unterkunft");
    expect(fallWeg(D("pruefen", "anfrage:1")).ursache).toBe("kraftstoff");
    expect(fallWeg(D("pruefen", "ln:2026-12-21:3-1")).ursache).toBe("lnb");
  });
  it("weiter nur, wenn es wirklich schon bei einem Dienst liegt", () => {
    expect(fallWeg(D("bett", "bett:1")).weiter).toBe("");
    expect(fallWeg(D("bett", "bett:1", { liegtBei: { dienst: "unterkunft", seit: "2026-12-26T08:00:00.000Z" } })).weiter).toBe("unterkunft");
  });
  it("jede Ursache des Vertrags hat einen Ort ; ohne Dossier oder mit fremder Ursache: nichts", () => {
    for (const art of Object.keys(URSACHEN)) expect([...Object.keys(DIENST), "mitarbeiter", "master"]).toContain(fallWeg({ art, dinge: [] }).ursache);
    for (const x of [null, undefined, {}, { art: "gibtsnicht" }, { art: "toString" }]) expect(fallWeg(x)).toBe(null);
  });
});
