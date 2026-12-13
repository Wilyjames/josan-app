// ============================================================
//  Z1-HF4 (13.12.2026) — clé zwilling:verteilung_sofort_1213, côté navigateur (laden.js, contre-audit l. 185).
//   ① AUS : aucun appel au serveur, aucune relecture
//   ② AN : premier tampon = mémorisé sans relire ; même tampon = rien ; tampon changé = UNE relecture du catalogue
//   ③ tampon illisible (erreur, null) : rien ne se passe (la relecture de 5 min reste)
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});
import { stempelPruefen, _stempelZuruecksetzen, SOFORT_SCHALTER, STEMPEL_MS, NEU_LESEN_MS } from "../laden.js";

beforeEach(() => { KARTE.an.clear(); _stempelZuruecksetzen(); });
const welt = (folge) => { const rufe = []; let i = 0; return { rufe, rpc: async (n) => { rufe.push(n); const v = folge[Math.min(i++, folge.length - 1)]; if (v instanceof Error) throw v; return v; } }; };

describe("zwilling:verteilung_sofort_1213 · laden.js", () => {
  it("① AUS : rien ne part", async () => {
    const w = welt(["a"]); const neu = vi.fn();
    expect(await stempelPruefen({ rpc: w.rpc, neu })).toBe(false);
    expect(w.rufe).toEqual([]); expect(neu).not.toHaveBeenCalled();
  });
  it("② AN : relit seulement quand le tampon change", async () => {
    KARTE.an.add(SOFORT_SCHALTER);
    const w = welt(["a", "a", "b", "b", "c"]); const neu = vi.fn(async () => null);
    const r = [];
    for (let i = 0; i < 5; i++) r.push(await stempelPruefen({ rpc: w.rpc, neu }));
    expect(r).toEqual([false, false, true, false, true]);
    expect(neu).toHaveBeenCalledTimes(2);
    expect(w.rufe.every((n) => n === "zwilling_verteilung_stempel")).toBe(true);
    expect(STEMPEL_MS).toBeLessThan(NEU_LESEN_MS);
  });
  it("③ tampon illisible : rien", async () => {
    KARTE.an.add(SOFORT_SCHALTER);
    const w = welt(["a", new Error("x"), null, "a"]); const neu = vi.fn();
    for (let i = 0; i < 4; i++) expect(await stempelPruefen({ rpc: w.rpc, neu })).toBe(false);
    expect(neu).not.toHaveBeenCalled();
  });
});
