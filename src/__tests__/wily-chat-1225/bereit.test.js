// 25.12.2026 — die erste Frage aus einem Chat wartet, bis Wily gelesen hat ; nie endlos.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { wennBereit, wirtBereit, _wirtBereitZurueck } from "../../modules/assistent/wirtBereit1225.js";
import { quellenNamen } from "../../modules/assistent/wissen/useWissenQuellen.js";
import { fragenTuerLaden } from "../../lib/assistent/wissen/fragen/tuer.js";
import { trainiertLaden } from "../../modules/assistent/trainiert1225.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js";

beforeEach(() => { vi.useFakeTimers(); _wirtBereitZurueck(); }); afterEach(() => { vi.useRealTimers(); _wirtBereitZurueck(); schalterLeserSetzen(null); _readFromFuerBank({}); });
describe("die Frage des Wirts", () => {
  it("alles da : sofort, im selben Augenblick", () => { const tun = vi.fn(); wennBereit(() => true, tun); expect(tun).toHaveBeenCalledTimes(1); });
  it("noch nicht da : sobald es da ist, einmal", async () => { let da = false; const tun = vi.fn(); wennBereit(() => da, tun); await vi.advanceTimersByTimeAsync(900); expect(tun).not.toHaveBeenCalled(); da = true; await vi.advanceTimersByTimeAsync(5000); expect(tun).toHaveBeenCalledTimes(1); });
  it("kommt es nie : nach der Frist doch, und die nächste wartet nicht mehr", async () => { const tun = vi.fn(); wennBereit(() => false, tun, { ms: 1000 }); await vi.advanceTimersByTimeAsync(1200); expect(tun).toHaveBeenCalledTimes(1); wennBereit(() => false, tun); expect(tun).toHaveBeenCalledTimes(2); });
  it("angehalten : nichts wird gestellt", async () => { const tun = vi.fn(); wennBereit(() => false, tun, { ms: 1000 })(); await vi.advanceTimersByTimeAsync(3000); expect(tun).not.toHaveBeenCalled(); });
  it("Schlüssel aus : niemand wartet ; an : erst die Leser, dann jede Quelle (auch eine, die nicht lesbar war)", async () => {
    vi.useRealTimers(); expect(wirtBereit({})).toBe(true); const K = { "josan:zwilling_eins_1223": "an", "josan:wissen_voll_1213": "an", "josan:wily_trainiert_1225": "an" }; schalterLeserSetzen(() => K); _readFromFuerBank(K);
    const voll = Object.fromEntries(quellenNamen().map((n) => [n, null])); expect(wirtBereit(voll)).toBe(false); await fragenTuerLaden(); await trainiertLaden();
    expect(wirtBereit(voll)).toBe(true); expect(wirtBereit({})).toBe(false); const fast = { ...voll }; delete fast[quellenNamen()[0]]; expect(wirtBereit(fast)).toBe(false);
  }, 60000);
});
