// 23.12.2026 — LN und RE eines Kastens, der seine Rechnung schon hat. Erfundene Daten.
import { afterEach, describe, expect, it } from "vitest";
import { lnSetzenMitRe, rechnungDecktTag, reFehltText } from "../rechnungInsPlan.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

const montag = new Date(2026, 11, 21);
const woche = (rechnr = "RE-9104-1") => ({ monday: montag, blocks: [{ rechnr, days: Array.from({ length: 7 }, () => ({ ln: "", re: "" })) }] });
const reg = (zeile = {}) => ({ rows: [{ nr: "RE-9104-1", netto: 870, ...zeile }] });
const lies = (w, feld) => w.blocks[0].days.map((D) => (D[feld] ? 1 : 0)).join("");
afterEach(() => _readFromFuerBank({}));

describe("LN angenommen, Kasten schon berechnet", () => {
  it("ohne Leistungszeitraum : der Tag bekommt sein RE mit", () => {
    const w = woche(); lnSetzenMitRe(w, 0, [1, 2], true, reg());
    expect([lies(w, "ln"), lies(w, "re")]).toEqual(["0110000", "0110000"]);
  });
  it("mit Leistungszeitraum : nur die Tage der Rechnung", () => {
    const w = woche(); lnSetzenMitRe(w, 0, [0, 1, 2], true, reg({ von: new Date(2026, 11, 21), bis: new Date(2026, 11, 22) }));
    expect([lies(w, "ln"), lies(w, "re")]).toEqual(["1110000", "1100000"]);
    expect(rechnungDecktTag(null, montag, 0)).toBe(true);
  });
  it("ohne Rechnungs-Nr., oder Nr. nicht im Rechnungsausgang : nur der LN", () => {
    const a = woche(""); lnSetzenMitRe(a, 0, [0], true, reg()); expect(lies(a, "re")).toBe("0000000");
    const b = woche(); lnSetzenMitRe(b, 0, [0], true, null); expect([lies(b, "ln"), lies(b, "re")]).toEqual(["1000000", "0000000"]);
  });
});
describe("LN zurückgenommen, Kasten schon berechnet", () => {
  const voll = () => { const w = woche(); w.blocks[0].days[0] = { ln: "X", re: "X" }; w.blocks[0].days[1] = { ln: "X", re: "X" }; return w; };
  it("R9 an : das RE des Tages fällt mit (sonst lehnt der Server die ganze Woche ab), die Nr. bleibt", () => {
    _readFromFuerBank({ "db:pflichten": "ein" });
    const w = voll(); lnSetzenMitRe(w, 0, [0], false);
    expect([lies(w, "ln"), lies(w, "re"), w.blocks[0].rechnr]).toEqual(["0100000", "0100000", "RE-9104-1"]);
  });
  it("R9 aus : das RE bleibt wie bisher", () => {
    const w = voll(); lnSetzenMitRe(w, 0, [0], false);
    expect([lies(w, "ln"), lies(w, "re")]).toEqual(["0100000", "1100000"]);
  });
});
describe("RE fehlt : Tage und Grund", () => {
  it("nennt freie Tage, Tage außerhalb der Rechnung und Tage ohne LN", () => {
    _readFromFuerBank({ "db:pflichten": "ein" });
    const w = woche(); w.blocks[0].days[0] = { ln: "X", re: "X" }; w.blocks[0].days[1] = { ln: "X", re: "" }; w.blocks[0].days[3] = { ln: "X", re: "" };
    const e = { bi: 0, rechnr: "RE-9104-1", tage: [0, 1, 2, 3] };
    expect(reFehltText(w, e, reg())).toBe("RE fehlt: Di, Do · Mi LN fehlt");
    expect(reFehltText(w, e, reg({ von: new Date(2026, 11, 21), bis: new Date(2026, 11, 23) }))).toBe("RE fehlt: Di · Do nicht im Leistungszeitraum der Rechnung · Mi LN fehlt");
    expect(reFehltText(null, e, null)).toBe("RE fehlt");
  });
});
