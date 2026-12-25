// REGLER-100 N° 2 (25.12.2026) — eine Einstellung ändert sich : hier und auf dem zweiten Gerät gilt der neue Wert sofort, nicht erst nach zehn Minuten.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const G = vi.hoisted(() => ({ wert: 72, faellt: false, rufe: 0 }));
vi.mock("../../../../supabase.js", () => ({ supabase: { rpc: async (n) => { if (n !== "zwilling_fristen_wirksam") return { data: null, error: { code: "PGRST202" } }; G.rufe += 1; return G.faellt ? { data: null, error: { code: "57014" } } : { data: { fristen: [{ art: "vorwarnung", element: "abfahrt", portee: "firma", portee_ref: "", wert: G.wert, einheit: "stunden", aktiv: true }] }, error: null }; } } }));
vi.mock("../schalter.js", async (o) => ({ ...(await o()), fristenWirkenAn: () => true }));
vi.mock("../../../../lib/refusVorab1218.js", async (o) => ({ ...(await o()), vorabRpc: (_n, _r, f) => f() }));
import { fristenGelesen, fristenSetzen, fristWirkt } from "../fristenWirken.js";
import { einstellungAbonnieren, einstellungNachlesen, einstellungGeaendert, einstellungHoeren, einstellungSofortAn, EINSTELLUNG_THEMA } from "../einstellungSofort1225.js";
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
    signal(); await vi.waitFor(() => expect(gesehen).toEqual([24]), 10000); ab(); halt(); expect(weg).toHaveBeenCalled(); signal(); await Promise.resolve(); expect(G.rufe).toBe(2);
  });
  it("Lesung gefallen : der alte Wert gilt weiter, nichts erfunden ; die nächste Lesung fragt sofort wieder", async () => {
    await fristenGelesen(); G.wert = 24; G.faellt = true; await einstellungGeaendert({ an }); expect(frist()).toBe(72); G.faellt = false; await fristenGelesen(); expect(frist()).toBe(24);
  });
  it("drei Änderungen während einer Lesung : eine Lesung mehr, nicht drei ; ein Bildschirm, der fällt, hält die anderen nicht auf", async () => {
    const lesen = vi.fn(async () => { await new Promise((r) => setTimeout(r, 5)); }), f = vi.fn(), a1 = einstellungAbonnieren(() => { throw new Error("x"); }), a2 = einstellungAbonnieren(f); vi.spyOn(console, "warn").mockImplementation(() => {});
    await Promise.all([1, 2, 3].map(() => einstellungGeaendert({ an, lesen }))); expect(lesen).toHaveBeenCalledTimes(2); expect(f).toHaveBeenCalledTimes(2); a1(); a2(); vi.restoreAllMocks();
  });
  it("eine Lesung, die vor der Änderung losging, bringt den alten Wert nicht zurück", async () => {
    G.wert = 72; const alt = fristenGelesen(); G.wert = 24; await einstellungGeaendert({ an }); await alt; expect(frist()).toBe(24); expect(G.rufe).toBe(2);
  });
  it("ein Niveau, das ein anderes Gerät senkt, gilt hier sofort ; nicht gelesen : null, dann fragt der Lauf vor dem Handeln neu", async () => {
    const L = await import("../../../../lib/vernetzung/leser.js"), R = await import("../../../../lib/vernetzung/leserRpc.js"), { VERNETZUNG_SCHALTER } = await import("../../../../lib/vernetzung/stufe.js"); let stufe = 4, faellt = false;
    L.vernetzungLeserKarteSetzen((k) => [VERNETZUNG_SCHALTER, L.KETTE_SCHALTER].includes(k)); R._leserRpcSetzen({ q: { an: () => false, akteur: () => null, warten: () => false }, rpc: async () => (faellt ? { data: null, error: { message: "weg" } } : { data: { stufen: { "x.a": { stufe, quelle: "eigen" } } }, error: null }) });
    try {
      await einstellungGeaendert({ an }); expect(L.ablaufStufen()).toEqual({ "x.a": { stufe: 4, quelle: "eigen" } }); stufe = 1; await einstellungGeaendert({ an }); expect(L.ablaufStufen()["x.a"].stufe).toBe(1);
      faellt = true; await einstellungGeaendert({ an }); expect(L.ablaufStufen()).toBe(null);
    } finally { L.vernetzungLeserKarteSetzen(null); R._leserRpcSetzen(); L.ablaufStufenSetzen(null); }
  });
  it("eine offene Seite liest neu ; fällt die Lesung, bleibt stehen, was da steht ; geschlossen : nichts mehr", async () => {
    let r = { fristen: [1] }; const gesehen = [], ab = einstellungNachlesen(async () => r, (x) => gesehen.push(x)); await einstellungGeaendert({ an, lesen: async () => {} }); await vi.waitFor(() => expect(gesehen).toEqual([{ fristen: [1] }]));
    r = { fehler: true }; await einstellungGeaendert({ an, lesen: async () => {} }); await new Promise((x) => setTimeout(x, 5)); expect(gesehen).toHaveLength(1); r = { fristen: [2] }; ab(); await einstellungGeaendert({ an, lesen: async () => {} }); await new Promise((x) => setTimeout(x, 5)); expect(gesehen).toHaveLength(1);
  });
});
