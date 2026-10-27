// ============================================================
//  27.10.2026 — WOCHENPLAN UND PLANUNGSASSISTENT, OPTIMIERT (Wilfrid :
//  « tu vas également optimiser Wochenplan, Planungsassistent usw »).
//
//  Was die Bank hält :
//   ① der Entwurf misst die Ruhe ÜBER die Wochengrenze : wer Sonntagnacht
//     der Vorwoche bis 06:00 arbeitet, wird Montag 07:00 nicht vorgeschlagen ;
//   ② der Entwurf zählt mit, was er schon gesetzt hat : nicht dieselbe Person
//     sieben Tage, und nie über 60 h in der Woche (§ 3 ArbZG : 6 × 10 h) ;
//   ③ die schnelle Ruhe-Messung (Einsätze einmal gelesen) sagt dasselbe wie
//     die langsame — Fall für Fall ;
//   ④ ein ERNEUERTER Schein ist nicht « abgelaufen » ;
//   ⑤ planSatz : Wochentag und Datum, die sich widersprechen, werden genannt ;
//     « Plane Hanau Montag … » behält die Baustelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { wochenVorschlag, uebergangenText, offenText, UEBERGANGEN, WOCHE_MAX_MINUTEN } from "../wochenVorschlag.js";
import { ruheFuerAnfrage } from "../../assistent/faktenraum.js";
import { welt, woche } from "../../assistent/__tests__/s8-welt.js";
import { weekEinsaetze } from "../../woche.js";
import { expiredCerts } from "../../../modules/einsatzsteuerung/logic.js";
import { planSatz } from "../planSatz.js";
import { namensSchluessel } from "../../format.js";

const leer7 = () => Array.from({ length: 7 }, () => ({}));
function kasten(titel, tage) {
  const titles = Array(7).fill(""), days = leer7(), pers = [];
  for (const [d, { uhrzeit, p }] of Object.entries(tage)) {
    titles[d] = titel; days[d] = { uhrzeit, kunde: "K", anr: "A", status: "" };
    p.forEach(([n, fn], i) => { if (!pers[i]) pers[i] = { perDay: leer7() }; pers[i].perDay[d] = { gemeldet: n, funktion: fn, abgerechnet: "", maId: "" }; });
  }
  return { addr: titel + ", 76870 Musterstadt", titles, days, pers };
}
const W = welt();
const NAMEN = W.data.stammdaten.mitarbeiter.map((m) => m.name);

describe("① Ruhe über die Wochengrenze", () => {
  const vor = { tag: "KW39", monday: new Date(2026, 8, 21), blocks: [kasten("Nacht", { 6: { uhrzeit: "22:00-06:00", p: [[NAMEN[0], "150 SA"]] } })] };
  const kw40 = () => ({ tag: "KW40", monday: new Date(2026, 8, 28), blocks: [kasten("Montag", { 0: { uhrzeit: "07:00-15:00", p: [["", "150 SA"]] } })] });

  it("mit der Vorwoche im Kontext : nicht vorgeschlagen, mit Grund", () => {
    const ohne = wochenVorschlag({ week: kw40(), ctxFuer: W.ctxFuer });
    expect(ohne.zeilen[0].vorschlag, "Ausgangslage : ohne Vorwoche fällt es nicht auf").toBe(NAMEN[0]);
    const r = wochenVorschlag({ week: kw40(), ctxFuer: (dd) => ({ ...W.ctxFuer(dd), vorwoche: vor }) });
    expect(r.zeilen[0].vorschlag).not.toBe(NAMEN[0]);
    const u = r.zeilen[0].uebergangen.find((x) => x.name === NAMEN[0]);
    expect(u).toMatchObject({ grund: UEBERGANGEN.RUHE, minuten: 60 });
  });
});

