// 25.12.2026 (ordre du Chef : « changer les dates pour voir les changements dans chaque module ») — Controlling, Finanzen, Wirtschaft, Berichte, Tankbelege : die gewählte Zeit ändert die Liste ; der Ausgang ändert nichts.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { kopfZeitVon, kopfFinanzen, kostenInZeit, wocheInZeit } from "../../modules/statistik/kopfZeit1225.js";
import { berichteEingang, berichtZeiten } from "../../modules/koordination/logic.js";
import KopfWocheFilter from "../../modules/kraftstoff/components/KopfWocheFilter.jsx";
import KopfWocheSatz from "../../modules/kraftstoff/components/KopfWocheSatz.jsx";
import FinanzenZeit from "../../modules/statistik/components/FinanzenZeit.jsx";
import { berlinTag, isoDay, revDate } from "../../lib/dates.js";

const JETZT = new Date("2026-12-25T10:00:00Z");
const KOSTEN = [
  { id: "a", betrag: 10, datum: "2026-11-10" }, { id: "b", betrag: 20, datum: "2026-12-10" }, { id: "alt", betrag: 5, datum: "2025-03-01" },
  { id: "miete", betrag: 30, datum: "2026-10-01", rhythmus: "monatlich", guelltigBis: "2026-11-30" }, { id: "ohne", betrag: 1, datum: "" },
];
const ids = (l) => l.map((x) => x.id);
const zeig = (kopf, liste = KOSTEN) => { let s; const html = renderToStaticMarkup(<KopfWocheFilter kopf={kopf} liste={liste}>{(x) => { s = x; return null; }}</KopfWocheFilter>); return { ids: ids(s), html }; };

describe("Controlling : die Periode oben ändert die Liste", () => {
  it("das laufende Jahr filtert nichts und sagt nichts", () => {
    expect(zeig(kopfZeitVon("jahr", JETZT, { jetzt: JETZT }))).toEqual({ ids: ids(KOSTEN), html: "" });
  });
  it("November : was im November zählt, die monatliche Miete auch, und was kein Datum hat ; ein Knopf gibt alles zurück", () => {
    const n = zeig(kopfZeitVon("monat", "2026-11-15", { jetzt: JETZT }));
    expect(n.ids).toEqual(["a", "miete", "ohne"]); expect(n.html).toContain("November 2026: 3 von 5"); expect(n.html).toContain("Alle Monate zeigen");
  });
  it("der laufende Monat ist eine Wahl : Dezember zeigt Dezember, die Miete ist zu Ende", () => {
    expect(zeig(kopfZeitVon("monat", JETZT, { jetzt: JETZT })).ids).toEqual(["b", "ohne"]);
  });
  it("jede Periode : Tag, Woche, Quartal, das Jahr davor", () => {
    expect(kostenInZeit(KOSTEN[1], "tag", "2026-12-10")).toBe(true); expect(kostenInZeit(KOSTEN[1], "tag", "2026-12-11")).toBe(false);
    expect(kostenInZeit(KOSTEN[1], "woche", "2026-12-08")).toBe(true); expect(kostenInZeit(KOSTEN[1], "woche", "2026-12-16")).toBe(false);
    expect(kostenInZeit(KOSTEN[0], "quartal", "2026-12-25")).toBe(true); expect(zeig(kopfZeitVon("jahr", "2025-06-01", { jetzt: JETZT })).ids).toEqual(["alt", "ohne"]);
  });
});

