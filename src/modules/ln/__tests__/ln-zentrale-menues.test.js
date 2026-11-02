// 02.11.2026 · LN-Zentrale — die vier Menüs (arZentrale.js), rein.
import { describe, it, expect } from "vitest";
import { boxArt, lnZentrale, lnZentraleStart, boxStandChip } from "../arZentrale.js";

const box = (key, lnStatus, extra = {}) => ({ key, title: extra.title || key, nachweisPflichtig: true, lnStatus,
  needsLn: !["akzeptiert", "abgeleitet", "unterschrieben"].includes(lnStatus), bestaetigt: false,
  tage: [{ key: `${key}|0`, d: 0, lnStatus }], kunde: "Infrago", anr: "A1", sakra: "Artem", team: [], ...extra });

const lnState = {
  "Ludwigsburg|0": { st: "hochgeladen", quelle: "mitarbeiter", fileId: "f1", fname: "Dokument.pdf", wer: "Artem", ts: "2026-10-31T16:14:00Z" },
  "Balingen|0": { st: "geprueft", quelle: "ln_manager", fileId: "f2", fname: "LN.pdf", ts: "2026-10-30T10:00:00Z" },
  "Zanzibar|0": { st: "abgelehnt", quelle: "sakra", fileId: "f3", fname: "x.pdf" },
};
const boxen = [
  box("Ludwigsburg", "eingereicht"),
  box("Balingen", "akzeptiert", { bestaetigt: true }),
  box("Zanzibar", "abgelehnt"),
  box("Ansbach", "abgeleitet", { dokument: { id: "d1", version: 1 } }),
  box("Kitzingen", "angefordert"),
  { ...box("Ohne", "angefordert"), nachweisPflichtig: false },
];

describe("LN-Zentrale — Menüs", () => {
  const z = lnZentrale(boxen, lnState, {});
  it("Ausgabe : alle, App, Papier, noch draußen", () => {
    expect([z.zahlen["ausgabe-alle"], z.zahlen["ausgabe-app"], z.zahlen["ausgabe-papier"], z.zahlen["ausgabe-draussen"]]).toEqual([5, 1, 4, 1]);
  });
  it("Eingang : alle, neu, vom Mitarbeiter", () => {
    expect([z.zahlen["eingang-alle"], z.zahlen["eingang-neu"], z.zahlen["eingang-ma"]]).toEqual([3, 1, 1]);
  });
  it("Bearbeitung : zu prüfen, angenommen, abgelehnt", () => {
    expect([z.zahlen["bearb-pruefen"], z.zahlen["bearb-angenommen"], z.zahlen["bearb-abgelehnt"]]).toEqual([1, 1, 1]);
  });
  it("Zuordnung : offen (Upload ohne Zeitraum), zugeordnet", () => {
    expect([z.zahlen["zuord-offen"], z.zahlen["zuord-fertig"]]).toEqual([2, 1]);
  });
  it("der Start zeigt, was Arbeit verlangt", () => {
    expect(lnZentraleStart(z.zahlen)).toBe("eingang-neu");
    expect(lnZentraleStart({})).toBe("ausgabe-alle");
  });
  it("Teil, Baustelle und Suche filtern", () => {
    expect(lnZentrale(boxen, lnState, { teil: "bearb-abgelehnt" }).eintraege.map((x) => x.box.key)).toEqual(["Zanzibar"]);
    expect(lnZentrale(boxen, lnState, { baustelle: "Balingen" }).zahlen["ausgabe-alle"]).toBe(1);
    expect(lnZentrale(boxen, lnState, { suche: "artem" }).zahlen["ausgabe-alle"]).toBe(5);
  });
  it("die Dateien der Box, die neueste zuerst, mit Quelle", () => {
    const a = boxArt(boxen[0], lnState);
    expect(a.einreichungen[0]).toMatchObject({ fileId: "f1", quelle: "mitarbeiter" });
    expect(boxStandChip(boxen[0], a).text).toBe("zu prüfen");
  });
});
