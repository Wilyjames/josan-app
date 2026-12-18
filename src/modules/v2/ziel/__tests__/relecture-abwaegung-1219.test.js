// concept 8.2 · C2-RELECTURE (F29, 19.12.2026) — bug confirmé (AUDIT-08, ligne 41) dans ziel/abwaegung.js (clé
// concept:v2_inverse_1219) : le critère « Bekannte Mehrkosten, dann unbekannte Kosten » comparait la COMPLÉTUDE avant le
// MONTANT connu, alors que `rang` (varianten.js:67-70, inchangé) compare le montant connu, puis la complétude, puis le
// nombre de prix manquants. « 100 € + 1 Preis nicht gemessen » et « 300 € vollständig » sortaient dans l'ordre inverse.
// Réserve : « widersteht » reste départagé d'abord (8.2, proposition). Variantes fictives. UTC ET Europe/Berlin.
import { describe, it, expect } from "vitest";
import { abwaegen } from "../abwaegung.js";
import { rang } from "../varianten.js";

const v = (key, kosten, extra = {}) => ({ key, titel: key, abgedeckt: ["G"], zustand: "zu_bestaetigen", volumen: { minuten: 600 }, kosten,
  widersteht: [], reserve: [], aenderungen: 0, abhaengigkeiten: [], ...extra });
const teil = v("teil", { bekannt: 100, vollstaendig: false, fehlt: [{ id: "x" }] });
const voll = v("voll", { bekannt: 300, vollstaendig: true, fehlt: [] });
const bw = (x) => ({ geschuetztOk: true, minuten: x.volumen.minuten, reserve: x.reserve, kosten: x.kosten, aenderungen: x.aenderungen, abh: x.abhaengigkeiten, voll: x.key });

describe("concept 8.2 · relecture — abwaegen folgt bei den Kosten der Regel von rang", () => {
  it("rang (Referenz) : bekannter Betrag vor Vollständigkeit", () => {
    expect([bw(voll), bw(teil)].sort(rang).map((x) => x.voll)).toEqual(["teil", "voll"]);
  });
  for (const vorrang of ["reserve", "kosten"]) {
    it(`vorrang ${vorrang} : gleiche Reihenfolge wie rang`, () => {
      const a = abwaegen({ mandat: { geschuetzt: ["G"] }, varianten: [voll, teil] }, { vorrang });
      expect(a.reihenfolge.map((x) => x.key)).toEqual(["teil", "voll"]);
      expect(a.vergleiche[0].kriterium).toBe("Bekannte Mehrkosten, dann unbekannte Kosten");
    });
  }
  it("gleicher bekannter Betrag : vollständig vor unvollständig, dann weniger fehlende Preise", () => {
    const a = v("a", { bekannt: 100, vollstaendig: false, fehlt: [{ id: "x" }, { id: "y" }] });
    const b = v("b", { bekannt: 100, vollstaendig: false, fehlt: [{ id: "x" }] });
    const c = v("c", { bekannt: 100, vollstaendig: true, fehlt: [] });
    expect(abwaegen({ mandat: { geschuetzt: ["G"] }, varianten: [a, b, c] }).reihenfolge.map((x) => x.key)).toEqual(["c", "b", "a"]);
    expect([bw(a), bw(b), bw(c)].sort(rang).map((x) => x.voll)).toEqual(["c", "b", "a"]);
  });
  it("Reserve : „widersteht“ entscheidet zuerst (Vorschlag 8.2)", () => {
    const rob = v("rob", { bekannt: 500, vollstaendig: true, fehlt: [] }, { widersteht: ["s"] });
    expect(abwaegen({ mandat: { geschuetzt: ["G"] }, varianten: [teil, rob] }).reihenfolge[0].key).toBe("rob");
  });
});