describe("② der Entwurf zählt mit", () => {
  const sieben = () => ({ ...woche(), blocks: [kasten("Leer Ost", Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((d) => [d, { uhrzeit: "07:00-15:00", p: [["", "150 SA"]] }])))] });

  it("nicht dieselbe Person an allen sieben Tagen", () => {
    const r = wochenVorschlag({ week: sieben(), ctxFuer: W.ctxFuer });
    const je = {};
    for (const z of r.zeilen) if (z.vorschlag) je[z.vorschlag] = (je[z.vorschlag] || 0) + 1;
    expect(Math.max(...Object.values(je))).toBeLessThan(7);
    expect(Object.keys(je).length).toBeGreaterThan(1);
  });

  it("über 60 h in der Woche : übergangen, mit Grund und Text", () => {
    expect(WOCHE_MAX_MINUTEN).toBe(60 * 60);
    const voll = { [namensSchluessel(NAMEN[0])]: 55 * 60 };
    const r = wochenVorschlag({ week: sieben(), tage: [0], ctxFuer: (dd) => ({ ...W.ctxFuer(dd), wochenMinuten: voll }) });
    expect(r.zeilen[0].vorschlag).not.toBe(NAMEN[0]);
    const u = r.zeilen[0].uebergangen.find((x) => x.name === NAMEN[0]);
    expect(u && u.grund).toBe(UEBERGANGEN.WOCHE);
    expect(uebergangenText(u)).toMatch(/60 h/);
    expect(offenText({ offenGrund: "woche" })).toMatch(/60 h/);
  });
});

describe("③ schnelle Ruhe-Messung = langsame", () => {
  it("Fall für Fall auf der Testwoche", () => {
    const w = woche();
    const E = weekEinsaetze(w);
    let n = 0;
    for (const name of NAMEN) for (let d = 0; d < 7; d += 1) for (const [von, bis] of [["06:00", "14:00"], ["22:00", "06:00"], ["13:00", "21:00"]]) {
      const a = { name, von, bis, funktion: "150 SA", ort: "Probe" };
      expect(ruheFuerAnfrage(w, d, a, { einsaetze: E }), `${name} ${d} ${von}`).toEqual(ruheFuerAnfrage(w, d, a));
      n += 1;
    }
    expect(n).toBeGreaterThan(50);
  });
});

describe("④ ein erneuerter Schein ist nicht abgelaufen", () => {
  const dd = new Date(2026, 9, 27);
  it("alt abgelaufen + neu gültig : nichts ; nur alt : abgelaufen", () => {
    const alt = { id: "q1", maId: "m1", name: "Sakra-Schein", ablauf: "2026-01-31" };
    const neu = { id: "q2", maId: "m1", name: "Sakra-Schein", ablauf: "2027-01-31" };
    expect(expiredCerts([alt, neu], "Egal", dd, "m1")).toEqual([]);
    expect(expiredCerts([alt], "Egal", dd, "m1")).toEqual(["Sakra-Schein"]);
    expect(expiredCerts([alt, { ...neu, name: "Erste Hilfe" }], "Egal", dd, "m1")).toEqual(["Sakra-Schein"]);
  });
});

describe("⑤ planSatz", () => {
  const kw40 = { tag: "KW40", monday: new Date(2026, 8, 28), blocks: [] };
  it("Wochentag und Datum widersprechen sich : genannt, nicht still auf den Wochentag gelegt", () => {
    const r = planSatz("Plane Hanau am Montag, 12.10., 22 bis 6, eine SA", { week: kw40 });
    expect(r.fehlend, "vorher still auf den 28.09. gelegt").toContain("tag_ausserhalb");
    expect(r.werte.d).toBeNull();
    const w = planSatz("Plane Hanau am Montag, 30.9., 22 bis 6, eine SA", { week: kw40 });
    expect(w.fehlend).toContain("tag_widerspruch");
    expect(w.werte.d).toBeNull();
    const ok = planSatz("Plane Hanau am Dienstag, 29.9., 22 bis 6, eine SA", { week: kw40 });
    expect(ok.fehlend).toEqual([]);
    expect(ok.werte.d).toBe(1);
  });
  it("« Plane Hanau Montag … » behält die Baustelle", () => {
    const r = planSatz("Plane Hanau Montag 22 bis 6, eine SA", { week: kw40 });
    expect(r.werte.baustelle).toBe("Hanau");
    expect(r.werte.d).toBe(0);
  });
});
