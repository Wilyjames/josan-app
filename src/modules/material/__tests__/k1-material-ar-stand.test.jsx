// ============================================================
//  BANK · MATERIAL — DER STAND-FILTER UND DIE ZUSTÄNDE DES REITERS
//  « Ausgabe · Rückgabe » (DELTA K1-BAU-AR2 zum ROT #43 6542440050).
//
//   ① Ein Stand-Filter trifft beide Spalten. Mit den Demodaten KW 44
//     (`seedeDemoMaterial`, Uhr 31.10.2026 11:00 Berlin) sagt jede der drei
//     Stellungen auf BEIDEN Seiten nur Wahres, im selben Wortschatz wie der
//     Kraftstoff ; unter einem Filter behauptet der Leertext keine Woche.
//   ② Die Rückgabe-Tür schreibt fünf Zustände (`MaterialAktionSheet`) ; nur
//     « einsatzbereit » ist « ok », beschädigt/unvollständig sind nicht grün.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, seedeDemoMaterial } from "../repository.js";
import * as AR from "../ausgabeRueckgabe.js";
import { ausgabeRueckgabe } from "../../gemeinsam/ordnung.js";

const JETZT = new Date("2026-10-31T10:00:00Z");
const KW44 = { jahr: 2026, kw: 44 };
let L;
const zelle = (status) => {
  const r = ausgabeRueckgabe(L, { kw: KW44, status });
  const alle = (t) => t.gruppen.flatMap((g) => g.eintraege);
  return { a: alle(r.ausgabe), r: alle(r.rueckgabe), na: r.ausgabe.anzahl, nr: r.rueckgabe.anzahl };
};

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(JETZT);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await seedeDemoMaterial();
  const d = await materialRepository.uebersicht();
  L = AR.materialAusgabeRueckgabe({ inventar: d.inventar, bewegungen: d.bewegungen, rueckgaben: d.rueckgaben || [], weeks: [], now: JETZT });
});
afterAll(() => { vi.useRealTimers(); });

describe("① Stand-Filter : alle drei Stellungen × beide Spalten, Demodaten KW 44", () => {
  it("Alle : 2 Ausgaben, 4 Rückgaben (wie im Urteil gemessen)", () => {
    const z = zelle("");
    expect([z.na, z.nr]).toEqual([2, 4]);
  });

  it("keine Stellung leert eine Spalte, in der das Paar steht (Tabelle)", () => {
    const tab = Object.fromEntries(["offen", "zurueck", "erledigt"].map((s) => { const z = zelle(s); return [s, [z.na, z.nr]]; }));
    // offen : die Ausgabe noch draußen ; die Rückgabe-Seite hat ehrlich nichts Offenes ;
    // zurück · zu prüfen : die eingereichte MA-Rückgabe (rechts) — links nichts, dessen ganze Menge in Prüfung läge ;
    // erledigt : die zurückgekommene Ausgabe links, die drei gebuchten Rückgaben rechts.
    expect(tab).toEqual({ offen: [1, 0], zurueck: [0, 1], erledigt: [1, 3] });
  });

  for (const s of ["offen", "zurueck", "erledigt"]) {
    it(`« ${s} » : jede Marke passt zu ihrem Stand, auf beiden Seiten`, () => {
      const z = zelle(s);
      for (const e of [...z.a, ...z.r]) expect(e.status, e.id).toBe(s);
      for (const e of z.a) {
        if (s === "offen") expect(e.marke.text, e.id).toBe("noch draußen");
        else expect(e.marke.text, e.id).not.toMatch(/draußen/);
      }
      for (const e of z.r) {
        if (s === "zurueck") expect(e.marke.text, e.id).toBe("in Prüfung");
        if (s === "erledigt") expect(e.marke.text, e.id).toMatch(/^zurück|^fehlt/);
      }
    });
  }

  it("Material und Kraftstoff benutzen denselben Wortschatz ; Knöpfe aus dem Adapter", () => {
    const werte = AR.MATERIAL_AR_STAND.optionen.map((o) => o.wert);
    expect(werte).toEqual(["offen", "zurueck", "erledigt"]);
    for (const e of [...L.ausgabe, ...L.rueckgabe]) expect(werte, e.id).toContain(e.status);
    const q = fs.readFileSync(path.resolve(process.cwd(), "src/modules/material/components/MaterialAusgabeRueckgabe.jsx"), "utf8");
    expect(q).toContain("status={MATERIAL_AR_STAND}");
    expect(q).toContain("worte={materialArWorte(nav.filter)}");
  });

  it("Leertext : ohne Filter die Wochen-Sätze, mit Stand oder Baustelle « passt zu dieser Auswahl »", () => {
    expect(typeof AR.materialArWorte).toBe("function");
    expect(AR.materialArWorte({}).leerRueckgabe).toBe("In dieser Woche ist nichts zurückgekommen.");
    for (const f of [{ status: "offen" }, { status: "zurueck" }, { status: "erledigt" }, { baustelle: "karlsruhe gbf" }]) {
      const w = AR.materialArWorte(f);
      expect(w.leerRueckgabe, JSON.stringify(f)).not.toMatch(/Woche/);
      expect(w.leerAusgabe, JSON.stringify(f)).not.toMatch(/Woche/);
    }
  });

  it("eine Ausgabe, deren ganze offene Menge als MA-Rückgabe in Prüfung liegt, steht links und rechts unter « zurück · zu prüfen »", () => {
    const inv = [{ id: "s", name: "Signalgeber", einheit: "Stück", bestand: 5 }];
    const bew = [{ id: "a1", typ: "ausgabe", artikelId: "s", menge: 1, baustelle: "Karlsruhe Gbf", ts: "2026-10-27T08:00:00Z" }];
    const rg = [{ id: "p1", status: "pruefung", artikelId: "s", menge: 1, baustelle: "Karlsruhe Gbf", createdAt: "2026-10-29T08:00:00Z" }];
    const l = AR.materialAusgabeRueckgabe({ inventar: inv, bewegungen: bew, rueckgaben: rg, weeks: [], now: JETZT });
    const z = ausgabeRueckgabe(l, { kw: KW44, status: "zurueck" });
    expect([z.ausgabe.anzahl, z.rueckgabe.anzahl, z.ausgabe.offen]).toEqual([1, 1, 0]);
    expect(l.ausgabe[0].marke.text).toBe("Rückgabe in Prüfung");
  });
});

