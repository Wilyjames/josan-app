// ============================================================
//  EXT-05b · 28.10.2026 — DIE GUTSCHRIFT MINDERT DEN ERLÖS, NIE ZWEIMAL.
//
//  Inhaber-Entscheid vom 28.10.2026 (Koordinator, PR #6) : « Eine Gutschrift
//  (negativer Betrag), die einer Ursprungsrechnung oder einer Baustelle
//  zugeordnet ist, mindert deren Erlös. Ausnahme : Sie ist schon im
//  eingegangenen Betrag abgezogen. Es darf keine doppelte Minderung geben,
//  die Erkennung muss belegt sein. »
//
//  VORHER (gemessen) : `lib/geld.js#buildGeld` übersprang jede Zeile mit
//  `eingNetto <= 0` — eine Gutschrift minderte nie etwas. Schlimmer : eine
//  Gutschrift, die das Register mit POSITIVEM Betrag und Status
//  « Gutschrift » führt, zählte als ERLÖS.
//
//  DIE REGEL (Erkennung) : der Erlös ist Geld, das eingegangen ist
//  (`eingNetto`). Fehlt an der Ursprungsrechnung schon Geld (netto −
//  eingegangen), erklärt dieser Fehlbetrag die Gutschrift zuerst — so weit
//  er reicht, ist sie « schon abgezogen ». Nur der Rest mindert. Für jede
//  Ursprungsrechnung gilt damit : Erlös = min(eingegangen, netto − Gutschriften),
//  nie unter null. Die Minderung landet dort, wo der Erlös der
//  Ursprungsrechnung landet (dieselben Einsätze, pro rata).
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { mitStandardStammdaten } from "../../../lib/stammdaten.js";
import { buildGeld } from "../../../lib/geld.js";
import { istGutschrift, gutschriftBezug } from "../rechnung.js";

const TAG = "21.09-27.09.26";
const MONTAG = new Date(2026, 8, 21);

/** Zwei Baustellen : « Mannheim Hbf » (A-1, Mo + Di) und « Worms Bf » (A-2, Mo). */
function daten() {
  const kasten = (titel, anr, tage) => {
    const b = emptyBlock();
    b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
    tage.forEach((d) => {
      b.titles[d] = titel;
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr };
      b.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: "Anna Weber", abgerechnet: "", auto: "" };
    });
    return b;
  };
  return {
    stammdaten: mitStandardStammdaten({ ma: [{ id: "ma-1", name: "Anna Weber", funktion: "100 SI" }] }),
    weeks: [{ tag: TAG, monday: MONTAG.toISOString(),
      blocks: [kasten("Mannheim Hbf", "A-1", [0, 1]), kasten("Worms Bf", "A-2", [0])] }],
  };
}

const RE = (nr, anr, baustelle, netto, eingNetto, extra = {}) =>
  ({ nr, anr, baustelle, netto, brutto: Math.round(netto * 119) / 100, eingNetto,
    offen: 0, status: eingNetto >= netto ? "bez." : "teilw.", ...extra });
const GS = (nr, netto, extra = {}) =>
  ({ nr, anr: "", baustelle: "", netto, brutto: Math.round(netto * 119) / 100, eingNetto: 0, offen: 0,
    status: "gutschrift", ...extra });

const geld = (rows) => buildGeld(daten(), null, { rechnreg: { stand: "x", rows } });
/** Erlös je Baustelle, auf den Cent. */
const erloes = (rows) => {
  const g = geld(rows);
  const out = {};
  g.valid.forEach((e) => { out[e.baustelle] = (out[e.baustelle] || 0) + (g.erloes[e.id] || 0); });
  Object.keys(out).forEach((k) => { out[k] = Math.round(out[k] * 100) / 100; });
  return out;
};

const RE1 = RE("RE-1", "A-1", "Mannheim Hbf", 1000, 1000);
const RE2 = RE("RE-2", "A-2", "Worms Bf", 500, 500);

describe("① die Gutschrift mindert den Erlös ihrer Ursprungsrechnung", () => {
  it("getrennt erstattet (Rechnung voll bezahlt) : 1000 − 200 = 800 — vorher 1000", () => {
    const rows = [RE1, RE2, GS("GS-1", -200, { status: "Gutschrift zu RE-1" })];
    expect(erloes(rows)).toEqual({ "Mannheim Hbf": 800, "Worms Bf": 500 });
  });

  it("die Minderung landet auf den Einsätzen der Ursprungsrechnung, pro rata (Mo/Di je 400)", () => {
    const g = geld([RE1, RE2, GS("GS-1", -200, { status: "Gutschrift zu RE-1" })]);
    const mh = g.valid.filter((e) => e.baustelle === "Mannheim Hbf").map((e) => Math.round(g.erloes[e.id] * 100) / 100);
    expect(mh).toEqual([400, 400]);
  });

  it("der Bezug über die A-Nummer (keine Nummer im Text) : 800", () => {
    expect(erloes([RE1, RE2, GS("GS-1", -200, { anr: "A-1" })])["Mannheim Hbf"]).toBe(800);
  });

  it("der Bezug über die Baustelle (weder Nummer noch A-Nummer) : Worms 450", () => {
    expect(erloes([RE1, RE2, GS("GS-2", -50, { baustelle: "worms  bf" })])).toEqual({ "Mannheim Hbf": 1000, "Worms Bf": 450 });
  });
});