describe("Finanzen : Woche oder Monat", () => {
  it("der laufende Monat und die laufende Woche : wie vorher ; ein anderer : die Zeile mit seinen Zahlen", () => {
    const k = (p) => kopfFinanzen({ titel: "x", gehoert: () => true, jetzt: JETZT, ...p });
    expect(k({ mode: "monat", selM: "2026-12" }).andere).toBe(false); expect(k({ mode: "woche", montag: "2026-12-21" }).andere).toBe(false);
    expect(k({ mode: "monat", selM: "2026-11" }).andere).toBe(true); expect(k({ mode: "woche", montag: "2026-12-14" }).andere).toBe(true);
    expect(k({ mode: "monat", selM: "" })).toBe(null); expect(k({ mode: "woche", montag: "" })).toBe(null);
    expect(renderToStaticMarkup(<FinanzenZeit kopf={k({ mode: "monat", selM: "2026-12" })} std={8} ein={5} />)).toBe("");
    const h = renderToStaticMarkup(<FinanzenZeit kopf={k({ mode: "monat", selM: "2026-11", titel: "November 2026" })} std={8} ein={5} />);
    expect(h).toContain("November 2026"); expect(h).toContain("8"); expect(h).toContain("5,00");
  });
});

describe("Wirtschaft : die Woche der Schichten folgt der Wahl oben", () => {
  const W = ["2026-11-23", "2026-11-30", "2026-12-21"].map((t) => ({ monday: t }));
  it("die Woche der Wahl ; im Monat die laufende Woche, wenn sie dazugehört, sonst die letzte ; ohne geladene Woche -1", () => {
    expect(wocheInZeit(W, { periode: "woche", anker: "2026-12-02" }, 2)).toBe(1);
    expect(wocheInZeit(W, { periode: "monat", anker: "2026-11-10" }, 2)).toBe(1); expect(wocheInZeit(W, { periode: "monat", anker: "2026-11-10" }, 0)).toBe(0);
    expect(wocheInZeit(W, { periode: "jahr", anker: "2026-05-01" }, 2)).toBe(2); expect(wocheInZeit(W, { periode: "woche", anker: "2026-01-07" }, 2)).toBe(-1); expect(wocheInZeit([], { periode: "jahr", anker: "2026-05-01" }, 0)).toBe(-1);
  });
});

describe("Berichte : Woche oder Monat wählen", () => {
  const B = [{ id: "1", datum: "2026-12-22" }, { id: "2", datum: "2026-12-15" }, { id: "3", datum: "2026-11-03" }, { id: "4", createdAt: "2026-11-01T23:30:00Z" }];
  it("die Liste der Zeiten kommt aus den Berichten, das Neueste zuerst ; die Wahl filtert, leer zeigt alles", () => {
    const z = berichtZeiten(B); expect(z.monate.map((x) => x.wert)).toEqual(["monat:2026-12", "monat:2026-11"]); expect(z.wochen.map((x) => x.wert)).toEqual(["woche:2026-W52", "woche:2026-W51", "woche:2026-W45"]);
    expect(ids(berichteEingang(B, { zeit: "monat:2026-12" }))).toEqual(["1", "2"]); expect(ids(berichteEingang(B, { zeit: "woche:2026-W45" })).sort()).toEqual(["3", "4"]);
    expect(berichteEingang(B, {})).toHaveLength(4); expect(berichtZeiten(null)).toEqual({ wochen: [], monate: [] });
  });
});

describe("ein Schirm ohne eigene Woche sagt es", () => {
  it("nur wenn oben eine andere Woche steht, mit dem Weg zurück", () => {
    const heute = revDate(berlinTag(new Date())), mo = (n) => isoDay(new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() - ((heute.getDay() + 6) % 7) - n, 12));
    expect(renderToStaticMarkup(<KopfWocheSatz week={{ monday: mo(0) }} satz="zeigt {kw}." />)).toBe("");
    const h = renderToStaticMarkup(<KopfWocheSatz week={{ monday: mo(14) }} satz="zeigt {kw}." zurueck={() => {}} />); expect(h).toMatch(/zeigt KW \d+\./); expect(h).toContain("Zur laufenden Woche");
    expect(renderToStaticMarkup(<KopfWocheSatz week={{ monday: mo(14) }} satz="zeigt {kw}." />)).not.toContain("button");
  });
});