describe("② die fünf Zustände der Rückgabe-Tür", () => {
  const tuer = fs.readFileSync(path.resolve(process.cwd(), "src/modules/material/components/MaterialAktionSheet.jsx"), "utf8");
  const FUENF = ["einsatzbereit", "gebraucht", "beschaedigt", "unvollstaendig", "defekt"];
  it("die Tür bietet genau diese fünf an", () => {
    for (const z of FUENF) expect(tuer, z).toContain(`<option value="${z}">`);
  });
  const marke = (zustand) => AR.materialAusgabeRueckgabe({
    inventar: [{ id: "g", name: "Gitter", einheit: "Stück", bestand: 10 }],
    bewegungen: [{ id: "a", typ: "ausgabe", artikelId: "g", menge: 1, baustelle: "B", ts: "2026-10-27T08:00:00Z" },
      { id: "r", typ: "rueckgabe", artikelId: "g", menge: 1, baustelle: "B", ts: "2026-10-28T08:00:00Z", ...(zustand === undefined ? {} : { zustand }) }],
    weeks: [], now: JETZT }).rueckgabe[0].marke;
  it("nur « einsatzbereit » (und eine alte Buchung ohne Zustand) ist grün « zurück · ok »", () => {
    expect(marke("einsatzbereit")).toEqual({ text: "zurück · ok", ton: "green" });
    expect(marke(undefined)).toEqual({ text: "zurück · ok", ton: "green" });
    for (const z of ["gebraucht", "beschaedigt", "unvollstaendig", "defekt", "unbekannt"]) {
      expect(marke(z).text, z).not.toBe("zurück · ok");
    }
  });
  it("beschädigt und unvollständig sind nicht grün, defekt rot, jeder Zustand ist genannt", () => {
    expect(marke("beschaedigt")).toEqual({ text: "zurück · beschädigt", ton: "amber" });
    expect(marke("unvollstaendig")).toEqual({ text: "zurück · unvollständig", ton: "amber" });
    expect(marke("gebraucht")).toEqual({ text: "zurück · gebraucht", ton: "gold" });
    expect(marke("defekt")).toEqual({ text: "zurück · defekt", ton: "red" });
    expect(marke("unbekannt").ton).not.toBe("green");
  });
});
