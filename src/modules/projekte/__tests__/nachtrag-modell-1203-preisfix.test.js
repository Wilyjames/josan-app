// NACHTRAG-MODELL-1203 (M11, revue M3 point 4) — D11 côté écriture : `preiseFix` de nachtragStatus fige le prix AU PAS
// « eingereicht », dans la même écriture sérialisée ; ailleurs, ou absent, rien ne change (le pas d'aujourd'hui). DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { projekteRepository } from "../repository.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
afterEach(() => setDemo(false));
const erfassen = () => projekteRepository.nachtragErfassen({ projektId: "P-M11", ref: "lv:los_x", typ: "budget", betreff: "NT-010-001 · Test (erfunden)", betrag: 40,
  positionen: [{ nr: "01.01.0010.", kurztext: "a", einheit: "h", preis: 20, menge: 2 }, { nr: "03.01.0010.", kurztext: "b", einheit: "St", preis: 10, menge: 1 }] }, "Test (erfunden)");

describe("D11 — le prix se fige au passage à « eingereicht »", () => {
  it("preiseFix au pas eingereicht : prix des positions = prix du LV transmis, betrag recalculé ; une position absente garde son prix", async () => {
    const n = await erfassen();
    await projekteRepository.nachtragStatus(n.id, "pruefung", "Test (erfunden)", "", { preiseFix: { "01.01.0010.": 99 } });   // ignoré hors eingereicht
    const p = await projekteRepository.nachtragStatus(n.id, "eingereicht", "Test (erfunden)", "", { preiseFix: { "01.01.0010.": 26.5 } });
    expect(p.status).toBe("eingereicht");
    expect(p.positionen.map((x) => x.preis)).toEqual([26.5, 10]);
    expect(p.betrag).toBe(63);
    expect(p.verlauf.map((v) => v.nach)).toEqual(["pruefung", "eingereicht"]);
  });
  it("sans preiseFix : le pas d'aujourd'hui, prix et montant inchangés", async () => {
    const n = await erfassen();
    await projekteRepository.nachtragStatus(n.id, "pruefung", "Test (erfunden)");
    const p = await projekteRepository.nachtragStatus(n.id, "eingereicht", "Test (erfunden)");
    expect(p.positionen.map((x) => x.preis)).toEqual([20, 10]); expect(p.betrag).toBe(40);
  });
  it("valeur invalide ou négative : ignorée", async () => {
    const n = await erfassen();
    await projekteRepository.nachtragStatus(n.id, "pruefung", "Test (erfunden)");
    const p = await projekteRepository.nachtragStatus(n.id, "eingereicht", "Test (erfunden)", "", { preiseFix: { "01.01.0010.": "x", "03.01.0010.": -1 } });
    expect(p.positionen.map((x) => x.preis)).toEqual([20, 10]);
  });
});
