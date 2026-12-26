// Z0 26.12.2026 : der gesagte Tag wird nie « heute » ; eine Frage verschiebt keine Aufgabe. Alle Namen und Orte erfunden.
import { describe, it, expect, beforeAll, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js"; import { nieHeute } from "../../modules/assistent/voll1224/nieHeute1226.js"; import { lies, laden, firmaSetzen, KARTE } from "./_lies1225.js";
const K = { ...KARTE, "josan:wissen_voll_1213": "an" }, J = new Date("2026-12-24T09:00:00+01:00");
beforeAll(async () => { schalterLeserSetzen(() => K); _readFromFuerBank(K); firmaSetzen(); await laden(); }, 60000); afterAll(() => { schalterLeserSetzen(null); _readFromFuerBank({}); });
describe("der gesagte Tag bleibt", () => {
  it.each([["brauchen wir am 8. januar mehr leute", "am 08.01.2027"], ["am montag, fehlt da wer", "am 28.12.2026"], ["fehlt morgen wer", "am 25.12.2026"]])("%s", (roh, tag) => expect(nieHeute(roh, "Wo fehlen uns Leute heute?", J)).toBe(`Wo fehlen uns Leute ${tag}?`));
  it.each(["wo fehlen heute leute", "wer ist jetzt grad da, montag dann nicht", "am montag oder am dienstag", "fehlt wer", "am 24.12. fehlt wer"])("bleibt: %s", (roh) => expect(nieHeute(roh, "Wo fehlen uns Leute heute?", J)).toBe("Wo fehlen uns Leute heute?"));
  it("die ganze Frage antwortet für den gesagten Tag", () => expect(lies("brauchen wir am 8. januar mehr leute als wir haben", "einsatzleiter").text).toMatch(/08\.01\.2027/u));
});
describe("eine Frage verschiebt keine Aufgabe", () => {
  it.each(["am zwölften januar fangen da alle zur selben zeit an oder is des versetzt", "gestern pause bei wem nich eingetragn"])("%s", (s) => expect(JSON.stringify(lies(s, "einsatzleiter"))).not.toMatch(/Verschieb die Aufgabe/u));
  it.each(["Angebot schreiben schaff ich nicht, auf Montag"])("ein Auftrag bleibt einer : %s", (s) => expect(JSON.stringify(lies(s, "einsatzleiter"))).toMatch(/Verschieb die Aufgabe/u));
});
describe("Fragen zum Plan aus der Liste von S2", () => {
  it.each([["am 28.12. fangen da alle zur selben zeit an", /Beginn um 07:00/u], ["Auf welcher Baustelle passiert seit Tagen gar nichts mehr?", /Auf allen 6 Baustellen ist jemand eingeteilt/u]])("%s", (s, soll) => expect(lies(s, "einsatzleiter").text).toMatch(soll));
  it("wer den Plan gemacht hat, ist nicht, wer arbeitet", () => { for (const s of ["wer hat den plan für nächste woche gemacht", "plan nächste woch wer hat den eig gmacht"]) expect(lies(s, "einsatzleiter").ziel, s).not.toBe("plan-f50"); });
});
it("« heute Nacht » bleibt der Name der kommenden Nacht", () => expect(nieHeute("Es ist Heiligabend, die nächtliche Automatik kann Pause machen.", "Stopp, was der Zwilling heute Nacht macht", new Date("2026-12-23T09:00:00Z"))).toBe("Stopp, was der Zwilling heute Nacht macht"));
