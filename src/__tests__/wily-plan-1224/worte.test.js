// A1 24.12.2026 — die Worte der Plan-Aufträge. Heute ist Donnerstag, der 24.12.2026.
import { it, expect } from "vitest";
import { tage, uhr, schicht, funktionen } from "../../modules/assistent/voll1224/planWorte.js";
const J = new Date("2026-12-24T09:10:00+01:00"), T = (s) => { const r = tage(s, J); return r && r.iso.map((x) => x.slice(5)).join(" "); };
it("Tage", () => {
  const F = [["am Mittwoch", "12-30"], ["heut", "12-24"], ["am Donnerstag", "12-31"], ["Donnerstagnacht", "12-31"], ["Silvester nacht", "12-31"], ["Silvesternacht", "12-31"], ["am 1. Januar", "01-01"], ["mo bis mi", "12-28 12-29 12-30"], ["mo-mi", "12-28 12-29 12-30"], ["Montag und Dienstag", "12-28 12-29"], ["di und do", "12-29 12-31"],
    ["ab Montag 3 Nächte", "12-28 12-29 12-30"], ["vom 28.12. bis 30.12.", "12-28 12-29 12-30"], ["Freitag bis Montag", "12-25 12-26 12-27 12-28"], ["morgen", "12-25"], ["übermorgen", "12-26"], ["nächste Woche Mittwoch", "12-30"], ["am Wochenende", "12-26 12-27"], ["in KW 2 am Montag", "01-11"], ["heute und morgen", "12-24 12-25"], ["am Morgen", ""], ["ohne Tag", ""]];
  for (const [s, w] of F) expect(T(s), s).toBe(w); expect(tage("ab Montag", J).offen).toBe("ab"); expect(tage("nächste Woche", J).iso.length).toBe(7);
});
it("Uhrzeit, Tageszeit", () => {
  expect(uhr("mo bis mi 22 bis 6")).toEqual({ von: "22:00", bis: "06:00" }); expect(uhr("am Montag auf 6 Uhr")).toEqual({ von: "06:00" }); expect(uhr("von 7:30 bis 16 Uhr")).toEqual({ von: "07:30", bis: "16:00" }); expect(uhr("bis 18 uhr")).toEqual({ bis: "18:00" }); expect(uhr("vom 28.12. bis 30.12.")).toEqual({}); expect(uhr("am 28.12. um 6")).toEqual({ von: "06:00" });
  expect([schicht("heut nacht"), schicht("3 nächte"), schicht("Frühschicht"), schicht("am Montag")]).toEqual(["N", "N", "F", ""]);
});
it("Funktionen", () => {
  const f = (s) => funktionen(s).map((x) => `${x.anzahl}${x.gesagt ? "" : "?"} ${x.funktion}`).join(", ");
  expect(f("zwei Sicherungsposten als Bedarf")).toBe("2 100 SI"); expect(f("eine SA und zwei SI")).toBe("1 150 SA, 2 100 SI"); expect(f("noch 3 sipos")).toBe("3 100 SI"); expect(f("22 bis 6 SA")).toBe("1? 150 SA"); expect(f("2 x 150 SA")).toBe("2 150 SA");
  const d = funktionen("dario als sa in musterstadt statt als si"); expect(d.map((x) => [x.funktion, x.als, x.statt])).toEqual([["150 SA", true, false], ["100 SI", false, true]]); expect(f("Elif so bis di")).toBe(""); expect(f("so geht das")).toBe("");
});
