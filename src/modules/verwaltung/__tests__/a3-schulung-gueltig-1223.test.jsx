// A3-PERSONAL (23.12.2026) — « Gültig bis » einer Unterweisung : freiwillig, gespeichert, gelesen. Erfundene Werte.
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import SchulungOrtFeld, { SchulungGueltig } from "../components/SchulungOrtFeld.jsx";
import { schulungFehler } from "../logic.js";
import { isoDay } from "../../../lib/dates.js";

const tag = (t) => String(t), inTagen = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return isoDay(d); };
const zeile = (ablaufAm) => renderToStaticMarkup(h(SchulungGueltig, { s: { ablaufAm }, tag }));
describe("Gültig bis", () => {
  it("das Feld steht im Formular und zeigt den gespeicherten Tag", () => {
    const html = renderToStaticMarkup(h(SchulungOrtFeld, { form: { ablaufAm: "2027-12-23T00:00:00Z" }, setForm: () => {} }));
    expect(html).toContain("Gültig bis (optional)"); expect(html).toContain('value="2027-12-23"');
  });
  it("ohne Datum : nichts in der Liste und keine Absage beim Speichern", () => {
    expect(zeile("")).toBe(""); expect(zeile(null)).toBe(""); expect(schulungFehler({ thema: "Probe", von: "2026-12-23" })).toBe(null); expect(schulungFehler({ thema: "Probe", von: "2026-12-23", ablaufAm: "" })).toBe(null);
  });
  it("gültig, bald und abgelaufen : orange statt rot, denn der Plan sperrt dafür nicht", () => {
    expect(zeile(inTagen(200))).toContain("gültig bis"); expect(zeile(inTagen(200))).not.toContain("orange");
    expect(zeile(inTagen(5))).toContain("orange"); expect(zeile(inTagen(-1))).toContain("abgelaufen seit"); expect(zeile(inTagen(-1))).not.toContain("rot");
  });
  it("ein Ablauf vor dem Kurstag wird auch bei einer neuen Schulung (von) genannt", () => {
    expect(schulungFehler({ thema: "Probe", von: "2026-12-23", ablaufAm: "2026-12-22" })).toBe("Ablaufdatum liegt vor dem Kursdatum");
    expect(schulungFehler({ thema: "Probe", von: "2026-12-23", datum: "2027-01-10", ablaufAm: "2026-12-30" })).toBe(null);
  });
});
