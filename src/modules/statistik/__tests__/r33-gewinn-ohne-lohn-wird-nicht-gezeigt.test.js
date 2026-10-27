// R3.3 Statistik (Runde 2) — Gewinn/Woche (Cockpit) und „Kosten & Erlöse“
// lesen den Gewinn über `useFirmenErgebnisse`. Für ein Profil OHNE Lohnsätze
// ist der Lohn 0 — und liegt für die Woche kein abgelegtes Lohnkosten-Aggregat
// vor (es entsteht nur, wenn jemand MIT Sätzen genau diese Periode in der
// Statistik geöffnet hat), wurde der Gewinn ohne Lohn gezeigt: still zu hoch.
//
// Rechenbeispiel (Demo-Welt, Jahr): mit Sätzen Lohn L > 0, Gewinn G.
//   Ohne Sätze und ohne Aggregat vorher: Gewinn G + L (zu hoch um den ganzen Lohn).
//   Jetzt: kein Gewinn (res = null, „nicht gemessen“), `lohnFehlt` nennt den Grund.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { demoData } from "../../../lib/demoData.js";
import * as fk from "../firmenkosten.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const perioden = [{ periode: "jahr", anker: new Date() }];
const st = { alleKosten: [], zuordnungen: {}, einstellungen: { kostenmodell: {} }, echterKraftstoff: new Set() };

describe("R3.3 Statistik — ohne Lohn kein Gewinn", () => {
  it("ohne Sätze und ohne Aggregat: der Rohwert wäre um den ganzen Lohn zu hoch", () => {
    const mit = demoData();
    const ohne = demoData();
    ohne.stammdaten = { ...(ohne.stammdaten || {}), loehne: {} };
    const [a] = fk.firmenErgebnisse({ data: mit, fin: {}, st, perioden });
    const [b] = fk.firmenErgebnisse({ data: ohne, fin: {}, st, perioden });
    expect(a.res.summe.lohn).toBeGreaterThan(0);
    expect(b.lohnFehlt).toBe(true);
    // der Defekt in Zahlen: Gewinn ohne Lohn = Gewinn mit Lohn + Lohn
    expect(Math.round((b.res.summe.gewinn - a.res.summe.gewinn) * 100))
      .toBe(Math.round((a.res.summe.lohn - b.res.summe.lohn) * 100));
  });
  it("die Leseschicht der Gewinn-Anzeigen zeigt dann keinen Gewinn, nennt aber den Grund", () => {
    expect(typeof fk.ohneLohnKeinGewinn).toBe("function");
    const ohne = demoData();
    ohne.stammdaten = { ...(ohne.stammdaten || {}), loehne: {} };
    const [b] = fk.ohneLohnKeinGewinn(fk.firmenErgebnisse({ data: ohne, fin: {}, st, perioden }));
    expect(b.res).toBe(null);
    expect(b.lohnFehlt).toBe(true);
    const [a] = fk.ohneLohnKeinGewinn(fk.firmenErgebnisse({ data: demoData(), fin: {}, st, perioden }));
    expect(a.res.summe.gewinn).toEqual(expect.any(Number));
  });
  it("useFirmenErgebnisse geht durch diese Leseschicht", () => {
    const src = readFileSync(join(ICI, "..", "useFirmenErgebnisse.js"), "utf8");
    expect(src).toMatch(/ohneLohnKeinGewinn\(firmenErgebnisse\(/);
  });
});
