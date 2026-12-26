// 26.12.2026 · A4 : im Telefon (390) steht « Zuordnen » gleich neben dem Namen, ohne zu gleiten ; am Rechner bleibt die Spalte am Ende.
// Jede Zeile behält so viele Zellen wie der Kopf, auch ohne Vorschlag : sonst rutschte die Baustelle unter « Vorschlag ».
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

// Der Server kennt keine Breite (useSyncExternalStore gibt dort false) : hier stellt der Test sie, mit derselben Grenze wie das Blatt (620 px).
const bild = vi.hoisted(() => ({ breite: 1440 }));
vi.mock("../../modules/gemeinsam/gleitTabelle1226.js", async (echt) => ({ ...(await echt()), useGleitSchmal: () => bild.breite <= 620 }));
import FahrzeugBedarf from "../../modules/fuhrpark/components/FahrzeugBedarf.jsx";

const NAMEN = ["Anna", "Bert", "Cleo", "Dora", "Emil", "Fred"], wer = (n) => ({ id: `ma-${n[0].toLowerCase()}`, name: `${n} Probe` });
const woche = (leute) => ({ tag: "KW46-2026", monday: "2026-11-09", blocks: [{ titles: ["BS-Ost", "", "", "", "", "", ""], days: [{ uhrzeit: "07:00-16:00" }, {}, {}, {}, {}, {}, {}],
  pers: leute.map((n) => ({ perDay: [{ gemeldet: wer(n).name, maId: wer(n).id, auto: "x" }, {}, {}, {}, {}, {}, {}] })) }] });
const wagen = (id, nr) => ({ id, kennzeichen: `XX-UE ${nr}`, sitze: 5, tuevBis: "2027-06-01", status: "verfuegbar" });
const fp = { geladen: true, fahrzeuge: [wagen("f1", 1), wagen("f3", 3)], zuordnungen: [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "ma-a", von: "2026-11-01", bis: null }],
  fuehrerscheine: Object.fromEntries(NAMEN.map((n, i) => [wer(n).id, { nummer: `B-${i}`, gueltigBis: "2031-01-01" }])), zuordnenPeriode: async () => ({}) };

const text = (h) => h.replace(/<[^>]+>/g, "").trim();
const malen = (breite, leute = NAMEN) => {
  bild.breite = breite;
  const h = renderToStaticMarkup(<FahrzeugBedarf fp={fp} data={{ weeks: [woche(leute)] }} mitarbeiter={leute.map(wer)} heute={new Date("2026-11-11T10:00:00Z")} />);
  const t = h.split("<table").find((x) => /<tr[^>]*data-ma=/.test(x));
  return { kopf: [...t.matchAll(/<th[ >][^]*?<\/th>/g)].map((x) => text(x[0])),
    zeilen: [...t.matchAll(/<tr([^>]*data-ma=[^>]*)>([^]*?)<\/tr>/g)].map((x) => ({ ma: /data-ma="([^"]+)"/.exec(x[1])[1], offen: /data-status="offen"/.test(x[1]), zellen: [...x[2].matchAll(/<td[ >][^]*?<\/td>/g)].map((y) => y[0]) })) };
};
const knopfSpalte = (z) => z.zellen.findIndex((c) => /Zuordnen<\/button>/.test(c));

describe("Fahrzeugbedarf : « Zuordnen » am Telefon", () => {
  it("390, sechs Zeilen : zweite Spalte, bei jedem mit Vorschlag", () => {
    const { kopf, zeilen } = malen(390);
    expect(kopf.slice(0, 3)).toEqual(["Mitarbeiter", "Vorschlag", "Baustelle"]); expect(kopf.filter((x) => x === "Vorschlag")).toHaveLength(1);
    expect(zeilen).toHaveLength(6);
    const offen = zeilen.filter((z) => z.offen); expect(offen.length).toBeGreaterThan(0);
    for (const z of offen) expect(knopfSpalte(z)).toBe(1);
  });
  it("390 : ohne Vorschlag steht ein Strich, keine Zeile verliert eine Zelle", () => {
    const { kopf, zeilen } = malen(390);
    for (const z of zeilen) { expect(z.zellen).toHaveLength(kopf.length); expect(text(z.zellen[1])).not.toBe(""); expect(text(z.zellen[2])).toContain("BS-Ost"); }
    expect(text(zeilen.find((z) => z.ma === "ma-a").zellen[1])).toBe("—");
  });
  it("1440 : wie immer, der Vorschlag ist die letzte Spalte", () => {
    const { kopf, zeilen } = malen(1440);
    expect(kopf.at(-1)).toBe("Vorschlag"); expect(kopf[1]).toBe("Baustelle");
    for (const z of zeilen.filter((x) => x.offen)) expect(knopfSpalte(z)).toBe(kopf.length - 1);
  });
  it("390, zwei Zeilen : Karten, die Reihenfolge bleibt", () => {
    const { kopf } = malen(390, NAMEN.slice(0, 2));
    expect(kopf.at(-1)).toBe("Vorschlag");
  });
});
