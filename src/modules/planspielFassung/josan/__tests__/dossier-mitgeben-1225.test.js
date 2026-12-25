// ZWILLING-SMART-2 (25.12.2026) · Le dossier part vraiment dans la ville, avec ce qui est calculé. Monde inventé.
import { afterEach, describe, expect, it, vi } from "vitest";
import { dossierVoll, machbarWorte, stadtMitDossier } from "../dossierMitgeben.js";
import { zielLegen, zielSehen, zielErledigt } from "../post.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
const D = { v: 1, art: "person", titel: "Nord: ein Posten fehlt", ort: "Nord", dinge: [{ id: "schicht:2099-01-05:1-2" }], loesungen: [], frist: null, zurueck: { view: "assistent", reiter: "smart", filter: {}, scroll: 40 } };
const M = { antwort: "gesperrt", wort: "Gesperrt", satz: "Material fehlt.", gelesenAm: "2099-01-05T02:15:00Z", je: { a: { antwort: "gesperrt", ort: "Nord", hilfe: { text: "Das fehlende Material beschaffen." } } } }, R = { dossier: { loesungen: [{ id: "person-beste-loesung", knopf: "Ada einsetzen", wirkung: "Heute besetzt", beste: true }], frist: { am: "2099-01-05T05:00:00Z", warum: "danach beginnt sie" } }, machbar: M };
afterEach(() => { zielErledigt(); schalterLeserSetzen(null); });
describe("le dossier part dans la ville", () => {
  it("la Machbarkeit en mots ; plusieurs choses : le lieu est dit avec l'aide", () => { expect(machbarWorte(M)).toEqual({ wort: "Gesperrt", satz: "Material fehlt.", hilft: "Das fehlende Material beschaffen.", um: "03:15" }); expect(machbarWorte({ ...M, je: { ...M.je, b: { antwort: "bereit" } } }).hilft).toBe("Nord: Das fehlende Material beschaffen."); expect(machbarWorte(null)).toBe(null); });
  it("solution, limite et Machbarkeit partent avec lui", async () => { expect(await dossierVoll(D, {}, { rechnen: async () => R })).toMatchObject({ loesungen: R.dossier.loesungen, frist: R.dossier.frist, machbar: { wort: "Gesperrt" }, zurueck: D.zurueck }); });
  it("le calcul tombe ou tarde : le dossier part quand même, sans rien affirmer", async () => { const w = vi.spyOn(console, "warn").mockImplementation(() => {}); expect(await dossierVoll(D, {}, { rechnen: async () => { throw new Error("x"); } })).toBe(D); expect(await dossierVoll(D, {}, { rechnen: () => new Promise(() => {}), warten: 5 })).toBe(D); w.mockRestore(); });
  it("la ville reçoit CE dossier ; clé éteinte : sa maison, comme avant", async () => {
    const auf = (z) => zielLegen(z), voll = await dossierVoll(D, {}, { rechnen: async () => R }); schalterLeserSetzen(() => ({ "zwilling:dossier_1225": "an" })); expect(stadtMitDossier(voll, { haus: "wochenplan" }, auf)).toBe(true); expect(zielSehen().dossier).toMatchObject({ titel: D.titel, machbar: { wort: "Gesperrt", um: "03:15" }, zurueck: { reiter: "smart", scroll: 40 } });
    schalterLeserSetzen(() => ({})); expect(stadtMitDossier(voll, { haus: "wochenplan" }, auf)).toBe(true); expect(zielSehen()).toEqual({ haus: "wochenplan" }); expect(stadtMitDossier(null, null, auf)).toBe(false);
  });
});
