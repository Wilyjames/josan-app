// ============================================================
//  M1.ba-10 (11.11.2026) — T-09 (routée par M2.audit-transverse) : témoins
//  autour de la correction « le battement relit le tampon partagé ».
//  Le banc rouge d'origine est src/__tests__/audit-transverse-1111/T-09-…
//  (deux onglets, B actif : A ne déconnecte pas). Ici : ① un onglet SEUL
//  se ferme toujours à l'échéance ; ② un tampon d'un AUTRE compte ne
//  prolonge rien ; ③ un tampon dans le futur (horloge d'un autre onglet
//  faussée) ne repousse pas l'échéance au-delà de « maintenant ».
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, default: R, useRef: (v) => ({ current: v }), useState: (v) => [v, () => {}], useEffect: (fn) => { fn(); } };
});
import SitzungsWache from "../SitzungsWache.jsx";
import { stempelSchreiben } from "../../lib/sitzungsStempel.js";
import { SITZUNG_FRIST_MS } from "../../lib/sitzungsablauf.js";

afterEach(() => { vi.useRealTimers(); delete globalThis.window; });
function aufbau() {
  vi.useFakeTimers(); const T0 = Date.parse("2026-11-11T08:00:00Z"); vi.setSystemTime(T0);
  let takt = null;
  globalThis.window = { addEventListener() {}, removeEventListener() {}, setInterval: (f) => { takt = f; return 1; }, clearInterval() {} };
  const daten = new Map();
  const speicher = { getItem: (k) => daten.get(k) ?? null, setItem: (k, v) => daten.set(k, v), removeItem: (k) => daten.delete(k) };
  const onAbmelden = vi.fn();
  SitzungsWache({ onAbmelden, speicher, kontoLesen: () => "konto-1", taktMs: 5000 });
  return { T0, takt: () => takt(), speicher, onAbmelden };
}
const MIN = Math.ceil(SITZUNG_FRIST_MS / 60000);

describe("ba-10 · T-09 · témoins du tampon partagé", () => {
  it("① un onglet seul, sans geste, se ferme à l'échéance", () => {
    const a = aufbau();
    for (let m = 1; m <= MIN + 1; m++) { vi.setSystemTime(a.T0 + m * 60000); a.takt(); }
    expect(a.onAbmelden).toHaveBeenCalledTimes(1);
  });
  it("② le tampon d'un autre compte ne prolonge rien", () => {
    const a = aufbau();
    for (let m = 1; m <= MIN + 1; m++) { vi.setSystemTime(a.T0 + m * 60000); stempelSchreiben(a.speicher, "konto-2", a.T0 + m * 60000); a.takt(); }
    expect(a.onAbmelden).toHaveBeenCalledTimes(1);
  });
  it("③ un tampon dans le futur ne repousse pas l'échéance au-delà de maintenant", () => {
    const a = aufbau();
    stempelSchreiben(a.speicher, "konto-1", a.T0 + 10 * 3600000);   // dix heures d'avance
    vi.setSystemTime(a.T0 + 60000); a.takt();                      // lu, ramené à « maintenant »
    a.speicher.removeItem("josan_sitzung_letzte");
    for (let m = 2; m <= MIN + 2; m++) { vi.setSystemTime(a.T0 + m * 60000); a.takt(); }
    expect(a.onAbmelden).toHaveBeenCalledTimes(1);
  });
});
