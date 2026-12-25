// ZWILLING-SMART-2 (25.12.2026) · « Mitfahren » steht nur auf der Fahrt von Hand, die zugleich eine Fahrgemeinschaft ist. Erfundene Welt.
import { expect, it } from "vitest";
import { fahrtRegel } from "../fahrtRegel1223.js";
const T = "2026-12-27", FG = (m, status = "Bestätigt") => ({ id: "f1", datum: T, baustelle: "Musterstadt", status, fahrer: { maId: "a", name: "Ada" }, mitfahrer: m.map((maId) => ({ maId })) }), regel = (fg, hand) => fahrtRegel({ fahrgemeinschaften: fg, fahrten: hand }), wo = { baustelle: "Musterstadt" };
it("wer nur auf der Fahrt von Hand mitfährt, hat eine Fahrt ; sonst niemand mehr", () => {
  const r = regel([FG(["b"])], [FG(["b", "c"])]); expect(["a", "b", "c", "d"].map((m) => r(m, T, wo))).toEqual(["fahrt", "fahrt", "fahrt", null]); expect(r("c", T, { baustelle: "Neustadt" })).toBe("pruefen"); expect(r("c", "2026-12-28", wo)).toBe(null);
});
it("die Fahrgemeinschaft ist nicht bestätigt : auch der Neue hat noch keine Fahrt", () => { for (const s of ["Vorgeschlagen", "Abgelehnt"]) { const r = regel([FG(["b"], s)], [FG(["b", "c"], s === "Abgelehnt" ? "Abgelehnt" : "Bestätigt")]); if (s === "Vorgeschlagen") expect(r("c", T, wo)).toBe(null); } });
