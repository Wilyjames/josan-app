// ============================================================
//  K4-COCKPIT-K19 · Abschnitt „Lücken früh erkennen“ und Kasten
//  „Kein automatischer Bankvorgang“ (Punkte K19.10–K19.12).
//  Logik: src/modules/statistik/wirtschaft.js (lueckenJeBaustelle,
//  vollstaendigkeit, defizitUrteil, wirtschaftsAlarme), ln/rechnung.js.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { lueckenJeBaustelle, vollstaendigkeit, defizitUrteil, wirtschaftsAlarme } from "../../modules/statistik/wirtschaft.js";
import { rechnungAbgleich } from "../../modules/ln/rechnung.js";

describe("K19.10 · Hinweise auf die unvollständige Prozesskette, nicht nur Summen", () => {
  it("ausgeführte Leistung ohne Erlöszuordnung → Lücke „Rechnung fehlt“", () => {
    const l = lueckenJeBaustelle({ zeile: { baustelle: "Bst Nord", erloes: null, erloesFehlt: true, kosten: 4000 } });
    expect(l.map((x) => x.art)).toContain("rechnung_fehlt");
  });
  it("nicht zugeordnete Kosten und Stunden ohne LN erscheinen als Alarm", () => {
    const a = wirtschaftsAlarme({ rows: [], nichtZugeordnet: 120, offeneStundenText: "3 Schichten ohne LN" });
    expect(a.map((x) => x.typ)).toEqual(["nicht_zugeordnet", "stunden_ohne_ln"]);
  });
  it("Baustelle ohne Rechnung im Register bleibt im Abgleich als „offen“ sichtbar und gezählt", () => {
    const w = { tag: "31.08-06.09.26", monday: "2026-08-31", blocks: [{ titles: ["Bst Nord"], rechnr: "",
      pers: [{ name: "P-R01", perDay: [{}, { gemeldet: "P-R01" }, {}, {}, {}, {}, {}] }],
      days: [{}, { uhrzeit: "07:00-15:00", name: "P-R01", status: "", anr: "A-1" }, {}, {}, {}, {}, {}] }] };
    const { bilanz } = rechnungAbgleich(w, { rows: [] });
    expect(bilanz).toMatchObject({ gesamt: 1, offen: 1 });
  });
});

describe("K19.11 · rechnerische Unterdeckung: Verlust ODER offene Zuordnung", () => {
  it("mit sperrender Lücke heißt ein Minus nur „Defizit vermutet“", () => {
    const v = vollstaendigkeit({ luecken: [{ art: "rechnung_fehlt" }] });
    const u = defizitUrteil({ ergebnis: -800, vollstaendig: v });
    expect(u).toMatchObject({ urteil: "defizit_vermutet", wort: "Defizit vermutet", darfDefizitHeissen: false });
    expect(u.satz).toMatch(/nicht vollständig/);
  });
  it("ohne sperrende Lücke ist dasselbe Minus ein „Defizit bestätigt“", () => {
    const u = defizitUrteil({ ergebnis: -800, vollstaendig: vollstaendigkeit({ luecken: [] }) });
    expect(u).toMatchObject({ urteil: "defizit_bestaetigt", darfDefizitHeissen: true });
  });
});

// Kasten: „Kein automatischer Bankvorgang abgeleitet“ — eine NEGATIVE Aussage.
// Wache: im Anwendungscode gibt es keinen CAMT-Import, keine SEPA-Zahlungsdatei
// (pain.001/008) und keine E-Rechnung (XRechnung/ZUGFeRD). Ein Treffer ist erlaubt:
// das DATEV-Buchungsstapel-Feld „SEPA-Mandatsreferenz“ (Spaltenname, keine Zahlung).
const SRC = fileURLToPath(new URL("../..", import.meta.url));
function dateien(dir, out = []) {
  for (const n of readdirSync(dir)) {
    if (n === "__tests__" || n === "node_modules") continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) dateien(p, out);
    else if (/\.(js|jsx|mjs)$/.test(n)) out.push(p);
  }
  return out;
}
describe("K19.12 · kein automatischer Bankvorgang, keine Zahlungsdateien, keine E-Rechnung", () => {
  it("im Anwendungscode: kein CAMT, kein pain.001/008, keine XRechnung/ZUGFeRD, keine Banküberweisung", () => {
    const treffer = [];
    for (const f of dateien(SRC)) {
      const t = readFileSync(f, "utf8");
      const m = t.match(/\bcamt\.?0\d\d\b|\bpain\.00[18]\b|\bxrechnung\b|\bzugferd\b|\bsepa\b(?!-Mandatsreferenz)/gi);
      if (m) treffer.push(f.slice(SRC.length) + ": " + [...new Set(m)].join(","));
    }
    expect(treffer).toEqual([]);
  });
});
