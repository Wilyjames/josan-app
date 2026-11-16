// MOD-KOORDINATION 11.11.2026 · 02 — « gelesen von … am <Tag> » las den UTC-Tag.
// `gelesenAm` ist ein Zeitpunkt (`new Date().toISOString()`); `berichtGelesenText`
// schnitt die ersten zehn Zeichen ab. Ein Bericht, der am 30.09. um 00:30 Uhr
// (Berlin) geöffnet wird, trug « gelesen … am 29.09.2026 » — und derselbe Schirm
// (BerichtLeser, Leseverlauf, `berlinZeit`) zeigte daneben « 30.09.2026, 00:30 ».
import { describe, it, expect } from "vitest";
import { berichtGelesenText } from "../logic.js";

describe("mod-koordination 02 — der Lesetag ist der Berliner Tag", () => {
  it("Sommerzeit: 22:30 UTC am 29.09. ist der 30.09. in Berlin", () => {
    expect(berichtGelesenText({ gelesenAm: "2026-09-29T22:30:00.000Z", gelesenVon: "C. Erfunden" }))
      .toBe("gelesen von C. Erfunden am 30.09.2026");
  });
  it("Winterzeit und Jahreswechsel: 23:30 UTC am 31.12. ist der 01.01. in Berlin", () => {
    expect(berichtGelesenText({ gelesenAm: "2026-12-31T23:30:00.000Z" })).toBe("gelesen am 01.01.2027");
  });
  it("mittags ändert sich nichts, und ein nackter Tag bleibt sein Tag", () => {
    expect(berichtGelesenText({ gelesenAm: "2026-09-05T10:00:00.000Z", gelesenRolle: "chefin" }, (s) => s, () => "Geschäftsführung"))
      .toBe("gelesen von Geschäftsführung am 05.09.2026");
    expect(berichtGelesenText({ gelesenAm: "2026-09-05" })).toBe("gelesen am 05.09.2026");
    expect(berichtGelesenText({})).toBe("");
  });
});
