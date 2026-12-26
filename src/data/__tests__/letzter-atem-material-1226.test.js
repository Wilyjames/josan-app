// Z3 26.12.2026 (netz:nicht_warten_1226) — der Material-Manager schließt die App im Tunnel : seine Eingabe bleibt auf SEINEM Gerät, ohne das ganze Planrecht. Erfundene Daten.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const t = vi.hoisted(() => ({ frei: false, gefragt: 0, atem: vi.fn(() => true) }));
vi.mock("../../lib/torwache.js", async (echt) => ({ ...(await echt()), torWache: () => () => { t.gefragt++; if (!t.frei) throw new Error("Zugriff verweigert"); return true; } }));
vi.mock("../../lib/planFunkloch.js", async (echt) => ({ ...(await echt()), funklochLetzterAtem: t.atem }));
const TAG = "21.12-27.12.26", WOCHE = { tag: TAG, blocks: [] };
let P; beforeEach(async () => { t.gefragt = 0; t.atem.mockClear(); t.atem.mockReturnValue(true); P = (await import("../repositories/planung.js")).planungRepository; }); afterEach(() => vi.restoreAllMocks());
describe("letzter Atem ohne Planrecht", () => {
  it("die Eingabe liegt da, niemand fragt nach dem Recht", () => { expect(P.vormerkenWeek(TAG, WOCHE)).toBe(true); expect(t.atem).toHaveBeenCalledWith(TAG, WOCHE); expect(t.gefragt).toBe(0); });
  it("AUS (kein letzter Atem) : der Weg von gestern, mit seiner Wache", async () => { t.atem.mockReturnValue(false); let r; try { r = await P.vormerkenWeek(TAG, WOCHE); } catch (e) { r = e; } expect(t.gefragt).toBe(1); expect(r).not.toBe(true); });
});
