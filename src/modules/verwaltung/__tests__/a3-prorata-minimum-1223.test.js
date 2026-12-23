// A3-PERSONAL · 23.12.2026 — der anteilige Urlaub geht nie unter den gesetzlichen Mindesturlaub (§§ 3, 4, 5 BUrlG).
// Vorher (Regel vom 11.11.) steht in jeder Zeile daneben : dieselbe Person, vorher und nachher.
import { describe, it, expect } from "vitest";
import { anspruchAnteilig, teilurlaubMonate, volleMonate, anteilRunden } from "../urlaubAnteilig.js";
const J = 2026, V = { vertrag: "vollzeit_168" };
const gestern = (std, ein, aus) => { const n = volleMonate(ein, aus, J); return n == null || n >= 12 ? std : anteilRunden((std * n) / 12); };

//        Anspruch, Eintritt, Austritt, gestern, heute, Regel
const FAELLE = [
  [24, "2026-03-15", null, 18, 23, "§ 4 : Wartezeit erfüllt, Mindesturlaub ganz ; nur 4 Tage darüber anteilig"],
  [20, "2026-03-15", null, 15, 20, "§ 4 : genau der Mindesturlaub, nichts zu kürzen"],
  [30, "2026-02-01", null, 28, 29.17, "§ 4 : 20 + 10 × 11/12"],
  [24, "2026-06-30", null, 12, 22, "§ 4 : Eintritt am 30.06. zählt noch zur ersten Hälfte"],
  [24, "2026-07-01", null, 12, 12, "§ 5 Abs. 1 a : Eintritt nach dem 30.06."],
  [24, "2026-10-01", null, 6, 6, "§ 5 Abs. 1 a"],
  [24, "2019-04-01", "2026-06-30", 12, 12, "§ 5 Abs. 1 c : Austritt in der ersten Hälfte"],
  [24, "2019-04-01", "2026-07-01", 12, 22, "§ 4 : Austritt nach dem 30.06."],
  [24, "2019-04-01", "2026-08-15", 14, 22.33, "§ 4 : Austritt nach dem 30.06."],
  [24, null, "2026-08-15", 14, 22.33, "Eintritt unbekannt : wie ein altes Arbeitsverhältnis"],
  [24, "2026-03-15", "2026-08-31", 10, 10, "§ 5 Abs. 1 b : weniger als sechs Monate"],
  [24, "2026-01-01", "2026-11-30", 22, 24, "§ 4 : 20 + 4 × 11/12 = 23,67, nach § 5 Abs. 2 aufgerundet"],
  [20, "2026-03-15", "2026-08-14", 7, 8.33, "§ 5 Abs. 1 b : fünf Monate Vertrag, nur vier ganze Kalendermonate ; 20 × 5/12"],
  [24, "2025-10-15", "2026-02-14", 2, 3.33, "§ 5 Abs. 1 b, im Vorjahr begonnen : zwei Monate Vertrag in 2026 ; 20 × 2/12"],
  [24, "2026-05-10", "2026-05-20", 0, 0, "kein voller Monat"],
  [24, "2024-03-15", null, 24, 24, "ganzes Jahr"], [24, "2026-01-01", null, 24, 24, "ganzes Jahr"],
];
describe("anteiliger Urlaub und Mindesturlaub", () => {
  it.each(FAELLE)("%d Tage, Eintritt %s, Austritt %s : gestern %d, heute %d — %s", (std, ein, aus, vorher, nachher) => {
    expect(gestern(std, ein, aus)).toBe(vorher === 28 ? 28 : vorher);
    expect(anspruchAnteilig(std, { ...V, eintritt: ein, austritt: aus }, J)).toBe(nachher);
  });
  it("über alle Eintritts- und Austrittstage : nie unter dem Minimum, nie über dem Anspruch, nie weniger als gestern", () => {
    const tag = (n) => new Date(Date.UTC(2026, 0, 1 + n)).toISOString().slice(0, 10);
    for (const std of [12, 20, 24, 30]) for (let a = 0; a < 365; a++) for (const paar of [[tag(a), null], ["2019-04-01", tag(a)], [tag(a), "2026-09-20"], ["2025-11-10", tag(a)]]) {
      const [ein, aus] = paar; if (aus && ein > aus) continue;
      const w = anspruchAnteilig(std, { ...V, eintritt: ein, austritt: aus }, J), min = Math.min(20, std), teil = teilurlaubMonate(ein, aus, J);
      expect(w, `${std} ${ein} ${aus}`).toBeGreaterThanOrEqual(teil == null ? min : Math.floor(((min * teil) / 12) * 100) / 100);
      expect(w, `${std} ${ein} ${aus}`).toBeLessThanOrEqual(std); expect(w).toBeGreaterThanOrEqual(gestern(std, ein, aus));
    }
  });
});
