// AUDIT-KOSTEN K01 — werksReset laisse les saisies doppelVersuche / doppelFreigaben dans state:fuelreq.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet, setGlobalDemo } from "../../lib/storage.js";
import { werksReset } from "../../modules/demo/global.js";

beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("K01 werksReset × fuelreq", () => {
  it("après reset, aucune saisie carburant ne doit survivre", async () => {
    await sSet("state:fuelreq", {
      belege: [{ id: "b1", maId: "ma-test", betrag: 80 }],
      doppelVersuche: [{ id: "v1", status: "offen", maId: "ma-test", gegenBelegId: "b1", schluessel: "k" }],
      doppelFreigaben: [{ id: "f1", maId: "ma-test", belegId: "b1" }],
      verbrauchRegeln: { schwelleProzent: 20 },
    });
    await werksReset("Admin", "master", "audit");
    const s = await sGet("state:fuelreq", {});
    expect(s.verbrauchRegeln, "le réglage reste (attendu)").toBeTruthy();
    expect(s.belege).toEqual([]);
    expect(s.doppelVersuche || [], "ROUGE : la tentative de doublon de test survit").toEqual([]);
    expect(s.doppelFreigaben || [], "ROUGE : la Freigabe de test survit").toEqual([]);
  });
  it("unterkunft : seules belegungen/zahlungen partent, la clé n'a pas d'autre champ (vert attendu = pas de perte)", async () => {
    await sSet("state:unterkunft", { unterkuenfte: [{ id: "u1", name: "Haus", preis: 500, belegungen: [{ id: "x" }], zahlungen: [{ id: "z" }] }] });
    await werksReset("Admin", "master", "audit");
    const s = await sGet("state:unterkunft", {});
    expect(s.unterkuenfte[0]).toMatchObject({ id: "u1", preis: 500, belegungen: [], zahlungen: [] });
  });
});