describe("② keine doppelte Minderung — die Erkennung", () => {
  it("schon abgezogen : der Kunde zahlte 800 statt 1000 — der Erlös bleibt 800, nicht 600", () => {
    const rows = [RE("RE-1", "A-1", "Mannheim Hbf", 1000, 800), RE2, GS("GS-1", -200, { status: "Gutschrift zu RE-1" })];
    expect(erloes(rows)["Mannheim Hbf"]).toBe(800);
  });

  it("zur Hälfte abgezogen : bezahlt 900 → nur die fehlenden 100 mindern → 800", () => {
    const rows = [RE("RE-1", "A-1", "Mannheim Hbf", 1000, 900), RE2, GS("GS-1", -200, { status: "Gutschrift zu RE-1" })];
    expect(erloes(rows)["Mannheim Hbf"]).toBe(800);
  });

  it("zwei Gutschriften auf eine Rechnung : min(900, 1000 − 300) = 700, in jeder Reihenfolge", () => {
    const re = RE("RE-1", "A-1", "Mannheim Hbf", 1000, 900);
    const g1 = GS("GS-1", -200, { status: "Gutschrift zu RE-1" });
    const g2 = GS("GS-2", -100, { status: "Gutschrift zu RE-1" });
    expect(erloes([re, RE2, g1, g2])["Mannheim Hbf"]).toBe(700);
    expect(erloes([g2, RE2, re, g1])["Mannheim Hbf"]).toBe(700);
  });

  it("noch nichts bezahlt : der Erlös bleibt 0, nie negativ", () => {
    const rows = [RE("RE-1", "A-1", "Mannheim Hbf", 1000, 0), RE2, GS("GS-1", -200, { status: "Gutschrift zu RE-1" })];
    expect(erloes(rows)["Mannheim Hbf"]).toBe(0);
  });

  it("belegt : buildGeld nennt jede Gutschrift mit Bezug, Betrag, schon abgezogen und Minderung", () => {
    const rows = [RE("RE-1", "A-1", "Mannheim Hbf", 1000, 900), RE2, GS("GS-1", -200, { status: "Gutschrift zu RE-1" })];
    expect(geld(rows).gutschriften).toEqual([
      { nr: "GS-1", betrag: 200, bezug: ["RE-1"], schonAbgezogen: 100, minderung: 100, ohneWirkung: 0 },
    ]);
  });
});

describe("③ was vorher falsch zählte", () => {
  it("eine Gutschrift mit POSITIVEM Betrag und Status « Gutschrift » ist kein Erlös : 800, vorher 1200", () => {
    const g = GS("GS-1", 200, { eingNetto: 200, anr: "A-1" });
    expect(istGutschrift(g)).toBe(true);
    expect(erloes([RE1, RE2, g])["Mannheim Hbf"]).toBe(800);
  });

  it("und sie ist keine Forderung", () => {
    const g = GS("GS-1", 200, { eingNetto: 0, offen: 238, anr: "A-1" });
    expect(geld([RE1, RE2, g]).forderungen.map((f) => f.nr)).toEqual([]);
  });
});

describe("④ Gegenproben — was sich nicht ändert", () => {
  it("ohne Gutschrift : genau der Erlös von vorher", () => {
    expect(erloes([RE1, RE2])).toEqual({ "Mannheim Hbf": 1000, "Worms Bf": 500 });
  });

  it("storniert : Rechnung und Storno-Gutschrift fallen beide heraus, wie bisher", () => {
    const rows = [RE("RE-1", "A-1", "Mannheim Hbf", 1000, 1000, { status: "storniert" }), RE2,
      GS("GS-9", -1000, { status: "Storno-Gutschrift zu RE-1" })];
    expect(erloes(rows)).toEqual({ "Mannheim Hbf": 0, "Worms Bf": 500 });
  });

  it("der Cent : 1000,10 − 333,33 = 666,77, über zwei Tage verteilt ohne Rest", () => {
    const rows = [RE("RE-1", "A-1", "Mannheim Hbf", 1000.1, 1000.1), RE2, GS("GS-1", -333.33, { status: "Gutschrift zu RE-1" })];
    expect(erloes(rows)["Mannheim Hbf"]).toBe(666.77);
  });

  it("die Regel liegt an EINER Stelle : rechnung.js reicht die Prädikate von lib/geld.js weiter", async () => {
    const G = await import("../../../lib/geld.js");
    expect(G.istGutschrift).toBe(istGutschrift);
    expect(G.gutschriftBezug).toBe(gutschriftBezug);
  });
});
