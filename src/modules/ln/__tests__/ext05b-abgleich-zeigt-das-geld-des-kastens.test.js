// ============================================================
//  EXT-05b · 28.10.2026 — DER ABGLEICH ZEIGT DAS GELD, DAS DER KASTEN TRÄGT.
//
//  Gemessen in EXT-05 (RENDU e5d63072f, FRAGE 3) : ein Kasten trägt EINE
//  Rechnungs-Nr. Eine zweite Teilrechnung derselben A-Nummer geht per
//  A-Nummer in den Erlös (Rentabilität 1.500,30 €), die Abgleich-Zeile zeigte
//  aber nur die zugeordnete (1.000,10 €). Seit dem Inhaber-Entscheid vom
//  28.10.2026 mindert eine Gutschrift den Erlös — auch das sah die Zeile nicht.
//  Und eine Sammelrechnung über mehrere Baustellen stand ohne ihren Anteil da.
//
//  Die Regel : die Zeile liest das Geld bei `buildGeld` (erloesQuellen) — die
//  Autorität, die auch die Statistik liest (Wortlaut 155) — statt selbst zu
//  zählen. Je Kasten : Erlös dieser Woche auf den Cent, je Rechnung, die
//  weiteren Rechnungen neben der zugeordneten, und die Gutschriften, die
//  mindern.
//
//  Dazu das LN-Dossier (dossier.js#rechnungAbgleich) : zwei Teilrechnungen,
//  die den Leistungszeitraum ZUSAMMEN decken, sind « zugeordnet », nicht
//  « teilweise » ; ihr Betrag wird auf den Cent summiert.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { mitStandardStammdaten } from "../../../lib/stammdaten.js";
import { rechnungAbgleich } from "../rechnung.js";
import { rechnungAbgleich as dossierAbgleich } from "../dossier.js";

const TAG = "21.09-27.09.26";
const MONTAG = new Date(2026, 8, 21);

const kasten = (titel, anr, tage, rechnr = "") => {
  const b = emptyBlock();
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  tage.forEach((d) => {
    b.titles[d] = titel;
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr };
    b.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: "Anna Weber", abgerechnet: "", auto: "" };
  });
  b.rechnr = rechnr;
  return b;
};
const woche = () => ({ tag: TAG, monday: MONTAG.toISOString(), blocks: [
  kasten("Mannheim Hbf", "A-1", [0, 1], "RE-1"),
  kasten("Worms Bf", "A-2", [2]),
  kasten("Speyer Hbf", "A-3", [3, 4]),
] });
const daten = () => ({
  stammdaten: mitStandardStammdaten({ ma: [{ id: "ma-1", name: "Anna Weber", funktion: "100 SI" }] }),
  weeks: [woche()],
});
const RE = (nr, anr, netto, extra = {}) =>
  ({ nr, anr, baustelle: "", netto, brutto: Math.round(netto * 119) / 100, eingNetto: netto, offen: 0, status: "bez.", ...extra });
const REG = { stand: "x", rows: [
  RE("RE-1", "A-1", 1000.1),
  RE("RE-2", "A-1", 500.2),                                  // zweite Teilrechnung derselben A-Nummer
  { ...RE("GS-1", "", -200), eingNetto: 0, status: "Gutschrift zu RE-1" },
  RE("RE-S", "A-2, A-3", 100),                               // Sammelrechnung über Worms und Speyer
] };

const abgleich = (mitDaten = true) => {
  const d = daten();
  return rechnungAbgleich(d.weeks[0], REG, {}, mitDaten ? d : null, null).eintraege;
};
const zeile = (titel, mitDaten = true) => abgleich(mitDaten).find((e) => e.title === titel);

describe("① Teilrechnungen : die Zeile nennt die weitere Rechnung derselben A-Nummer", () => {
  it("Mannheim : zugeordnet RE-1, Erlös des Kastens 1.300,30 € = RE-1 800,10 € + RE-2 500,20 €", () => {
    const e = zeile("Mannheim Hbf");
    expect(e.klasse).toBe("zugeordnet");
    expect(e.erloes.betrag).toBe(1300.3);
    expect(e.erloes.quellen).toEqual([{ nr: "RE-1", betrag: 800.1 }, { nr: "RE-2", betrag: 500.2 }]);
    expect(e.erloes.weitere).toEqual(["RE-2"]);
  });
});

