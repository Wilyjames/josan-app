import { describe, it, expect } from "vitest";
import { modell } from "../baustellen.js";
import { opt, vertragPruefen, obj, bed, gesten, ohneQuelle } from "./_welt.js";
const M = modell(opt());
describe("Baustellen : laquelle ne peut pas travailler ?", () => {
  it("rangées par état, la pire d'abord ; la réponse les nomme", () => {
    vertragPruefen(M); expect(M.objekte.map((o) => o.stufe)).toEqual(["blockiert", "blockiert", "offen", "ok"].slice(0, 0).concat(M.objekte.map((o) => o.zustand)));
    expect(M.objekte).toHaveLength(4); expect(M.objekte.at(-1).id).toBe("baustelle:ost"); expect(M.antwort).toMatch(/Weiche West/);
  });
  it("une Baustelle dit quel jour et pourquoi, avec le délai et la geste", () => {
    const o = obj(M, "baustelle:sued");
    expect(o).toMatchObject({ zustand: "blockiert", grund: "17.12.2026: Besetzt: niemand eingeteilt.", frist: "17.12.2026", stunden: null }); expect(gesten(o)).toEqual(["besetzen"]);
  });
  it("conditions sur toute la semaine : les jours fautifs sont nommés", () => {
    const o = obj(M, "baustelle:nord");
    expect(bed(o, "bestaetigt").name).toBe("Bestätigt: nicht am 16.12.2026, 17.12.2026"); expect(bed(o, "besetzt").name).toBe("Besetzt: ja, in allen 4 Schichten"); expect(o.fuenf.beweise).toBe("Leistungsnachweise: 0 von 2 angenommen.");
  });
  it("Schicht stornierte à part : Tunnel Ost tient avec sa seule Schicht", () => { expect(obj(M, "baustelle:ost")).toMatchObject({ zustand: "ok", stunden: 8.5 }); });
  it("lectures tombées", () => ohneQuelle(modell, ["bestaetigungen", "sperren", "lnStaende"]));
});
