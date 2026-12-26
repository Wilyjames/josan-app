// VIER APPS, DIE STADT (JUMEAU-2, 26.12.2026) — woher man kommt, reist mit ; die Seite kann zurückschicken ; die Nummern der Sachen in Ordnung nur mit dem Schalter.
import { describe, it, expect, vi } from "vitest";
import { zielRein } from "../../../modules/planspielFassung/josan/post.js";
import { weiterAnschliessen } from "../../../modules/planspielFassung/josan/weiterAnschluss.js";
import { loesenForm } from "../../../modules/planspielFassung/direkt/bauer/loesen.js";

const sache = { art: "person", id: "mitarbeiter:m1", name: "Ada Muster", tag: "2026-12-24" };
describe("die Stadt in den vier Anwendungen", () => {
  it("das Ziel sagt, woher man kommt ; ein unbekanntes Wort nicht", () => {
    expect(zielRein({ sache, haus: "mitarbeiter", von: "smart" })).toEqual({ sache, haus: "mitarbeiter", von: "smart" });
    expect(zielRein({ sache, von: "woanders" })).toEqual({ sache });
  });
  it("„Zurück“ : nur aus unserer Seite, und die Antwort sagt, ob es ging", async () => {
    let h = null; const seite = { postMessage: vi.fn() }, fenster = { location: { origin: "o" }, addEventListener: (_, f) => { h = f; }, removeEventListener() {} }, zurueck = vi.fn(() => true);
    weiterAnschliessen({ rahmen: () => seite, fenster, zurueck }); const data = { kanal: "josan-planspiel", v: 1, art: "weiter-zurueck", nr: "v1" };
    await h({ origin: "o", source: {}, data }); await h({ origin: "x", source: seite, data }); expect(zurueck).not.toHaveBeenCalled();
    await h({ origin: "o", source: seite, data }); expect(zurueck).toHaveBeenCalledWith("zwilling"); expect(seite.postMessage).toHaveBeenCalledWith(expect.objectContaining({ von: "josan-app", art: "weiter-antwort", nr: "v1", ok: true }), "o");
  });
  it("Nummern der Sachen in Ordnung : nur mit dem Schalter, nur was die vier Anwendungen kennen", () => {
    const D1 = { o: [{ z: "ok" }, { z: "ok" }, { z: "x" }] }, DINGE = [[{ o: { id: "mitarbeiter:m1" } }], [{ o: { id: "uhr:7" } }], [{ o: { id: "fahrzeug:f1" } }]];
    expect(loesenForm(D1, DINGE).v).toBeUndefined(); const mit = loesenForm(D1, DINGE, true); expect(mit.v).toEqual({ 0: "mitarbeiter:m1" }); expect(mit.i).toEqual({ 2: "fahrzeug:f1" });
  });
});
