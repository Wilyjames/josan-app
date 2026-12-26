// SMART-1, 26.12.2026 (in der gebauten App gesehen) : was hinter dem Doppelpunkt steht, bleibt wie geschrieben ; die Abteilung davor bekommt die Aufgabe, nicht der Name dahinter. Erfundene Firma.
import { describe, it, expect, beforeAll } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { lies, laden, firmaSetzen, KARTE, weltJetzt } from "./_lies1225.js";
import { glattDann } from "../../modules/assistent/voll1224/ganzesWort1225.js";
import { sacheAus } from "../../modules/assistent/aufgabeSache1225.js";
const O = () => ({ welt: weltJetzt(), kontext: { drole: "chefin", person: { name: "Muster" } }, jetzt: new Date("2026-12-24T09:00:00+01:00") });
const satz = (t) => { const r = lies(t, "chefin"); return r.b && r.b.buero && r.b.buero.satz; };
describe("eine Aufgabe mit Text", () => {
  beforeAll(async () => { schalterLeserSetzen(() => KARTE); await laden(); firmaSetzen(); });
  it("die zweite Lesung ändert den Text nicht : « Probe » bleibt « Probe »", () => {
    for (const s of glattDann("Weise der Verwaltung eine Aufgabe zu: Probe am Tor drei", O())) expect(s).toMatch(/: Probe am Tor drei$/);
  });
  it("vor dem Doppelpunkt hilft sie weiter : aus dem Ort wird der Ort der Firma", () => {
    expect(glattDann("Erfass eine Abweichung in Probe Heim: Probe am Tor drei", O()).join(" | ")).toMatch(/Probeheim.*: Probe am Tor drei/);
  });
  it("die Abteilung bekommt sie, der Name im Text bleibt Text", () => {
    expect(satz("Gib eine Aufgabe an das Material: Sandmark anrufen")).toBe("Weise der Materialwirtschaft eine Aufgabe zu: Sandmark anrufen");
    expect(satz("Gib eine Aufgabe an das Material: Handlampen für Brachfeld richten")).toBe("Weise der Materialwirtschaft eine Aufgabe zu: Handlampen für Brachfeld richten");
  });
  it("steht vorn die Person, bekommt sie die Person", () => { expect(satz("Gib eine Aufgabe an Enno Sandmark: Material zählen")).toMatch(/^Weise Enno Sandmark eine Aufgabe zu: Material zählen/); });
  it("keine geratene Sache : « Probe am Tor drei » meint nicht drei Leute in der Probezeit ; ein genannter Name schon", () => {
    const Z = [{ ursache: "nachweis", text: "Die Probezeit endet bald, drei Personen", dinge: ["Enno Sandmark", "Alba Testmann"].map((name, i) => ({ id: `kompass:nachweis_probezeit:${i}`, name })) }];
    expect(sacheAus("Probe am Tor drei", "verwaltung", Z)).toEqual([]); expect(sacheAus("Probezeit klären", "verwaltung", Z)).toHaveLength(2); expect(sacheAus("Probezeit von Enno Sandmark klären", "verwaltung", Z)).toHaveLength(1);
  });
});
