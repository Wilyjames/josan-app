// BA-05 · VT2609 material-1 (+ A9) : `inventarFeld` écrivait Bestand / Mindest / Preis
// sans droit. Le garde RETIRE un droit → derrière l'interrupteur
// `material_inventarfeld_recht` (AUS par défaut = comportement d'aujourd'hui).
// Fiche : docs/schalter/material-inventarfeld-recht.md. Données inventées.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { materialRepository as R } from "../repository.js";

const KEY = "state:material";
const neu = () => { MEM[KEY] = { inventar: [{ id: "aud-x", name: "Aud-X", einheit: "Stück", bestand: 5, kategorie: "sonstiges" }],
  bewegungen: [], rueckgaben: [], verbrauch: [], audit: [] }; };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); neu(); });
afterEach(() => _readFromFuerBank(null));

describe("material_inventarfeld_recht", () => {
  it("AUS (défaut) : écrit sans rôle, comme aujourd'hui", async () => {
    _readFromFuerBank(null);
    const r = await R.inventarFeld("aud-x", "bestand", 7);
    expect(r.bestand).toBe(7);
  });
  it("AN sans rôle : refusé, rien écrit", async () => {
    _readFromFuerBank({ material_inventarfeld_recht: "an" });
    await expect(R.inventarFeld("aud-x", "bestand", 500)).rejects.toThrow();
    expect(MEM[KEY].inventar[0].bestand).toBe(5);
  });
  it("AN rôle sans droit (mitarbeiter) : refusé", async () => {
    _readFromFuerBank({ material_inventarfeld_recht: "an" });
    await expect(R.inventarFeld("aud-x", "bestand", 500, { rolle: "mitarbeiter" })).rejects.toThrow();
  });
  it("AN rôle material : écrit", async () => {
    _readFromFuerBank({ material_inventarfeld_recht: "an" });
    const r = await R.inventarFeld("aud-x", "mindest", 2, { rolle: "material" });
    expect(r.mindest).toBe(2);
  });
});
