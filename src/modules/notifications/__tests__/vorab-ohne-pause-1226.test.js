// Z3 26.12.2026 (netz:nicht_warten_1226) — das Netz ist wieder da : die vorgemerkte Glocke geht sofort raus, auch nach zwei gescheiterten Versuchen. Erfundene Daten.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
const f = vi.hoisted(() => ({ netz: true, rufe: [] }));
vi.mock("../../../data/backendFlag.js", async (echt) => ({ ...(await echt()), backendFuer: (d) => (d === "notifications" ? "tables" : "kv"), kvAus: (d) => d === "notifications", karteGelesen: () => true }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { getSession: async () => ({ data: { session: { user: { id: "u1" } } } }) }, rpc: async (nom) => {
  f.rufe.push(nom); if (nom === "glocke_unveraendert_lesen") return { data: { unveraendert: [], ohne_empfaenger: [] }, error: null };
  return f.netz ? { data: { geschrieben: 1, empfaenger: 1, unveraendert: 0 }, error: null } : { data: null, error: { message: "Failed to fetch" }, status: 0 }; } } }));
import { notificationsRepository, glockenNachholen } from "../repository.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { anzahl } from "../warteschlange.js";
const gesendet = () => f.rufe.filter((x) => x === "glocke_senden").length;
beforeEach(() => { const m = new Map(), ls = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; vi.stubGlobal("localStorage", ls); vi.stubGlobal("window", { localStorage: ls, addEventListener: () => {}, removeEventListener: () => {} }); vi.spyOn(console, "warn").mockImplementation(() => {}); schalterLeserSetzen(() => ({ "netz:nicht_warten_1226": "an" })); });
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });
describe("nach der Rückkehr des Netzes", () => {
  it("zweimal gescheitert, dann Netz : beim nächsten Nachspielen läutet sie, ohne die Sendepause abzuwarten", async () => {
    f.netz = false; await notificationsRepository.sende({ id: "g1", an: "ma:m1", typ: "x", titel: "T", text: "t", prioritaet: "kritisch" }).catch(() => {}); expect(anzahl()).toBe(1);
    const spaeter = Date.now() + 5000; vi.spyOn(Date, "now").mockImplementation(() => spaeter); await glockenNachholen({ sofort: true }); await glockenNachholen({ sofort: true }); expect(anzahl()).toBe(1);
    const vorher = gesendet(); f.netz = true; await glockenNachholen({ sofort: true }); expect(gesendet()).toBe(vorher + 1); expect(anzahl()).toBe(0);
  });
});
