// ============================================================
//  11.11.2026 · revue maHeute (rev-maheute 7) — restes D2/D3 de l'audit.
//  App ouverte dimanche soir → lundi : la pastille Plan comptait l'ancienne semaine et l'en-tête
//  disait encore « So., 08.11.2026 · KW 45 » jusqu'au prochain rendu de l'hôte. La minuterie de
//  minuit (tagWechselUhr, branchée par useTagWechsel dans PlanPastille et KopfZeile) les relit.
//  Les bancs n'ont pas de DOM : on joue la minuterie elle-même avec l'horloge simulée.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { tagWechselUhr } from "../tagWechsel.js";
import { kopfDatum } from "../logic.js";

afterEach(() => vi.useRealTimers());

describe("rev-maheute 7 · le jour change à minuit sans rendu de l'hôte", () => {
  it("dimanche 23:58 : rien avant minuit, « 2026-11-09 » juste après, et l'en-tête relu dit lundi KW 46", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 10, 8, 23, 58));
    const tage = []; const stop = tagWechselUhr({ onWechsel: (t) => tage.push(t) });
    vi.advanceTimersByTime(119 * 1000); expect(tage).toEqual([]);
    vi.advanceTimersByTime(2 * 1000); expect(tage).toEqual(["2026-11-09"]);
    expect(kopfDatum(new Date())).toBe("Mo., 09.11.2026 · KW 46");
    stop();
  });
  it("se réarme : deux nuits de suite, deux changements", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 10, 9, 12, 0));
    const tage = []; const stop = tagWechselUhr({ onWechsel: (t) => tage.push(t) });
    vi.advanceTimersByTime(36 * 3600 * 1000 + 2000);   // mercredi 00:00:02
    expect(tage).toEqual(["2026-11-10", "2026-11-11"]);
    stop();
  });
  it("changement d'heure (dimanche 25.10.2026, 25 h) : sonne à minuit, pas à 23:00", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 9, 25, 12, 0));
    const tage = []; const stop = tagWechselUhr({ onWechsel: (t) => tage.push(t) });
    vi.advanceTimersByTime(12 * 3600 * 1000 - 5000); expect(tage).toEqual([]);   // 23:59:55
    vi.advanceTimersByTime(10 * 1000); expect(tage).toEqual(["2026-10-26"]);
    stop();
  });
  it("l'arrêt (démontage) coupe la minuterie : aucune fuite", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 10, 9, 23, 59));
    const f = vi.fn(); const stop = tagWechselUhr({ onWechsel: f });
    stop(); vi.advanceTimersByTime(48 * 3600 * 1000);
    expect(f).not.toHaveBeenCalled(); expect(vi.getTimerCount()).toBe(0);
  });
});
