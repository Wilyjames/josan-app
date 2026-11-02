// ============================================================
//  EXT-05 · 28.10.2026 — ZWEI KÄSTEN, EINE BAUSTELLE, KEINE SAMMELRECHNUNG.
//
//  `rechnungAbgleich` (rechnung.js) zählte die KÄSTEN, die eine Rechnung
//  trifft (`nrTreffer`: nr → Set(bi)). Zwei Kästen derselben Baustelle in
//  einer Woche — zwei Teams, zwei Schichten — machten aus einer gewöhnlichen
//  Rechnung eine « Sammelrechnung (mehrere Baustellen) » : kein Vorschlag,
//  manuelle File, und selbst mit Rechnungs-Nr. am Kasten nie « zugeordnet »
//  (Betrag null). Gemessen auf der VT2609-Welt (B05, KW 23.11-29.11) ; die
//  Kette steht in ext05-ende-zu-ende-rechnung-erloes-vt2609.test.js.
//
//  Die Gegenprobe gehört dazu : eine Rechnung über ZWEI VERSCHIEDENE
//  Baustellen bleibt eine Sammelrechnung — sie gehört nicht automatisch
//  einer davon (BUGS-947 S160-7).
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { rechnungAbgleich } from "../rechnung.js";

const kasten = (titel, anr, tage, rechnr = "") => {
  const b = emptyBlock();
  tage.forEach((d) => {
    b.titles[d] = titel;
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "HEAG mobilo", anr };
  });
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  tage.forEach((d) => { b.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: "Anna Weber", abgerechnet: "", auto: "" }; });
  b.rechnr = rechnr;
  return b;
};
const woche = (blocks) => ({ tag: "23.11-29.11.26", monday: new Date(2026, 10, 23).toISOString(), blocks });
const reg = (rows) => ({ stand: "2026-11-26", rows });
const RE = { nr: "RE-9005", anr: "A9001005", netto: 21000, brutto: 24990, eingNetto: 21000, status: "bez." };

describe("eine Baustelle in zwei Kästen", () => {
  const w = woche([kasten("Darmstadt", "A9001005", [3, 4]), kasten("Darmstadt", "A9001005", [5])]);

  it("beide Kästen bekommen den Vorschlag 1:1 — keine Sammelrechnung", () => {
    const e = rechnungAbgleich(w, reg([RE])).eintraege;
    expect(e.map((x) => [x.klasse, x.manuellGrund || null])).toEqual([["vorschlag", null], ["vorschlag", null]]);
    expect(e.map((x) => x.vorschlag.nr)).toEqual(["RE-9005", "RE-9005"]);
  });

  it("zugeordnet heißt zugeordnet, mit Betrag", () => {
    const w2 = woche([kasten("Darmstadt", "A9001005", [3, 4], "RE-9005"), kasten("Darmstadt", "A9001005", [5], "RE-9005")]);
    const r = rechnungAbgleich(w2, reg([RE]));
    expect(r.eintraege.map((x) => [x.klasse, x.betrag])).toEqual([["zugeordnet", 21000], ["zugeordnet", 21000]]);
    expect(r.bilanz).toMatchObject({ zugeordnet: 2, manuell: 0 });
  });

  it("Groß/Klein und doppelte Leerzeichen machen keine zweite Baustelle", () => {
    const w3 = woche([kasten("Darmstadt  Hbf", "A9001005", [3]), kasten("darmstadt hbf", "A9001005", [4])]);
    expect(rechnungAbgleich(w3, reg([RE])).eintraege.map((x) => x.klasse)).toEqual(["vorschlag", "vorschlag"]);
  });
});

describe("Gegenprobe : zwei verschiedene Baustellen bleiben eine Sammelrechnung", () => {
  it("dieselbe A-Nummer auf zwei Namen → manuell / multi", () => {
    const w = woche([kasten("ECRAN-TEST", "A9001005", [0]), kasten("VT2609-B07", "A9001005", [1, 2])]);
    expect(rechnungAbgleich(w, reg([RE])).eintraege.map((x) => [x.klasse, x.manuellGrund]))
      .toEqual([["manuell", "multi"], ["manuell", "multi"]]);
  });

  it("auch mit Rechnungs-Nr. an beiden Kästen : kein voller Betrag auf jedem", () => {
    const w = woche([kasten("ECRAN-TEST", "A9001005", [0], "RE-9005"), kasten("VT2609-B07", "A9001005", [1, 2], "RE-9005")]);
    expect(rechnungAbgleich(w, reg([RE])).eintraege.map((x) => [x.klasse, x.manuellGrund, x.betrag]))
      .toEqual([["manuell", "multi", null], ["manuell", "multi", null]]);
  });
});
