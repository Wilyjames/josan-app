// perf:app_tempo_1223 — la Tafel attend que la Lage se pose ; la Glocke demande ses destinataires en une fois.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { perfStartLeserSetzen } from "../imLeerlauf.js";
import { gemeinsamLesen, neueRuhe, RUHE_MS, HOECHSTENS_MS } from "../../modules/v2/ansicht/tafelNachweis1221/nachweisRuhig1223.js";
import { zieleLesen, _zieleVergessen } from "../../modules/zwillingRegler/ueberall.js";

const A = "1003c24b2b", C = "0f9497ef8b", D = "af8e64731c";
const an = () => perfStartLeserSetzen((k) => k === "perf:app_tempo_1223");
beforeEach(() => { vi.useFakeTimers(); _zieleVergessen(); });
afterEach(() => { perfStartLeserSetzen(null); vi.useRealTimers(); });

describe("start-ruhe", () => {
  it("AUS : la Tafel lit tout de suite, chacune la sienne", () => {
    const los = vi.fn(), lesen = vi.fn(async () => 1); neueRuhe()(los); expect(los).toHaveBeenCalledTimes(1);
    gemeinsamLesen("w", lesen); gemeinsamLesen("w", lesen); expect(lesen).toHaveBeenCalledTimes(2);
  });
  it("AN : six morceaux de Lage, une lecture ; sans repos, une au plus tard après HOECHSTENS_MS ; puis de nouveau", () => {
    an(); const los = vi.fn(), r = neueRuhe(); let halt = () => {};
    for (let i = 0; i < 6; i += 1) { halt(); halt = r(los); vi.advanceTimersByTime(300); }
    expect(los).toHaveBeenCalledTimes(0); vi.advanceTimersByTime(RUHE_MS); expect(los).toHaveBeenCalledTimes(1);
    for (let t = 0; t <= HOECHSTENS_MS + 300; t += 300) { halt(); halt = r(los); vi.advanceTimersByTime(300); }
    expect(los.mock.calls.length).toBeGreaterThanOrEqual(2);
    const vor = los.mock.calls.length; halt(); r(los)(); vi.advanceTimersByTime(9000); expect(los).toHaveBeenCalledTimes(vor);   // démontée : plus rien
  });
  it("AN : deux Tafeln au même moment, une lecture ; plus tard ou autre semaine, une neuve", async () => {
    an(); const lesen = vi.fn(async () => ({})); const [a, b] = await Promise.all([gemeinsamLesen("w", lesen), gemeinsamLesen("w", lesen)]);
    expect(a).toBe(b); expect(lesen).toHaveBeenCalledTimes(1); await gemeinsamLesen("w", lesen); await gemeinsamLesen("x", lesen); expect(lesen).toHaveBeenCalledTimes(3);
  });
  it("Glocke AN : une demande pour trois lignes du même instant, chacun reçoit les siennes ; tombée = rien pour personne ; AUS = trois", async () => {
    const rpc = vi.fn(async (_n, { p_ids }) => Object.fromEntries(p_ids.map((i) => [i, { profile: ["chefin"], von: i }])));
    an(); const p = Promise.all([zieleLesen([A], { rpc }), zieleLesen([C], { rpc }), zieleLesen([D], { rpc })]); await vi.advanceTimersByTimeAsync(30);
    const r = await p; expect(rpc).toHaveBeenCalledTimes(1); expect(rpc.mock.calls[0][1].p_ids).toEqual([A, C, D]); expect(r.map((x) => Object.keys(x))).toEqual([[A], [C], [D]]);
    _zieleVergessen(); const faul = vi.fn(async () => { throw new Error("x"); }); const q = Promise.all([zieleLesen([A], { rpc: faul }), zieleLesen([C], { rpc: faul })]); await vi.advanceTimersByTimeAsync(30); expect(await q).toEqual([{}, {}]);
    perfStartLeserSetzen(null); rpc.mockClear(); await Promise.all([zieleLesen([A], { rpc }), zieleLesen([C], { rpc }), zieleLesen([D], { rpc })]); expect(rpc).toHaveBeenCalledTimes(3);
  });
});
