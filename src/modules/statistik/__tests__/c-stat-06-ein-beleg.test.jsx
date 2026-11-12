// ============================================================
//  c-stat 06 (11.11.2026) — P038-5 (parcours 038, routé par M1.r16a) : À L'ÉCRAN
//  WIRTSCHAFT, LE SCHALTER DE LA HERKUNFT D'UNE STUFE DISAIT « ▸ 1 Belege ».
//  `StufenKarte` (Wirtschaft.jsx) écrivait `{teile.length} {tt("Belege")}` quel
//  que soit le nombre. Un seul justificatif se dit « 1 Beleg ».
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { StufenKarte } from "../components/Wirtschaft.jsx";
import { betragPosten, betragSumme } from "../wirtschaft.js";

const summe = (n) => betragSumme(Array.from({ length: n }, (_, i) => betragPosten({ wert: 100 + i, quelle: "rechnung", id: "RE-" + i, label: "Rechnung " + i })), { titel: "Fakturiert" });
const schalter = (n) => {
  const html = renderToStaticMarkup(<StufenKarte summe={summe(n)} anker="t" />);
  return html.match(/data-anker="t\.herkunft-schalter"[^>]*>([^<]*)</)[1].replace(/\s+/g, " ").trim();
};

describe("c-stat 06 · « 1 Beleg », « 2 Belege »", () => {
  it("un justificatif : « ▸ 1 Beleg »", () => { expect(schalter(1)).toBe("▸ 1 Beleg"); });
  it("deux et zéro : le pluriel reste", () => { expect(schalter(2)).toBe("▸ 2 Belege"); expect(schalter(0)).toBe("▸ 0 Belege"); });
});
