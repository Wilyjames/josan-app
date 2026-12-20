// ============================================================
//  N2 · PASSE ÉCRANS POSE 2 (13.12.2026) — le Mitarbeiter ne frappe plus aux portes du bureau.
//   Scène (tête FUSION d3a3e0af2f + 64 clés) : chaque onglet MA → 403 zwilling_fristen_wirksam ; Heute → 403 sur
//   zwilling_fakten_lesen, _katalog_stand, _meine_ablaeufe, _regler_lesen, _autonomie_lesen, _autonomie_einheitlich
//   (Josan : josan:wissen_voll_1213 avec les clés du Zwilling). Le résultat était déjà « valeur d'hier » / null.
//   ① fristenAuffrischen : session « Mitarbeiter » (josan:anmelde-welt) → aucune lecture ; bureau → une lecture
//   ② un refus 42501/403 n'est plus redemandé à chaque appel ; une réussite reste lue comme avant
//   ③ Josan (quellen-zwilling) : drole null (le Mitarbeiter) → null sans appel ; drole posé → la porte est lue
//  À jouer en UTC puis en Europe/Berlin. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const rpc = vi.fn();
vi.mock("../../supabase.js", () => ({ supabase: { rpc: (...a) => rpc(...a) } }));
const verteilungLesen = vi.fn(async () => ({ zeilen: [] }));
const meineAblaeufeLesen = vi.fn(async () => ({ schritte: [] }));
vi.mock("../../modules/zwillingRegler/laden.js", () => ({ verteilungLesen: (...a) => verteilungLesen(...a), meineAblaeufeLesen: (...a) => meineAblaeufeLesen(...a) }));
const zustandLesen = vi.fn(async () => ({ fakten: [] }));
vi.mock("../../modules/zwillingZustand/laden.js", () => ({ zustandLesen: (...a) => zustandLesen(...a) }));

const KARTE = { "zwilling:fristen_wirken_1213": "an", "zwilling:leitstand_voll_1213": "an" };
function speicher(welt) {
  const ls = new Map(welt ? [["josan:anmelde-welt", JSON.stringify({ email: "ma@bank.test", welt })]] : []);
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  vi.stubGlobal("window", globalThis);
}
async function fristen(welt) {
  vi.resetModules(); speicher(welt);
  const F = await import("../../data/backendFlag.js"); F._readFromFuerBank(KARTE);
  const S = await import("../../lib/schalterKarte.js"); S.schalterLeserSetzen(() => KARTE);
  return import("../../modules/zwillingRegler/leitstand/fristenWirken.js");
}
const warten = () => new Promise((r) => setTimeout(r, 20));
vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); rpc.mockReset(); verteilungLesen.mockClear(); meineAblaeufeLesen.mockClear(); zustandLesen.mockClear(); });

describe("① ② fristenAuffrischen", () => {
  it("session Mitarbeiter : aucune lecture de zwilling_fristen_wirksam, la valeur d'hier", async () => {
    const W = await fristen("mitarbeiter");
    expect(W.fristWirkt("vorwarnung", "abfahrt", 72, { einheit: "stunden" })).toBe(72);
    await warten();
    expect(rpc).not.toHaveBeenCalled();
  });
  it("session bureau : la lecture part, la Frist réglée agit (comme avant)", async () => {
    rpc.mockResolvedValue({ data: { fristen: [{ art: "vorwarnung", element: "abfahrt", portee: "firma", wert: 96, einheit: "stunden" }] }, error: null });
    const W = await fristen("disposition");
    expect(W.fristWirkt("vorwarnung", "abfahrt", 72, { einheit: "stunden" })).toBe(72);
    await warten();
    expect(rpc).toHaveBeenCalledWith("zwilling_fristen_wirksam", {});
    expect(W.fristWirkt("vorwarnung", "abfahrt", 72, { einheit: "stunden" })).toBe(96);
  });
  it("sans choix rangé : comme avant (lecture)", async () => {
    rpc.mockResolvedValue({ data: { fristen: [] }, error: null });
    const W = await fristen(null);
    W.fristenAuffrischen(); await warten();
    expect(rpc).toHaveBeenCalledTimes(1);
  });
  it("refus 42501 : une seule requête, plus de nouvel essai ; la valeur d'hier reste", async () => {
    rpc.mockResolvedValue({ data: null, error: { code: "42501", message: "forbidden" } });
    const W = await fristen(null);
    for (let i = 0; i < 5; i++) { expect(W.fristWirkt("vorwarnung", "abfahrt", 72, { einheit: "stunden" })).toBe(72); await warten(); }
    expect(rpc).toHaveBeenCalledTimes(1);
  });
  it("témoin : une panne réseau (pas un refus) est redemandée comme avant", async () => {
    rpc.mockResolvedValue({ data: null, error: { code: "PGRST000", message: "netz" } });
    const W = await fristen(null);
    W.fristenAuffrischen(); await warten(); W.fristenAuffrischen(); await warten();
    expect(rpc).toHaveBeenCalledTimes(2);
  });
});

describe("③ Josan : les sources du bureau", () => {
  const BUERO = ["zwillingZustand", "zwillingKatalog", "zwillingMeineAblaeufe", "zwillingRegler", "zwillingAutonomie", "zwillingEineSkala"];
  it("drole null (le Mitarbeiter, sa personne) : null, aucune porte appelée", async () => {
    vi.resetModules(); speicher(null);
    const { QUELLEN } = await import("../../modules/assistent/wissen/quellen-zwilling.js");
    for (const n of BUERO) expect(await QUELLEN[n]({ drole: null, person: { name: "Testperson" } }), n).toBeNull();
    expect(zustandLesen).not.toHaveBeenCalled(); expect(verteilungLesen).not.toHaveBeenCalled(); expect(meineAblaeufeLesen).not.toHaveBeenCalled();
    expect(rpc).not.toHaveBeenCalled();
  });
  it("drole posé (bureau) : les portes sont lues comme avant", async () => {
    vi.resetModules(); speicher(null);
    const { QUELLEN } = await import("../../modules/assistent/wissen/quellen-zwilling.js");
    expect(await QUELLEN.zwillingZustand({ drole: "chefin" })).toEqual({ fakten: [] });
    expect(await QUELLEN.zwillingKatalog({ drole: "chefin" })).toEqual({ zeilen: [] });
    expect(await QUELLEN.zwillingMeineAblaeufe({ drole: "chefin" })).toEqual({ schritte: [] });
    expect(zustandLesen).toHaveBeenCalledTimes(1); expect(verteilungLesen).toHaveBeenCalledTimes(1); expect(meineAblaeufeLesen).toHaveBeenCalledTimes(1);
  });
});
