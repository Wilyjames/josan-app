// AUDIT-KOSTEN K17 (lot unterkunft-f2) — « Storniert » ne passe que par sa porte, et compte au verrou comme « Beendet ».
import { describe, it, expect, beforeEach } from "vitest";
import { vi as viHorloge, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées (2026–2028) ;
//  sans horloge tenue il rougit au rejeu daté (29.02.2028, 00:30 Berlin l'été). Mêmes assertions, à date fixe.
viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] });
apresTout(() => { viHorloge.useRealTimers(); });
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { unterkunftRepository as U, unterkunftVertragRepository as V } from "../repository.js";
import { vertragPatchMonate } from "../monatsTore.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); });
const bail = async () => { const u = await U.anlegen({ name: "Haus K17", ort: "Speyer", plaetze: 2 }, "Dispo");
  return V.anlegen({ unterkunftId: u.id, partner: "K17-V", von: "2026-01-01", bis: "2026-12-31", betrag: 900 }, "Dispo"); };

describe("K17 · Storniert par le crayon", () => {
  it("vers « Storniert » : refusé, même sans mois clos ; le bail reste Aktiv", async () => {
    const v = await bail();
    await expect(V.aendern(v.id, { status: "Storniert" }, "Dispo")).rejects.toThrow(/Stornieren nur/);
    expect((await V.liste()).find((x) => x.id === v.id).status).not.toBe("Storniert");
  });
  it("depuis « Storniert » : refusé aussi (le retour passe par sa porte)", async () => {
    const u = await U.anlegen({ name: "Haus K17b", ort: "Speyer", plaetze: 2 }, "Dispo");
    const v = await V.anlegen({ unterkunftId: u.id, partner: "K17-F", von: "2027-03-01", bis: "2027-12-31", betrag: 900 }, "Dispo");
    await V.stornieren(v.id, "Banc K17", "Dispo");
    await expect(V.aendern(v.id, { status: "Aktiv" }, "Dispo")).rejects.toThrow(/Stornieren nur/);
    expect((await V.liste()).find((x) => x.id === v.id).status).toBe("Storniert");
    expect((await V.aendern(v.id, { partner: "K17-G" }, "Dispo")).status, "un patch sans status passe").toBe("Storniert");
  });
  it("un status qui ne touche pas « Storniert » reste au crayon (verrou de monatsTore)", async () => {
    const v = await bail();
    expect((await V.aendern(v.id, { status: "Beendet" }, "Dispo")).status).toBe("Beendet");
  });
  it("le verrou nomme les mois couverts quand le status traverse « Storniert »", () => {
    const alt = { von: "2026-01-01", bis: "2026-03-31", status: "Aktiv", betrag: 900 };
    expect(vertragPatchMonate({ alt, neu: { ...alt, status: "Storniert" }, patch: { status: "Storniert" }, jetzt: "2026-11-06" }))
      .toEqual(["2026-01", "2026-02", "2026-03"]);
  });
  it("un patch sans status ni argent passe comme hier", async () => {
    const v = await bail();
    expect((await V.aendern(v.id, { partner: "K17-W" }, "Dispo")).partner).toBe("K17-W");
  });
});
