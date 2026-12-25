// REGLER-100 N° 2 (25.12.2026) — eine Einstellung ändert sich : hier und auf dem zweiten Gerät gilt der neue Wert sofort, nicht erst nach zehn Minuten.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const G = vi.hoisted(() => ({ wert: 72, faellt: false, rufe: 0 }));
vi.mock("../../../../supabase.js", () => ({ supabase: { rpc: async (n) => { if (n !== "zwilling_fristen_wirksam") return { data: null, error: { code: "PGRST202" } }; G.rufe += 1; return G.faellt ? { data: null, error: { code: "57014" } } : { data: { fristen: [{ art: "vorwarnung", element: "abfahrt", portee: "firma", portee_ref: "", wert: G.wert, einheit: "stunden", aktiv: true }] }, error: null }; } } }));
vi.mock("../schalter.js", async (o) => ({ ...(await o()), fristenWirkenAn: () => true }));
vi.mock("../../../../lib/refusVorab1218.js", async (o) => ({ ...(await o()), vorabRpc: (_n, _r, f) => f() }));
import { fristenGelesen, fristenSetzen, fristWirkt } from "../fristenWirken.js";
import { einstellungAbonnieren, einstellungGeaendert, einstellungHoeren, einstellungSofortAn, EINSTELLUNG_THEMA } from "../einstellungSofort1225.js";
const an = () => true, frist = () => fristWirkt("vorwarnung", "abfahrt", 72, { einheit: "stunden" });
beforeEach(() => { fristenSetzen(null); G.wert = 72; G.faellt = false; G.rufe = 0; }); afterEach(() => fristenSetzen(null));

describe("zwilling:einstellung_sofort_1225", () => {
  it("nur « an » zählt ; aus : nichts wird gelesen, gehört oder gemeldet", async () => {
    expect(einstellungSofortAn(() => true)).toBe(true); expect(einstellungSofortAn(() => undefined)).toBe(false); const f = vi.fn(), ab = einstellungAbonnieren(f), abo = vi.fn();
    expect(await einstellungGeaendert({ an: () => false })).toBe(false); einstellungHoeren({ an: () => false, abonnieren: abo })(); expect(f).not.toHaveBeenCalled(); expect(abo).not.toHaveBeenCalled(); expect(G.rufe).toBe(0); ab();
  });
  it("das zweite Gerät hatte 72 Stunden gelesen, das erste stellt 24 ein : ohne Signal bleibt 72 (zehn Minuten), mit Signal gilt 24, und dann erst werden die Bildschirme gerufen", async () => {
    await fristenGelesen(); expect(frist()).toBe(72); G.wert = 24; await fristenGelesen(); expect(frist()).toBe(72);
    let signal; const weg = vi.fn(), halt = einstellungHoeren({ an, abonnieren: (t, _k, { beiNachricht }) => { expect(t).toBe(EINSTELLUNG_THEMA); signal = beiNachricht; return weg; }, neu: () => einstellungGeaendert({ an }) }), gesehen = [], ab = einstellungAbonnieren(() => gesehen.push(frist()));
    signal(); await vi.waitFor(() => expect(gesehen).toEqual([24])); ab(); halt(); expect(weg).toHaveBeenCalled(); signal(); await Promise.resolve(); expect(G.rufe).toBe(2);
  });
  it("Lesung gefallen : der alte Wert gilt weiter, nichts erfunden ; die nächste Lesung fragt sofort wieder", async () => {
    await fristenGelesen(); G.wert = 24; G.faellt = true; await einstellungGeaendert({ an }); expect(frist()).toBe(72); G.faellt = false; await fristenGelesen(); expect(frist()).toBe(24);
  });
  it("drei Änderungen während einer Lesung : eine Lesung mehr, nicht drei ; ein Bildschirm, der fällt, hält die anderen nicht auf", async () => {
    const lesen = vi.fn(async () => { await new Promise((r) => setTimeout(r, 5)); }), f = vi.fn(), a1 = einstellungAbonnieren(() => { throw new Error("x"); }), a2 = einstellungAbonnieren(f); vi.spyOn(console, "warn").mockImplementation(() => {});
    await Promise.all([1, 2, 3].map(() => einstellungGeaendert({ an, lesen }))); expect(lesen).toHaveBeenCalledTimes(2); expect(f).toHaveBeenCalledTimes(2); a1(); a2(); vi.restoreAllMocks();
  });
});
