// ZWILLING-SMART-2 (25.12.2026) · Le dossier part vraiment dans la ville, avec ce qui est calculé. Monde inventé.
import { afterEach, describe, expect, it, vi } from "vitest";
import { dossierNachrechnen, dossierVoll, machbarWorte, mitVorrechnung, vorrechnen } from "../dossierMitgeben.js";
import { josanAnschliessen } from "../anschluss.js";
import { zielLegen, zielSehen, zielErledigt } from "../post.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
const D = { v: 1, art: "person", titel: "Nord: ein Posten fehlt", ort: "Nord", dinge: [{ id: "schicht:2099-01-05:1-2" }], loesungen: [], frist: null, zurueck: { view: "assistent", reiter: "smart", filter: {}, scroll: 40 } };
const M = { antwort: "gesperrt", wort: "Gesperrt", satz: "Material fehlt.", gelesenAm: "2099-01-05T02:15:00Z", je: { a: { antwort: "gesperrt", ort: "Nord", hilfe: { text: "Das fehlende Material beschaffen." } } } }, R = { dossier: { loesungen: [{ id: "person-beste-loesung", knopf: "Ada einsetzen", wirkung: "Heute besetzt", beste: true }], frist: { am: "2099-01-05T05:00:00Z", warum: "danach beginnt sie" } }, machbar: M };
afterEach(() => { zielErledigt(); schalterLeserSetzen(null); });
describe("le dossier part dans la ville", () => {
  it("la Machbarkeit en mots ; plusieurs choses : le lieu est dit avec l'aide", () => { expect(machbarWorte(M)).toEqual({ wort: "Gesperrt", satz: "Material fehlt.", hilft: "Das fehlende Material beschaffen.", um: "03:15" }); expect(machbarWorte({ ...M, je: { ...M.je, b: { antwort: "bereit" } } }).hilft).toBe("Nord: Das fehlende Material beschaffen."); expect(machbarWorte(null)).toBe(null); });
  it("solution, limite et Machbarkeit partent avec lui", async () => { expect(await dossierVoll(D, {}, { rechnen: async () => R })).toMatchObject({ loesungen: R.dossier.loesungen, frist: R.dossier.frist, machbar: { wort: "Gesperrt" }, zurueck: D.zurueck }); });
  it("le calcul tombe ou tarde : le dossier part quand même, sans rien affirmer", async () => { const w = vi.spyOn(console, "warn").mockImplementation(() => {}); expect(await dossierVoll(D, {}, { rechnen: async () => { throw new Error("x"); } })).toBe(D); expect(await dossierVoll(D, {}, { rechnen: () => new Promise(() => {}), warten: 5 })).toBe(D); w.mockRestore(); });
  it("la ville reçoit CE dossier, avec sa Machbarkeit ; clé éteinte : elle ne le prend pas", async () => {
    const voll = await dossierVoll(D, {}, { rechnen: async () => R }); schalterLeserSetzen(() => ({ "zwilling:dossier_1225": "an" })); expect(zielLegen({ dossier: voll })).toBe(true); expect(zielSehen().dossier).toMatchObject({ titel: D.titel, machbar: { wort: "Gesperrt", um: "03:15" }, zurueck: { reiter: "smart", scroll: 40 } });
    zielErledigt(); schalterLeserSetzen(() => ({})); expect(zielLegen({ dossier: voll })).toBe(false);
  });
  it("parti sans Prüfung : la Machbarkeit le rejoint avant que la ville ne le prenne, ses solutions restent ; déjà pris, ou un autre : rien", async () => {
    schalterLeserSetzen(() => ({ "zwilling:dossier_1225": "an" })); zielLegen({ dossier: { ...D, loesungen: [{ id: "bester-plan", knopf: "Ja, übernehmen", wirkung: "", beste: true }] } }); const d = zielSehen().dossier; expect(await dossierNachrechnen(d, {}, { rechnen: async () => R })).toBe(true); expect(zielSehen().dossier).toMatchObject({ machbar: { wort: "Gesperrt" }, loesungen: [{ id: "bester-plan" }], frist: { warum: "danach beginnt sie" } });
    zielErledigt(); expect(await dossierNachrechnen(d, {}, { rechnen: async () => R })).toBe(false); zielLegen({ dossier: { ...D, dinge: [{ id: "schicht:2099-01-05:9-9" }] } }); expect(await dossierNachrechnen(d, {}, { rechnen: async () => R })).toBe(false);
  });
  it("ohne den Schalter « ein Josan » geht das Dossier trotzdem hinaus, ein anderes Ziel nicht", () => {
    schalterLeserSetzen(() => ({ "zwilling:dossier_1225": "an" })); const H = new Set(), post = [], seite = { postMessage: (d) => post.push(d) }, f = { location: { origin: "https://app.beispiel" }, addEventListener: (_t, h) => H.add(h), removeEventListener: (_t, h) => H.delete(h) }, aus = josanAnschliessen({ rahmen: () => seite, fenster: f, einsAn: () => false }), da = () => H.forEach((h) => h({ data: { von: "josan-planspiel", art: "gezeigt" }, origin: f.location.origin, source: seite }));
    zielLegen({ haus: "wochenplan" }); da(); expect(post).toEqual([]); zielLegen({ dossier: D }); da(); expect(post).toMatchObject([{ art: "josan-ziel", ziel: { dossier: { titel: D.titel } } }]); aus();
  });
  it("vorgerechnet geht sie gleich mit ; anders gewählt : nicht die alte Prüfung", async () => {
    const d = { ...D, id: "dossier:person:a", dinge: [{ id: "a", gewaehlt: true }, { id: "b", gewaehlt: true }] }, rechnen = vi.fn(async () => R); await vorrechnen(d, {}, { rechnen }); await vorrechnen(d, {}, { rechnen }); expect(rechnen).toHaveBeenCalledTimes(1); expect(mitVorrechnung(d).machbar.wort).toBe("Gesperrt");
    expect(mitVorrechnung({ ...d, dinge: [d.dinge[0], { id: "b", gewaehlt: false }] }).machbar).toBe(undefined); expect(mitVorrechnung(null)).toBe(null);
  });
});
