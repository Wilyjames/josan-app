// VERT depuis la correction (était ROUGE VOULU) : la loupe ne trouve pas « Wörth » quand on tape « Woerth » (la graphie de tout clavier sans
// umlaut, et celle des e-mails et des exports DATEV) — à verdir par la correction dans src/lib/globalSuche.js
// (`norm`, l. 33 : replier ä/ö/ü/ß en ae/oe/ue/ss des DEUX côtés, botte de foin et requête).
//
// PARCOURS 020 (Teamleiter, bureau 1366×768, 11.11.2026), monde de banc local : loupe « wörth » → 1 résultat
// (« Sammelrechnung Neustadt + Wörth ») ; « WÖRTH » → 1 ; « Woerth » → « Nichts gefunden. ».
import { describe, it, expect } from "vitest";
import { sucheAlles } from "../../lib/globalSuche.js";

const quellen = { allow: ["stamm", "plan"], sd: { kunden: ["Stadtwerke Wörth", "Straßenmeisterei Süd"] } };
const kunden = (q) => sucheAlles(q, quellen).filter((r) => r.art === "Kunde").map((r) => r.titel);

describe("PARCOURS 020 · la loupe lit « oe » comme « ö »", () => {
  it("« Woerth » trouve « Stadtwerke Wörth »", () => { expect(kunden("Woerth")).toEqual(["Stadtwerke Wörth"]); });
  it("« strassen » trouve « Straßenmeisterei Süd »", () => { expect(kunden("strassen")).toEqual(["Straßenmeisterei Süd"]); });
  it("témoin : « wörth » trouvait déjà", () => { expect(kunden("wörth")).toEqual(["Stadtwerke Wörth"]); });
});
