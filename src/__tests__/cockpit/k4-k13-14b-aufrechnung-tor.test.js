// Cockpit K4 · K13.14b — die Freischaltung der Aufrechnung mit dem Lohn ist auch an der
// Repository-Tür geschützt (Muster `entscheidungsRechtFehler`), nicht nur im Schalter.
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  MEM[FUELREQ_KEY] = { anfragen: [], transaktionen: [], belege: [], bewegungen: [] };
});

describe("K13.14b Aufrechnung freischalten : Tor mit Recht", () => {
  it("ohne Schreibrecht « Kraftstoff » abgewiesen, das Konto bleibt gesperrt", async () => {
    await expect(kraftstoffRepository.aufrechnungFreischalten({ maId: "ma-1", an: true, rolle: "mitarbeiter" }))
      .rejects.toThrow(/Kein Schreibrecht „Kraftstoff“/);
    expect(((MEM[FUELREQ_KEY].konten || {})["ma-1"] || {}).aufrechnungFreigeschaltet).not.toBe(true);
  });
  it("mit Schreibrecht (Rolle mit Kraftstoff-Recht) freigeschaltet", async () => {
    const r = await kraftstoffRepository.aufrechnungFreischalten({ maId: "ma-1", an: true, rolle: "kraftstoff" });
    expect(r.aufrechnungFreigeschaltet).toBe(true);
  });
  it("die Oberfläche reicht Rolle und Schreibrechte an die Tür", () => {
    const src = readFileSync(new URL("../../modules/kraftstoff/components/LeitstandBelege.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/aufrechnungFreischalten\(\{ maId: s\.maId, an, rolle: drole, schreibRechte: \(lt && lt\.schreibRechte\) \|\| null \}\)/);
  });
});
