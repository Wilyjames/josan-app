// ============================================================
//  AUDIT A2 (30.11.2026) · défaut 2 (bedarfGlocke.js:19-25) — la cloche « braucht ein Fahrzeug » ne lisait que
//  `geladen` : sur une lecture TOMBÉE (`fahrzeuge: []` servi comme un succès), elle calculait un besoin sans
//  véhicule et `raeumeAuf` retirait des cloches encore vraies. Le hook, effet exécuté. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const Z = vi.hoisted(() => ({ sendeAlle: vi.fn(async () => []), raeumeAuf: vi.fn(async () => ({ entfernt: 0, ids: [] })) }));
vi.mock("react", async (orig) => ({ ...(await orig()),
  useEffect: (f) => { f(); }, useMemo: (f) => f(), useRef: (v) => ({ current: v }),
  useState: (i) => [typeof i === "function" ? i() : i, () => {}],
}));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => d === "fuhrpark:bedarf_glocke" }));
vi.mock("../../modules/notifications/repository.js", () => ({ notificationsRepository: { sendeAlle: Z.sendeAlle, raeumeAuf: Z.raeumeAuf } }));
const { useFahrzeugBedarfGlocke } = await import("../../modules/fuhrpark/bedarfGlocke.js");
const warte = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => { Z.sendeAlle.mockClear(); Z.raeumeAuf.mockClear(); });

describe("Fuhrpark · Bedarf : une lecture tombée n'est pas une flotte vide", () => {
  const data = { weeks: [{ monday: "2026-11-30", blocks: [] }], stammdaten: { mitarbeiter: [] } };
  it("fp.geladen ET fp.lesefehler → aucun envoi, aucun retrait", async () => {
    useFahrzeugBedarfGlocke({ fp: { geladen: true, lesefehler: true, fahrzeuge: [], zuordnungen: [], fuehrerscheine: {} }, data, mitarbeiter: [] });
    await warte(); await warte();
    expect(Z.raeumeAuf).not.toHaveBeenCalled();
    expect(Z.sendeAlle).not.toHaveBeenCalled();
  });
  it("contre-preuve : lecture réussie → la sentinelle range (raeumeAuf appelé)", async () => {
    useFahrzeugBedarfGlocke({ fp: { geladen: true, lesefehler: false, fahrzeuge: [], zuordnungen: [], fuehrerscheine: {} }, data, mitarbeiter: [] });
    await warte(); await warte();
    expect(Z.raeumeAuf).toHaveBeenCalled();
  });
});
