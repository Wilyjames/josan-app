// ============================================================
//  REV-FUHRPARK 9 (11.11.2026) — même faute que F13, dans la CLOCHE : le
//  Wächter TÜV écrivait « TÜV ist ABGELAUFEN (2026-11-01). » et « TÜV läuft …
//  ab (2026-12-01). » — l'ISO brut sur le téléphone du conducteur et du
//  Fuhrpark. → « (01.11.2026) ». L'identifiant de la cloche (clé + destinataire)
//  ne dépend pas du texte et ne change pas. Le vrai Wächter, effet exécuté.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const Z = vi.hoisted(() => ({ query: null, sendeAlle: null }));
vi.mock("react", () => ({
  useEffect: (f) => { f(); }, useMemo: (f) => f(), useRef: (v) => ({ current: v }),
  useState: (i) => [typeof i === "function" ? i() : i, () => {}],
}));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => Z.query }));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { raeumeAuf: vi.fn(async () => {}), sendeAlle: (...a) => Z.sendeAlle(...a) },
}));
const warte = () => new Promise((r) => setTimeout(r, 0));
const tag = (t) => { const d = new Date(Date.now() + t * 86400000); return d.toISOString().slice(0, 10); };
const deutsch = (iso) => iso.split("-").reverse().join(".");

beforeEach(() => { Z.sendeAlle = vi.fn(async () => {}); });

describe("REV-FUHRPARK 9 · la cloche TÜV dit la date en allemand", () => {
  it("TÜV abgelaufen et TÜV bientôt : « (TT.MM.JJJJ) », jamais l'ISO ; ids inchangés", async () => {
    const { default: W } = await import("../../modules/fuhrpark/components/FuhrparkWaechter.jsx");
    const alt = tag(-10), bald = tag(20);
    Z.query = { isLoading: false, isSuccess: true, data: { fahrzeuge: [
      { id: "fa", kennzeichen: "XX-W 1", status: "verfuegbar", tuevBis: alt },
      { id: "fb", kennzeichen: "XX-W 2", status: "verfuegbar", tuevBis: bald }], zuordnungen: [], protokolle: [] } };
    W(); await warte(); await warte();
    const lot = Z.sendeAlle.mock.calls.flatMap((c) => c[0]);
    const a = lot.find((n) => n.id.startsWith(`fz-tuev:fa:${alt}:abgelaufen`));
    const b = lot.find((n) => n.id.startsWith(`fz-tuev:fb:${bald}:`));
    expect(a.text).toContain(`(${deutsch(alt)})`);
    expect(b.text).toContain(`(${deutsch(bald)})`);
    for (const n of lot) expect(n.text).not.toMatch(/\(\d{4}-\d{2}-\d{2}\)/);
  });
});
