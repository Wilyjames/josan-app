import { describe, it, expect } from "vitest";
import { zeitleiste, zlPlatz, zlMarken, zlTage, zlWann } from "../zeitleiste1226.js";
import { berlinMinuten, berlinTeile } from "../../../v2/kern/zeit.js";
const J = berlinMinuten("2026-12-22", "14:03"), um = (t, z) => berlinMinuten(t, z), s = (t, a, b, x = {}) => ({ von: um(t, a), bis: um(t, b), was: "Baustelle A", ...x });
describe("Zeitleiste jetzt → 24 Std. → 7 Tage", () => {
  it("linke Hälfte 24 Stunden, rechte Hälfte die Tage danach, nichts ragt hinaus", () => {
    expect([zlPlatz(J - 500, J), zlPlatz(J, J), zlPlatz(J + 720, J), zlPlatz(J + 1440, J), zlPlatz(J + 4 * 1440, J), zlPlatz(J + 10080, J), zlPlatz(J + 99999, J)]).toEqual([0, 0, 0.25, 0.5, 0.75, 1, 1]);
  });
  it("was schon vorbei ist oder nach sieben Tagen kommt, steht nicht da ; was läuft, steht bei jetzt", () => {
    const z = zeitleiste({ jetzt: J, gefahr: [s("2026-12-22", "06:00", "14:00"), s("2026-12-22", "06:00", "14:30"), s("2026-12-29", "15:00", "20:00"), s("2026-12-29", "13:00", "20:00")] });
    expect(z.schichten).toBe(2); expect(z.punkte[0]).toMatchObject({ x: 0, n: 1, laeuft: 1 }); expect(z.punkte[0].titel).toBe("Baustelle A, läuft schon, bis 14:30 Uhr");
  });
  it("jede Sache steht genau einmal, auch wenn die Leiste schmal ist", () => {
    const g = Array.from({ length: 26 }, (_, i) => ({ von: J + i * 400, bis: J + i * 400 + 480, was: "B" + i })), f = [{ tag: "2026-12-22", was: "F1" }, { tag: "2026-12-29", was: "F2" }, { tag: "2026-12-30", was: "F3" }];
    for (const [abstand, knick] of [[0.02, 0.5], [0.05, 0.5], [0.14, 0.34], [1, 0.34]]) { const z = zeitleiste({ jetzt: J, gefahr: g, fristen: f, abstand, knick }); expect(z.punkte.reduce((n, p) => n + p.n, 0)).toBe(z.schichten + z.fristen); expect(z.fristen).toBe(2); z.punkte.forEach((p, i) => { if (i) expect(p.x).toBeGreaterThan(z.punkte[i - 1].x); if (i && !p.t) expect(p.x - z.punkte[i - 1].x).toBeGreaterThanOrEqual(abstand - 1e-9); expect(p.n).toBe(p.l.length); }); }
  });
  it("eine Frist hat nur ihren Tag, nie eine Uhrzeit ; eine alte steht heute und heißt vorbei", () => {
    const z = zeitleiste({ jetzt: J, fristen: [{ tag: "2026-12-20", was: "alt" }, { tag: "2026-12-22", was: "heute fällig" }, { tag: "2026-12-25", was: "Schein" }, { tag: "", was: "ohne Tag" }] });
    expect(z.alle.map((q) => q.wann)).toEqual(["seit So 20.12. vorbei", "heute", "Fr 25.12."]); expect(z.alle.some((q) => /\d\d:\d\d/.test(q.wann))).toBe(false); expect(z.alle[0].x).toBe(z.alle[1].x);
  });
  it("der Satz : Zahl, was läuft, die nächste", () => {
    const z = zeitleiste({ jetzt: J, gefahr: [s("2026-12-22", "06:00", "14:30"), s("2026-12-22", "22:00", "23:00"), s("2026-12-23", "06:00", "14:00")], fristen: [{ tag: "2026-12-23", was: "x" }] });
    expect([z.satz, z.dazu, z.ton]).toEqual(["3 Schichten in Gefahr", "1 läuft, nächste um 22:00 Uhr", "rot"]); expect(z.tag).toEqual({ schichten: 3, fristen: 1 }); expect(z.kurz).toEqual({ satz: "Nächste 7 Tage", dazu: "3 Schichten, 1 Frist in 24 Std." });
  });
  it("nicht gelesen, wird gerechnet und nichts sind drei Dinge", () => {
    expect([zeitleiste({ jetzt: J, gelesen: false }).kurz, zeitleiste({ jetzt: J }).kurz, zeitleiste({ jetzt: J, fristen: [{ tag: "2026-12-28", was: "x" }] }).kurz.dazu]).toEqual([null, null, "In 24 Std. nichts"]);
    expect(zeitleiste({ jetzt: J, gelesen: false })).toMatchObject({ satz: "Wochenplan nicht gelesen", ton: "frage" }); expect(zeitleiste({ jetzt: J, rechnet: true }).satz).toBe("Wird gerechnet …");
    expect(zeitleiste({ jetzt: J })).toMatchObject({ satz: "Keine Schicht in Gefahr", dazu: "Auch keine Frist in 7 Tagen", ton: "gut" }); expect(zeitleiste({ jetzt: J, fristenGelesen: false })).toMatchObject({ dazu: "Fristen nicht gelesen", ton: "gelb" });
  });
  it("mehrere in einem Zeichen : Zahl je Art und die Tage dazu", () => {
    const z = zeitleiste({ jetzt: J, abstand: 0.3, gefahr: [s("2026-12-22", "22:00", "23:00"), s("2026-12-23", "06:00", "14:00"), s("2026-12-25", "06:00", "14:00"), s("2026-12-25", "22:00", "23:00")], fristen: [{ tag: "2026-12-23", was: "y" }, { tag: "2026-12-25", was: "x" }] });
    expect(z.punkte.map((p) => p.titel)).toEqual(["2 Schichten in Gefahr und 1 Frist, heute und morgen", "2 Schichten in Gefahr und 1 Frist, Fr 25.12."]); expect(z.punkte[1].x).toBeCloseTo(z.marken.find((m) => m.lang === "Fr 25.12.").x, 9);
  });
  it("laufen alle schon, sagt der Titel es ; sonst heißt es heute", () => {
    const l = [s("2026-12-22", "06:00", "14:30"), s("2026-12-21", "22:00", "23:30"), s("2026-12-22", "09:00", "18:00")];
    expect(zeitleiste({ jetzt: J, gefahr: l }).punkte[0].titel).toBe("2 Schichten in Gefahr, laufen schon");
    expect(zeitleiste({ jetzt: J, abstand: 0.3, gefahr: [...l, s("2026-12-22", "18:00", "20:00")] }).punkte[0].titel).toBe("3 Schichten in Gefahr, heute");
  });
  it("der Rest von morgen liegt nicht auf dem letzten Zeichen der 24 Stunden, der Tag danach bleibt für sich", () => {
    const z = zeitleiste({ jetzt: J, abstand: 0.06, gefahr: [s("2026-12-23", "14:00", "22:00"), s("2026-12-23", "22:00", "23:00"), s("2026-12-24", "06:00", "14:00")] });
    expect(z.punkte.map((p) => [p.n, p.titel.split(", ").pop()])).toEqual([[2, "morgen"], [1, "06:00 Uhr"]]);
  });
  it("Beschriftung : aufsteigend, jetzt vorn, Uhrzeit auch bei der Zeitumstellung richtig", () => {
    for (const j of [J, um("2026-03-28", "20:00"), um("2026-10-24", "23:50"), um("2026-12-31", "00:00")]) { const m = zlMarken(j); expect(m[0].t).toBe("Jetzt"); m.forEach((q, i) => i && expect(q.x).toBeGreaterThan(m[i - 1].x)); expect(m[m.length - 1].x).toBeLessThanOrEqual(1); for (const q of m) if (q.um) expect(berlinTeile(q.um).uhr).toMatch(/^(00|06|12|18):00$/); }
    expect(zlMarken(J).filter((q) => q.art === "tag").map((q) => q.t)).toEqual(["Do", "Fr", "Sa", "So", "Mo", "Di"]);
  });
  it("wann : morgen, Wochentag", () => { expect(zlWann({ art: "schicht", von: um("2026-12-23", "06:00") }, J)).toBe("morgen, 06:00 Uhr"); expect(zlWann({ art: "schicht", von: um("2026-12-26", "06:00") }, J)).toBe("Sa 26.12., 06:00 Uhr"); });
  it("Telefon : ein Zeichen je Tag, genau über seinem Tag ; keine Sache geht verloren", () => {
    for (const j of [J, um("2026-03-28", "20:00"), um("2026-10-24", "23:50"), um("2026-12-31", "00:00")]) {
      const h = [-3, 0, 5, 20, 26, 50, 100, 150, 166].map((n) => ({ von: j + n * 60, bis: j + n * 60 + 480, was: "x" })), z = zeitleiste({ jetzt: j, gefahr: h, fristen: [{ tag: "2020-01-01", was: "alt" }], jeTag: true });
      expect(z.punkte.reduce((n, p) => n + p.n, 0)).toBe(z.schichten + z.fristen); expect(z.schichten).toBe(9); expect(z.punkte[0].fristen).toBe(1);
      const m = zlTage(j); expect(m.map((q) => q.x)).toEqual([0, 1, 2, 3, 4, 5, 6, 7].map((d) => d / 7)); expect(new Set(m.map((q) => q.tag)).size).toBe(8); expect(m[0].t).toBe("Heute");
      const letzter = zeitleiste({ jetzt: j, gefahr: [{ von: um(m[7].tag, "22:00"), was: "x" }], jeTag: true }); expect(letzter.punkte.map((p) => p.t)).toEqual([m[7].tag]);
      for (const p of z.punkte) { const w = p.l.map((q) => q.art); expect(w).toEqual([...w].sort((a, b) => (a === b ? 0 : a === "schicht" ? -1 : 1))); }
      for (const p of z.punkte) expect(m.find((q) => q.x === p.x).tag).toBe(p.t); expect(z.marken).toEqual(m);
    }
  });
});
