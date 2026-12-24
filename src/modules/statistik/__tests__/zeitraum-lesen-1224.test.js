// Z2 24.12 : die Rentabilität eines Monats und einer Woche für Wily = die der Statistik, auf den Cent. Erfundene Welt (demoData), eigene Türen, kein Netz.
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest"; import { demoData } from "../../../lib/demoData.js"; import { buildGeld, normFin } from "../../../lib/geld.js"; import { normSd } from "../../../lib/lohn.js"; import { firmenErgebnisse } from "../firmenkosten.js"; import { agregatVon } from "../lohnkosten.js"; import { zeitraeumeLesen, wochenAnteil } from "../zeitraumLesen1224.js";

let T, R, S, D, ohneSaetze; const M = { art: "monat", anker: "2026-11-15", key: "monat:2026-11" }, K = { art: "woche", anker: "2026-11-02", key: "woche:2026-11-02" }, per = (p) => ({ periode: p.art, anker: new Date(`${p.anker}T12:00:00`) });
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-06T10:00:00Z")); const d = demoData(); S = d.demoStates; D = { weeks: d.weeks, stammdaten: normSd(d.stammdaten) };
  const st = { alleKosten: [{ id: "k1", betrag: 123.45, datum: "2026-11-04", kategorie: "material", bezeichnung: "Probe", baustelle: "Bf Bruchsal" }], zuordnungen: {}, einstellungen: { kostenmodell: {} }, echterKraftstoff: new Set() };
  R = firmenErgebnisse({ data: D, ist: S.ist || {}, st, quellen: null, geld: buildGeld(D, normFin(S.finanzen), { fuelwk: S.fuelwk || {}, rechnreg: S.rechnreg, ist: S.ist || {} }), perioden: [per(M), per(K)] });
  const KV = { "app:stammdaten": d.stammdaten, "state:finanzen": S.finanzen, "state:ist": S.ist, "state:fuelwk": S.fuelwk, "state:rechnreg": S.rechnreg };
  T = { kv: async (k, l) => KV[k] ?? l, wochen: async () => d.weeks, register: async (r) => r, firma: async () => null, pforte: async () => null, saetze: async () => null, statistik: async () => st, arbeit: async () => null, arbeitMonate: async () => null };
  // wer die Sätze nicht liest : dieselben Stammdaten ohne Geld
  const nackt = JSON.parse(JSON.stringify(d.stammdaten), (k, v) => (/lohn|loehne|satz|gehalt/i.test(k) ? undefined : v)); ohneSaetze = { ...T, kv: async (k, l) => (k === "app:stammdaten" ? nackt : KV[k] ?? l) };
});
afterAll(() => vi.useRealTimers());

describe("zeitraeumeLesen", () => {
  it("mit Sätzen : Umsatz, Kosten, Gewinn und Posten sind die des Schirms", async () => {
    const z = await zeitraeumeLesen({ zeiten: [M, K], jePerson: true, tueren: T }); expect(Object.keys(z)).toEqual([M.key, K.key]); expect(R[0].res.summe.lohn).toBeGreaterThan(0);
    [M, K].forEach((p, i) => { const s = R[i].res.summe; expect([z[p.key].erloes, z[p.key].kosten, z[p.key].gewinn]).toEqual([s.erloes, s.kosten, s.gewinn]); expect(Math.round(z[p.key].posten.reduce((a, x) => a + x.betrag * 100, 0))).toBe(Math.round(s.kosten * 100)); expect(z[p.key].zeilen).toHaveLength(R[i].res.zeilen.length); });
  });
  it("nie ein Name und nie ein Satz ; ein oder zwei Personen : keine Posten", async () => {
    const z = await zeitraeumeLesen({ zeiten: [M], tueren: { ...T, wochen: async () => D.weeks.map((w) => ({ ...w, blocks: w.blocks.slice(0, 1).map((b) => ({ ...b, pers: b.pers.slice(0, 1) })) })) } }); expect(z[M.key].posten).toEqual([]);
    const t = JSON.stringify(await zeitraeumeLesen({ zeiten: [M], tueren: T })); for (const m of D.stammdaten.mitarbeiter) if (m.name) expect(t).not.toContain(m.name);
  });
  it("ohne Sätze : die Summe des Servers ; ohne sie kein Gewinn", async () => {
    const leer = (await zeitraeumeLesen({ zeiten: [M], tueren: ohneSaetze }))[M.key]; expect([leer.ohneLohn, leer.gewinn, leer.marge]).toEqual([true, null, null]);
    const mk = { "2026-11": agregatVon(R[0].res.zeilen), "2026-10": {} }, z = await zeitraeumeLesen({ zeiten: [M, K], tueren: { ...ohneSaetze, arbeitMonate: async () => mk } });
    expect(z[M.key].ohneLohn).toBe(false); expect(z[M.key].posten.find((p) => p.label === "Arbeitskosten").betrag).toBeCloseTo(R[0].res.summe.lohn, 1); expect([z[K.key].anteilig, z[K.key].ohneLohn]).toEqual([true, false]);
  });
  it("eine Quelle fällt : null, nie eine zu gute Zahl", async () => { expect(await zeitraeumeLesen({ zeiten: [M], tueren: { ...T, statistik: async () => null } })).toBe(null); expect(await zeitraeumeLesen({ zeiten: [M], tueren: { ...T, wochen: async () => { throw new Error("x"); } } })).toBe(null); });
  it("der Anteil der Woche : nach Stunden ; fehlt ein Monat, keiner", () => {
    const e = (id, d, b) => ({ id, date: new Date(`${d}T12:00:00`), baustelle: b, wirk: { zaehlt: true } }), einsaetze = [e(1, "2026-11-30", "A"), e(2, "2026-11-10", "A"), e(3, "2026-12-01", "A"), e(4, "2026-12-20", "B")], netBy = { 1: 60, 2: 180, 3: 60, 4: 60 };
    expect(wochenAnteil({ monate: { "2026-11": { A: 40000 }, "2026-12": { A: 10000, B: 5000, "#ohneBaustelle:buero": 2000 } }, einsaetze, netBy, von: "2026-11-30", bis: "2026-12-06" })).toEqual({ A: 20000, "#ohneBaustelle:buero": 1000 });
    expect(wochenAnteil({ monate: { "2026-11": { A: 1 } }, einsaetze, netBy, von: "2026-11-30", bis: "2026-12-06" })).toBe(null);
  });
});
