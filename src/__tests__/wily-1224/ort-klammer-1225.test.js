// COORD + Z1, 25.12.2026 : ein Name mit Klammer (« Muster (Bad Probeburg) ») ging ungeschützt in ein Muster, und Wily antwortete auf KEINEN Satz mehr. Erfundene Namen.
import { it, describe, expect } from "vitest"; import { firmaSetzen, lies, laden, weltJetzt } from "./_lies1225.js"; import { mundAmt } from "../../modules/assistent/voll1224/mundAmt1225.js"; import { werteKlar } from "../../modules/assistent/voll1224/werteKlar1225.js";
const ORTE = ["Muster (Bad Probeburg)", "Probe Abzw. [Nordkopf", "Testhausen +Rampe* Gleis?", "Übungsort \\Halle"];
const SAETZE = ["Welche Schichten sind noch offen?", "Wer fehlt morgen?", "Schreib Cleo, dass die Schicht früher beginnt", "Reservier zwei Lampen für Testdorf BÜ", "leg für probeburg 3 westen zurück", "Such Ersatz für Piet am Montag", "Trag für Dario Urlaub ein vom 4.1. bis 8.1.",
  "wie viel umsatz haben wir", "Welche Fahrt fehlt morgen?", "mach in musterstadt am montag noch eine schicht", "Wann läuft der TÜV ab?", "Lege einen Mangel in Muster (Bad Probeburg) an: Zaun fehlt", "wer ist krank"];
firmaSetzen(); await laden();
describe("Ein Name mit Klammer oder Sonderzeichen macht Wily nicht stumm", () => {
  const w = weltJetzt(); for (const k of w.data.weeks) k.blocks = [...k.blocks, ...ORTE.map((o) => ({ ...k.blocks[0], titles: k.blocks[0].titles.map(() => o) }))];
  it.each(["chefin", "master", "material", "einsatzleiter", "fuhrpark", "lohn", "teamleiter", "mitarbeiter"])("%s", (d) => { for (const s of SAETZE) { expect(() => lies(s, d), s).not.toThrow(); expect(() => mundAmt(s, { welt: w, kontext: { drole: d } }), s).not.toThrow(); expect(() => werteKlar(s, { welt: w }), s).not.toThrow(); } });
});
