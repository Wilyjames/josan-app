// ============================================================
//  11.11.2026 · AUDIT einsatzsteuerung — F19 (vitesse). `wochenBefund`
//  recalculait les doubles affectations de TOUTE la semaine pour CHAQUE
//  Schicht (quadratique : 40 Kästen × 12 lignes ≈ 0,5 s pour un budget écrit
//  de 50 ms). Il les calcule une fois par jour. Ce banc tient la PARITÉ : le
//  Befund de la semaine est, Schicht par Schicht, celui du brouillon isolé.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { planungsKontext, wochenBefund, befund, HINWEIS } from "../logic.js";

const MA = Array.from({ length: 12 }, (_, i) => ({ id: "m" + i, name: i < 2 ? "Thomas Beispiel" : "Person " + i, start: "10115 Berlin" }));
const k = planungsKontext({ stammdaten: { mitarbeiter: MA }, qualis: [] });
const zelle = (i, mitId = true) => ({ gemeldet: MA[i].name, maId: mitId ? MA[i].id : "", funktion: "Sipo" });
const leer = () => ({ gemeldet: "", funktion: "" });
const kasten = (titel, reihen) => ({ titles: Array(7).fill(titel), days: Array.from({ length: 7 }, () => ({ uhrzeit: "08:00-16:00" })), addr: "",
  pers: reihen.map((tage) => ({ perDay: Array.from({ length: 7 }, (_, d) => (tage[d] == null ? leer() : zelle(tage[d][0], tage[d][1] !== false))) })) });
const week = { tag: "KW47", monday: "2026-11-16", blocks: [
  kasten("Nord", [[[2], [2], null, [3]], [[4], null, [5, false]]]),
  kasten("Süd", [[[2], null, [5, false], [3]], [[0], [1], null, [6]]]),
  kasten("West", [[[4], [2], [5, false]]]) ] };

describe("wochenBefund — une fois par jour, même réponse", () => {
  it("les doubles affectations de la semaine sont trouvées (Person 2 lundi, Person 4 lundi, Person 3 jeudi…)", () => {
    const wb = wochenBefund(k, week);
    const doppelt = wb.schichten.flatMap((s) => s.b.filter((x) => x.code === HINWEIS.DOPPELT).map((x) => `${s.tag}:${x.wer}:${x.zahl}`));
    expect(doppelt).toContain("0:Person 2:2");
    expect(doppelt).toContain("0:Person 4:2");
    expect(doppelt).toContain("3:Person 3:2");
    expect(doppelt.filter((x) => x.startsWith("1:Person 2")).length).toBe(2);
  });
  it("chaque Schicht de la semaine rend exactement le Befund du brouillon isolé", () => {
    const wb = wochenBefund(k, week);
    expect(wb.schichten.length).toBeGreaterThan(8);
    for (const s of wb.schichten) {
      const b = week.blocks[s.bi];
      const posten = b.pers.map((p) => p.perDay[s.tag]).filter((z) => z.gemeldet).map((z) => ({ zelle: z, funktion: z.funktion }));
      const d = new Date(2026, 10, 16 + s.tag);
      const allein = befund(k, { datum: d, tag: s.tag, baustelle: s.baustelle, baustellenAdr: "", posten, woche: week });
      expect({ a: s.a, b: s.b, d: s.d, zahlen: s.zahlen }).toEqual({ a: allein.a, b: allein.b, d: allein.d, zahlen: allein.zahlen });
    }
  });
});
