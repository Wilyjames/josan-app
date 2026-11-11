// ============================================================
//  LOT D · FELD-MERGE (11.11.2026) — der Wochenplan (lib/feldMergePlan.js über lib/planMerge.js).
//  Dasselbe gewöhnliche Feld (Ort des Kastens, Tages-Titel, Ansprechpartner, Treffpunkt) → meins gilt ;
//  sensible Konflikte (Uhrzeit, Status, Zellen, Material …) bleiben offen, der Server-Wert steht ;
//  Schalter AUS : das Ergebnis von planZusammenfuehren unverändert (dasselbe Objekt). Alle Daten erfunden.
// ============================================================
import { describe, it, expect } from "vitest";
import { planFeldMerge, planKonfliktKlasse } from "../../lib/feldMergePlan.js";
import { planZusammenfuehren } from "../../lib/planMerge.js";
import { unpackWeek, packWeek } from "../../lib/woche.js";

describe("LOT D · der Wochenplan", () => {
  const tag = (o = {}) => ({ uhrzeit: "06:00", kunde: "Probe AG", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "Tor 1", ap: "Frau Probe", pnr: "", shareId: "", sap: "", ...o });
  const woche = (addr, t0) => unpackWeek(packWeek({ tag: "09.11-15.11.26", monday: "2026-11-09", blocks: [{ addr, rechnr: "", titles: ["", "", "", "", "", "", ""], days: [tag(t0)], pers: [], mat: [] }] }));
  const drei = () => {
    const basis = woche("Bahnhof Nord", {});
    const meins = woche("Bahnhof Nord, Tor 2", { uhrzeit: "07:00", ap: "Herr Meins" });
    const server = woche("Bahnhof Nord (Gleis 1)", { uhrzeit: "05:30", ap: "Frau Server" });
    return planZusammenfuehren(basis, meins, server);
  };
  it("AUS : dasselbe Objekt zurück, nichts entschieden", () => {
    const f = drei();
    expect(f.konflikte.length).toBe(3);
    expect(planFeldMerge(f, false)).toBe(f);
    expect(planFeldMerge(f)).toBe(f);                                      // Schalter der Karte : Standard AUS
  });
  it("EIN : Ort und Ansprechpartner nehmen MEINEN Wert ; die Uhrzeit (sensibel) bleibt offen, der Server-Wert steht", () => {
    const f = drei();
    const r = planFeldMerge(f, true);
    expect(r.konflikte.map((k) => k.pfad)).toEqual(["blocks.0.days.0.uhrzeit"]);
    expect(r.gewoehnlich.map((k) => k.pfad).sort()).toEqual(["blocks.0.addr", "blocks.0.days.0.ap"]);
    expect(r.ergebnis.blocks[0].addr).toBe("Bahnhof Nord, Tor 2");
    expect(r.ergebnis.blocks[0].days[0].ap).toBe("Herr Meins");
    expect(r.ergebnis.blocks[0].days[0].uhrzeit).toBe("05:30");
    expect(r.uebernommen).toEqual(expect.arrayContaining(["blocks.0.addr", "blocks.0.days.0.ap"]));
    expect(f.ergebnis.blocks[0].addr).toBe("Bahnhof Nord (Gleis 1)");       // das Argument bleibt unberührt
  });
  it("die Klassen : Text am Ort / Titel / ap / tp gewöhnlich ; Uhrzeit, Status, Zellen, Material, Rechnungsnummer, Nicht-Text sensibel", () => {
    const k = (pfad, meins = "a", server = "b") => planKonfliktKlasse({ pfad, meins, server });
    expect(["blocks.0.addr", "blocks.1.titles.2", "blocks.0.days.3.ap", "blocks.0.days.3.tp"].map((p) => k(p))).toEqual(Array(4).fill("gewoehnlich"));
    expect(["blocks.0.rechnr", "blocks.0.days.3.uhrzeit", "blocks.0.days.3.status", "blocks.0.days.3.z.text", "blocks.0.pers.1.perDay.2.st", "blocks.0.pers.1",
      "blocks.0.mat.0.menge", "blocks.reihenfolge", "blocks.0", "tag", "irgendwas"].map((p) => k(p))).toEqual(Array(11).fill("sensibel"));
    expect(k("blocks.0.addr", { a: 1 }, "b")).toBe("sensibel");
  });
});
