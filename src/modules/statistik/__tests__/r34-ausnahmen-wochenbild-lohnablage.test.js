// ============================================================
//  R3.4 · 28.10.2026 — Koordinator: zwei benannte Ausnahmen mit Obergrenze.
//   ① lohnkosten_ablage: höchstens EIN Versuch je Periode, Inhalt und Seite —
//     auch wenn der Versuch scheiterte (gesperrter PATCH am Wächter) ; ein
//     neuer Inhalt derselben Periode darf wieder ; ohne Recht keine Anfrage ;
//   ② wochenbild: die Seite fragt je KALENDERWOCHE einmal (nicht je Tag),
//     nur bei `sonder.josan_bilanz` und nur ohne Foto der Woche ;
//   ③ beide stehen in BENANNTE_AUSNAHMEN, mit Obergrenze 1.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import * as lk from "../lohnkosten.js";
import { benannteAusnahme, BENANNTE_AUSNAHMEN } from "../../../lib/leseAufrufe.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); lk._ablageVersuchtLeeren(); });

describe("R3.4 · lohnkosten_ablage", () => {
  it("① gleicher Inhalt: ein Versuch je Periode und Seite, auch nach einem Fehler", async () => {
    setVerlaufAkteur({ name: "Lohnbüro", rolle: "Lohn", drole: "lohn" });
    const echt = lk.lohnkostenRepository.hinterlegen;
    let n = 0;
    lk.lohnkostenRepository.hinterlegen = async () => { n++; throw new Error("bank: blockiert"); };
    try {
      const a = await lk.lohnkostenAblegen("2026-10", { A: 10000 });
      expect(a.fehler).toContain("blockiert");
      const b = await lk.lohnkostenAblegen("2026-10", { A: 10000 });
      expect(b.grund).toBe("auf dieser Seite schon versucht");
      expect(n).toBe(1);
      await lk.lohnkostenAblegen("2026-10", { A: 12000 });   // neuer Inhalt
      expect(n).toBe(2);
      await lk.lohnkostenAblegen("2026-09", { A: 12000 });   // andere Periode
      expect(n).toBe(3);
    } finally { lk.lohnkostenRepository.hinterlegen = echt; }
  });
  it("① unverändert gegenüber dem Speicher: kein Schreiben", async () => {
    setVerlaufAkteur({ name: "Chefin", rolle: "GF", drole: "chefin" });
    expect((await lk.lohnkostenAblegen("2026-10", { A: 10000 })).geschrieben).toBe(true);
    lk._ablageVersuchtLeeren();   // neue Seite
    const r = await lk.lohnkostenAblegen("2026-10", { A: 10000 });
    expect(r.geschrieben).toBe(false);
    expect(r.grund).toBe("unverändert");
  });
  it("① ohne Recht: keine Anfrage, der Grund bleibt sichtbar", async () => {
    setVerlaufAkteur({ name: "Statistik", rolle: "Statistiker", drole: "statistiker" });
    const vor = JSON.stringify(MEM);
    const r = await lk.lohnkostenAblegen("2026-10", { A: 10000 });
    expect(r.fehler).toMatch(/Berechtigung/);
    expect(JSON.stringify(MEM)).toBe(vor);
  });
});

describe("R3.4 · wochenbild", () => {
  it("② App.jsx fragt je Kalenderwoche, nur mit Recht, nur ohne Foto", () => {
    const src = readFileSync("src/legacy/App.jsx", "utf8");
    const i = src.indexOf("const bilanzGefragt=BILANZ_GEFRAGT");   // 04.11.2026 · AUD-D04-G2-005 : la garde vit au niveau module
    const block = src.slice(i, i + 1400);
    expect(block).toMatch(/const schluessel=\(wocheVon\(jetztIso\)\|\|\{\}\)\.woche/);
    expect(block).not.toMatch(/jetztIso\.slice\(0,10\)\+drole/);
    expect(block).toMatch(/wochenbildFaellig\(/);
    expect(src).toMatch(/const bilanzSichtbar=aufLage&&rechtOderStandard\("sonder\.josan_bilanz",drole,BILANZ_PROFILE\)/);
  });
});

describe("R3.4 · Wächter-Ausnahmen", () => {
  it("③ beide benannt, Obergrenze 1 je Seitenladung", () => {
    const namen = BENANNTE_AUSNAHMEN.map((a) => a.name);
    expect(namen).toEqual(expect.arrayContaining(["wochenbild", "lohnkosten_ablage"]));
    const z = new Map();
    expect(benannteAusnahme("state:lohnkosten", { zaehler: z })).toBe("lohnkosten_ablage");
    expect(benannteAusnahme("state:lohnkosten", { zaehler: z })).toBe(null);
    expect(benannteAusnahme("state:smart-bilanz", { zaehler: z })).toBe("wochenbild");
    expect(benannteAusnahme("state:smart-bilanz", { zaehler: z })).toBe(null);
  });
  it("④ fg_aktualitaet: benannt, nur mit Schreibrecht, Porte schreibt nur bei Änderung", () => {
    const z = new Map();
    expect(benannteAusnahme("state:fahrgemeinschaften", { zaehler: z })).toBe("fg_aktualitaet");
    expect(benannteAusnahme("state:fahrgemeinschaften", { zaehler: z })).toBe(null);
    const fg = readFileSync("src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx", "utf8");
    const i = fg.indexOf("fahrgemeinschaftenRepository.aktualitaetPruefen(");
    expect(fg.slice(i - 400, i)).toMatch(/if \(!darfSchreiben\("fahrgemeinschaft", drole, schreibRechte\)\) return;/);
    expect(readFileSync("src/modules/fahrgemeinschaft/repository.js", "utf8")).toMatch(/if \(geaendert\) await sSet\(FAHRGN_KEY/);
  });
});
