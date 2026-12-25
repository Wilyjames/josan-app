// MA-1 (25.12.2026) : die Zeit, wie man sie sagt (S1 zeitSpanne1224.js und zeitStueck1225.js zusammen). Heute ist Mittwoch, 16.12.2026. Links der Satz, rechts der Tag, der Monat oder « von bis ».
import { it, expect } from "vitest"; import { zeitLesen, nameFinden } from "../erkennen.js";
const J = new Date("2026-12-16T10:00:00+01:00"), wann = (q, j = J) => { const z = zeitLesen(q, j); return z.genannt === "tag" ? z.tag : z.genannt === "monat" ? z.monat : z.genannt === "woche" ? `KW ${z.woche.kw}` : z.genannt === "spanne" ? `${z.spanne.von} ${z.spanne.bis}` : null; };
const T = {
  "am montag": "2026-12-21", "letzten montag": "2026-12-14", "wer war am montag da": "2026-12-14", "vorgestern": "2026-12-14", "in 3 tagen": "2026-12-19", "vor zwei wochen": "KW 49", "samstag in einer woche": "2026-12-26", "am 24.": "2026-12-24", "wer war am 10. da": "2026-12-10", "am dritten januar": "2027-01-03", "vertrag bis 31.12.": "2026-12-16 2026-12-31",
  "seit montag": "2026-12-14 2026-12-16", "seit dem 3. november": "2026-11-03 2026-12-16", "seit letzter woche": "2026-12-07 2026-12-16", "seit letztem monat": "2026-11-01 2026-12-16", "seit november": "2026-11-01 2026-12-16", "seit anfang des jahres": "2026-01-01 2026-12-16",
  "bis freitag": "2026-12-16 2026-12-18", "bis zum 5. januar": "2026-12-16 2027-01-05", "bis ende januar": "2026-12-16 2027-01-31", "bis ende des monats": "2026-12-16 2026-12-31",
  "von montag bis mittwoch": "2026-12-21 2026-12-23", "von freitag bis montag": "2026-12-18 2026-12-21", "von montag bis freitag nächste woche": "2026-12-21 2026-12-25", "wer hat von montag bis freitag gearbeitet": "2026-12-07 2026-12-11", "montag und dienstag": "2026-12-21 2026-12-22", "vom 21.12. bis 28.12.": "2026-12-21 2026-12-28", "vom 28.12. bis 4.1.": "2026-12-28 2027-01-04", "21.-28.12.": "2026-12-21 2026-12-28", "vom 28. bis 31. dezember": "2026-12-28 2026-12-31", "kw 51 und 52": "2026-12-14 2026-12-27",
  "die nächsten 14 tage": "2026-12-16 2026-12-30", "in den letzten drei monaten": "2026-09-16 2026-12-16", "die kommenden drei wochen": "2026-12-16 2027-01-06", "oktober bis dezember": "2026-10-01 2026-12-31", "von november bis januar": "2026-11-01 2027-01-31",
  "anfang januar": "2027-01-01 2027-01-10", "ende november": "2026-11-21 2026-11-30", "november letztes jahr": "2025-11", "letzten dezember": "2025-12", "im januar": "2027-01", "im november": "2026-11", "im oktober und november": "2026-10-01 2026-11-30", "nächste woche": "KW 52", "kw 3": "KW 3",
  "in der weihnachtswoche": "2026-12-21 2026-12-27", "zwischen den jahren": "2026-12-27 2026-12-31", "über weihnachten": "2026-12-25 2026-12-26", "wer ist krank": null, "die ersten 3 gleise": null, "haus 3.": null,
};
it("jede Redeweise trifft ihren Tag oder ihren Zeitraum", () => { expect(Object.fromEntries(Object.keys(T).map((q) => [q, wann(q)]))).toEqual(T); });
it("über den Jahreswechsel und am 31. eines Monats", () => {
  const n = new Date("2027-01-02T10:00:00+01:00"); expect(["seit dezember", "in den letzten 2 monaten", "am 31.", "seit letztem monat"].map((q) => wann(q, n))).toEqual(["2026-12-01 2027-01-02", "2026-11-02 2027-01-02", "2027-01-31", "2026-12-01 2027-01-02"]);
  expect(wann("in den letzten 1 monaten", new Date("2026-03-31T10:00:00+02:00"))).toBe("2026-02-28 2026-03-31"); expect(wann("am 31.", new Date("2026-02-10T10:00:00+01:00"))).toBe("2026-03-31");
});
it("die gesprochenen Regeln lesen jedes Zeitstück, und es ist nie ein Name", async () => {
  const { schriftlich } = await import("../../../gesprochen.js"), W = { baustellen: ["Bahnhof Muster"], personen: ["Max Muster"] };
  for (const [q, r, soll] of [["wer hat bis ende januar urlaub", "verwaltung", "⇢plan-f8 urlaub bis ende januar"], ["wer hat vom 21.12. bis 28.12. urlaub", "verwaltung", "⇢plan-f8 urlaub vom 21.12. bis 28.12."], ["sind über die feiertage alle schichten besetzt", "einsatzleiter", "⇢plan-f6 über die feiertage"], ["welche schichten sind bis ende des monats offen", "einsatzleiter", "⇢plan-f6 bis ende des monats"]]) expect([q, schriftlich(q, W, r).replace(/\s+/g, " ").trim()]).toEqual([q, soll]);
});
it("« bis » und « mit » sind nie der Name eines Artikels", () => {
  const L = ["Jacke bis XXL", "Koffer mit Rollen", "Helm"], n = (q) => nameFinden(q.split(" "), L);
  expect(n("wer hat bis ende januar urlaub")).toBe(null); expect(n("wer ist mit dem bus unterwegs")).toBe(null);
  expect(n("wo liegt der koffer").wert).toBe("Koffer mit Rollen");
});
