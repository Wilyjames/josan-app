// 23.12.2026 (Z4) : wer am 1. des Vormonats gearbeitet hat, war für den Lohn gesperrt (« Prüfung nicht möglich ») : die App fragte erst ab dem 2.
import { describe, expect, it } from "vitest";
import { medizinFenster } from "../medizinUrteil.js";
import { berlinTagPlus } from "../../../lib/dates.js";
// planbar_medizinisch_fenster (20261106120500) : [min(T − 45, 1. des Vormonats), T + 62]
const server = (t) => { const [j, m] = t.split("-").map(Number), e = `${m === 1 ? j - 1 : j}-${String(m === 1 ? 12 : m - 1).padStart(2, "0")}-01`, u = berlinTagPlus(t, -45); return { von: u < e ? u : e, bis: berlinTagPlus(t, 62), erster: e }; };
describe("medizinFenster", () => {
  it("der 1. des Vormonats gehört dazu ; nie außerhalb dessen, was der Server annimmt (jeder Tag eines Jahres)", () => {
    for (let i = 0; i < 366; i += 1) { const t = berlinTagPlus("2026-12-01", i), f = medizinFenster(new Date(`${t}T12:00:00Z`)), s = server(t); expect(f.von <= s.erster, t).toBe(true); expect(f.von >= s.von, t).toBe(true); expect(f.bis < s.bis, t).toBe(true); }
  });
  it("24.12.2026 : ab 01.11.", () => expect(medizinFenster(new Date("2026-12-23T23:30:00Z")).von).toBe("2026-11-01"));
});
