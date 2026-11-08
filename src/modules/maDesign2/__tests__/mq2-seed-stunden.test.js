// MA-DESIGN-2b · Fragment « Stunden » du monde palette : lu par les lecteurs
// de la prod (befundKarte → spiegelFuer), il donne les chiffres de stunden.png.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { stundenPalette } from "../seedPalette.stunden.js";
import { PALETTE_ICH } from "../seedPalette.plan.js";
import { weekEinsaetze, allEinsaetze } from "../../../lib/woche.js";
import { befundKarte } from "../../zeitbefund/leser.js";
import { spiegelFuer } from "../../zeitbefund/spiegel.js";
import { belegteTageAusFakten, urlaubGenommenEffektiv } from "../../verwaltung/logic.js";

describe("MA-DESIGN-2b · seedPalette.stunden", () => {
  const s = stundenPalette();
  const karte = befundKarte({ ist: s.ist, durchfuehrung: {}, anwesen: {}, antraege: s.antraege, conf: {}, zusatz: s.zeitbefunde });
  const netto = (w) => weekEinsaetze(w).filter((e) => e.name === PALETTE_ICH).reduce((t, e) => t + spiegelFuer(e, karte).echt, 0);

  it("Netto je Woche KW 40–45 : 39 · 41 · 32 · 40 · 37 · 31:55 h", () => {
    expect(s.weeks.slice(0, 6).map(netto)).toEqual([39, 41, 32, 40, 37].map((h) => h * 60).concat([31 * 60 + 55]));
    expect(netto(s.weeks[6])).toBe(17 * 60);   // KW 47 geplant
  });
  it("KW 45 : Mo Ist · Di Ist fehlt · Do Ist · Fr abgerechnet 8:00", () => {
    const e = allEinsaetze({ weeks: s.weeks }).filter((x) => x.wi === 5 && x.name === PALETTE_ICH);   // wie Stunden.jsx
    const sp = (t) => spiegelFuer(e.find((x) => x.tag === t), karte);
    expect([sp(0).istZeit, sp(1).istZeit, sp(3).istZeit]).toEqual([true, false, true]);
    const ohneIst = allEinsaetze({ weeks: s.weeks.slice(0, 6) }).filter((x) => x.name === PALETTE_ICH && !spiegelFuer(x, karte).istZeit && !spiegelFuer(x, karte).abrechnung);
    expect(ohneIst.length).toBe(1);   // « Ist-Zeit fehlt 1 »
    expect(sp(4).abrechnung && sp(4).echt).toBe(480);
  });
  it("Urlaubskonto wie im Bild : gebucht 14 · −1 verdrängt (Krank mit AU am 14.10.) → 13 genommen", () => {
    const konto = s.urlaubKonto[s.mitarbeiter.id];
    const belegt = belegteTageAusFakten({ ma: s.mitarbeiter, antraege: s.antraege, buero: [], schulungen: [], feiertage: [] });
    const g = urlaubGenommenEffektiv(konto, belegt);
    expect([g.gebucht, g.verdraengt, g.effektiv]).toEqual([14, 1, 13]);
  });
  it("nur Daten, kein Netz, kein Konto", () => {
    expect(readFileSync(new URL("../seedPalette.stunden.js", import.meta.url), "utf8")).not.toMatch(/supabase|fetch\(|auth\.|localStorage|sSet\(/);
  });
});