describe("② Gutschriften : die Zeile nennt, was mindert", () => {
  it("GS-1 mindert RE-1 um 200 € — der Betrag der Rechnung bleibt 1.000,10 €, ihr Erlös 800,10 €", () => {
    const e = zeile("Mannheim Hbf");
    expect(e.betrag).toBe(1000.1);
    expect(e.erloes.gutschriften).toEqual([{ nr: "GS-1", bezug: ["RE-1"], minderung: 200, schonAbgezogen: 0 }]);
  });
});

describe("③ mehrere Baustellen : der Anteil der Sammelrechnung, auf den Cent", () => {
  it("RE-S 100 € über Worms (1 Tag) und Speyer (2 Tage) : 33,33 € + 66,67 € = 100,00 €", () => {
    const w = zeile("Worms Bf"), s = zeile("Speyer Hbf");
    expect([w.klasse, w.manuellGrund]).toEqual(["manuell", "multi"]);
    expect(w.erloes.quellen).toEqual([{ nr: "RE-S", betrag: 33.33 }]);
    expect(s.erloes.quellen).toEqual([{ nr: "RE-S", betrag: 66.67 }]);
    expect(Math.round((w.erloes.betrag + s.erloes.betrag) * 100)).toBe(10000);
  });
});

describe("④ ohne Daten bleibt die Zeile, wie sie war", () => {
  it("vorschlaegeAndereWochen ruft ohne `data` : kein `erloes`-Feld, keine Rechnung", () => {
    expect(zeile("Mannheim Hbf", false).erloes).toBeUndefined();
  });
});

describe("⑤ LN-Dossier : zwei Teilrechnungen decken den Zeitraum gemeinsam", () => {
  const T = [
    { nummer: "RE-1", anr: "A-1", betrag: 1000.1, von: "2026-09-21", bis: "2026-09-21" },
    { nummer: "RE-2", anr: "A-1", betrag: 500.2, von: "2026-09-22", bis: "2026-09-22" },
  ];
  it("zugeordnet, nicht teilweise ; Betrag 1.500,30 € auf den Cent", () => {
    const r = dossierAbgleich({ anr: "A-1", zeitraum: { von: "2026-09-21", bis: "2026-09-22" } }, T);
    expect(r.stand).toBe("zugeordnet");
    expect(r.betrag).toBe(1500.3);
    expect(r.hinweis).toBe("");
  });

  it("Gegenprobe : eine Lücke (der 23. fehlt) bleibt teilweise", () => {
    const r = dossierAbgleich({ anr: "A-1", zeitraum: { von: "2026-09-21", bis: "2026-09-23" } }, T);
    expect(r.stand).toBe("teilweise");
  });
});

describe("⑥ die Zeile am Schirm", () => {
  it("erloesZeile sagt Teilrechnung und Gutschrift in einem Satz", async () => {
    const { erloesZeile } = await import("../rechnung.js");
    const e = zeile("Mannheim Hbf");
    expect(erloesZeile(e.erloes, e.rechnr)).toBe(
      "Erlös dieses Kastens (Woche): 1.300,30 € — RE-1 800,10 € · RE-2 500,20 € (weitere Rechnung) · Gutschrift GS-1 mindert RE-1 um 200,00 €");
    expect(erloesZeile({ betrag: 5, quellen: [{ nr: "RE-9", betrag: 5 }], weitere: [], gutschriften: [] }, "RE-9")).toBe("");
  });

  it("RechnungAbgleich.jsx zeigt sie in der Zeile « zugeordnet » und den Anteil in der manuellen Liste", async () => {
    const { readFileSync } = await import("node:fs");
    const jsx = readFileSync(new URL("../components/RechnungAbgleich.jsx", import.meta.url), "utf8");
    expect(jsx).toMatch(/erloesZeile\(e\.erloes, e\.rechnr\)/);
    expect(jsx).toMatch(/e\.erloes\.quellen\.map/);
  });
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
