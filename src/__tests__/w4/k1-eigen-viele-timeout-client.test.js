// ============================================================
//  K1-FEHLER-EIGEN-VIELE (30.10.2026) — EIN 500 BEIM SAMMELLESEN VERLIERT
//  NICHTS UND HÄNGT NICHT.
//  Prod 20:05Z : `rpc/app_state_eigen_viele_lesen` → 500 « canceling statement
//  due to statement timeout » (57014). Vorher warf eigenVieleLesen das ganze
//  Bündel weg : getViele (supabase.js) warf, keine Part kam an.
//   ① 57014 / 500 auf dem Bündel : halbieren und neu lesen, zuletzt einzeln —
//     ALLE Parts kommen an, byte für byte die Antwort des Servers ;
//   ② der Server schafft nur kleine Bündel : die Stückelung findet sie ;
//   ③ 502/503/504 ebenso ; ein Einzelaufruf, der scheitert, kommt beim
//     Aufrufer an (kein stilles Loch, kein ewiger Spinner) ;
//   ④ andere Fehler (42501, Abbruch) : sofort beim Aufrufer, kein Wiederholen ;
//   ⑤ endlich : höchstens 2n − 1 Bündelaufrufe für n Schlüssel.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { eigenVieleLesen, _eigenVieleVergessen } from "../../lib/kvEigen.js";

const KEYS = ["app:stammdaten", "state:antraege", "state:msgs", "state:anwesen", "state:ln", "state:psaq",
  ...Array.from({ length: 15 }, (_, i) => "plan:week:w" + i)];
const teilVon = (k) => ({ value: JSON.stringify({ k }), version: k.length });
const erwartet = (keys) => Object.fromEntries(keys.map((k) => [k, { value: JSON.stringify({ k }), version: k.length, da: true }]));
const fehler = (code, status) => ({ data: null, error: { code, message: code === "57014" ? "canceling statement due to statement timeout" : "x" }, status });

/** Ein Server, der Bündel über `max` Schlüssel mit `zuSchwer` beantwortet ; einzeln immer. */
function server({ max = 0, zuSchwer = fehler("57014", 500), einzeln = (k) => ({ data: teilVon(k), error: null }) } = {}) {
  const rpc = vi.fn(async (name, args) => {
    if (name === "app_state_eigen_lesen") return einzeln(args.p_key);
    if (args.p_keys.length > max) return zuSchwer;
    return { data: Object.fromEntries(args.p_keys.map((k) => [k, teilVon(k)])), error: null };
  });
  return { rpc, buendel: () => rpc.mock.calls.filter(([n]) => n === "app_state_eigen_viele_lesen").map(([, a]) => a.p_keys.length),
    einzeln: () => rpc.mock.calls.filter(([n]) => n === "app_state_eigen_lesen").length };
}
const mitStatus = (e, status) => Object.assign(new Error(e.message), { code: e.code, status });
beforeEach(() => { _eigenVieleVergessen(); });

describe("K1-FEHLER-EIGEN-VIELE : eigenVieleLesen stückelt bei 500/57014", () => {
  it("① Bündel immer 57014 : einzeln, alle Parts da", async () => {
    const c = server({ max: 0 });
    await expect(eigenVieleLesen(c, KEYS, { mitStatus })).resolves.toEqual(erwartet(KEYS));
    expect(c.einzeln()).toBe(KEYS.length);
  });

  it("② Server schafft ≤ 4 : die Stückelung findet Bündel von ≤ 4, nichts einzeln", async () => {
    const c = server({ max: 4 });
    await expect(eigenVieleLesen(c, KEYS, { mitStatus })).resolves.toEqual(erwartet(KEYS));
    expect(c.einzeln()).toBe(0);
    expect(c.buendel()[0]).toBe(KEYS.length);
    expect(c.buendel().filter((n) => n <= 4).reduce((s, n) => s + n, 0)).toBe(KEYS.length);
  });

  it("③ 502/503/504 ebenso ; ein Einzelaufruf, der scheitert, kommt beim Aufrufer an", async () => {
    for (const st of [500, 502, 503, 504]) {
      _eigenVieleVergessen();
      const c = server({ max: 2, zuSchwer: fehler("PGRST000", st) });
      await expect(eigenVieleLesen(c, KEYS, { mitStatus }), String(st)).resolves.toEqual(erwartet(KEYS));
    }
    const c = server({ max: 0, einzeln: (k) => (k === "state:msgs" ? fehler("57014", 500) : { data: teilVon(k), error: null }) });
    await expect(eigenVieleLesen(c, KEYS, { mitStatus })).rejects.toMatchObject({ code: "57014", status: 500 });
  });

  it("④ andere Fehler : sofort beim Aufrufer, kein Wiederholen", async () => {
    for (const z of [fehler("42501", 403), { data: null, error: { code: "20", message: "AbortError" }, status: 0 }]) {
      const c = server({ max: 0, zuSchwer: z });
      await expect(eigenVieleLesen(c, KEYS, { mitStatus })).rejects.toMatchObject({ code: z.error.code });
      expect(c.rpc).toHaveBeenCalledTimes(1);
    }
  });

  it("⑤ endlich : höchstens 2n − 1 Bündelaufrufe, und über 64 je Teil getrennt", async () => {
    const c = server({ max: 0 });
    await eigenVieleLesen(c, KEYS, { mitStatus });
    expect(c.buendel().length).toBeLessThanOrEqual(2 * KEYS.length - 1);
    const viele = Array.from({ length: 70 }, (_, i) => "plan:week:v" + i);
    const d = server({ max: 64 });
    await expect(eigenVieleLesen(d, viele, { mitStatus })).resolves.toEqual(erwartet(viele));
    expect(d.buendel()).toEqual([64, 6]);
  });
});
