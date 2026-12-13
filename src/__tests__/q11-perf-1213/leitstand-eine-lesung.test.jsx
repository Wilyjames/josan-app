// ============================================================
//  Q11 PERF (13.12.2026) — Leitstand : UNE lecture en vol par (jour, profil).
//  Mesuré (scène q11, master, Lage avec zwilling:leitstand_voll_1213) : Leitstand et ProfilZieleVoll lisaient
//  chacun tout (zwilling_soll_lesen, zwilling_kette_woche_lesen, plan_wochen_lesen, plan:week ×3) — 4 lectures
//  doublées à chaque ouverture, et vorwocheSichern écrivait l'historique deux fois au démarrage.
//   ① geteilteLesung : deux appels concurrents → f une fois, le MÊME résultat aux deux ;
//   ② revenue, la lecture est oubliée : l'appel suivant relit ;
//   ③ un échec arrive aux deux appelants, puis est oublié (pas de panne collée) ;
//   ④ le crochet : deux consommateurs montés ensemble (portes par défaut) → une seule lecture, mêmes données ;
//      `porten`, `lesen` et le geste `neu()` relisent eux-mêmes (comportement d'avant).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

// Ni jsdom ni testing-library dans ce dépôt : React est simulé — useState rend [valeur, setter enregistré],
// useEffect garde l'effet ; le banc lance les effets des deux consommateurs ENSEMBLE (comme un même rendu).
const EFFEKTE = []; const GESETZT = [];
vi.mock("react", () => ({ useState: (v) => [v, (x) => GESETZT.push(typeof x === "function" ? x(0) : x)], useEffect: (f) => { EFFEKTE.push(f); } }));

const rpcAufrufe = [];
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (name) => { rpcAufrufe.push(name);
  if (name === "zwilling_soll_lesen") return { data: { soll: [] }, error: null };
  if (name === "zwilling_kette_woche_lesen") return { data: { zeilen: [] }, error: null };
  return { data: {}, error: null }; } } }));
vi.mock("../../lib/storage.js", () => ({ sGet: async () => null }));
vi.mock("../../data/repositories/planung.js", () => ({ planungRepository: { listWeeks: async () => { rpcAufrufe.push("listWeeks"); return []; } }, wochenLesen: async () => [] }));
vi.mock("../../modules/zwillingRegler/leitstand/schalter.js", () => ({ leitstandAn: () => true, fristenWirkenAn: () => false }));

const { geteilteLesung, useLeitstandDaten } = await import("../../modules/zwillingRegler/leitstand/laden.js");
const warte = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => { rpcAufrufe.length = 0; EFFEKTE.length = 0; GESETZT.length = 0; });
/** Deux consommateurs « montés » ensemble : leurs effets partent dans le même tour. */
async function zweiMontieren(opts = {}) {
  useLeitstandDaten("2026-12-13", { profil: "statistiker", ...opts }); useLeitstandDaten("2026-12-13", { profil: "statistiker", ...opts });
  const fx = EFFEKTE.splice(0); fx.forEach((f) => f());
  for (let i = 0; i < 20; i++) await warte();
  await new Promise((r) => setTimeout(r, 600));   // une importation dynamique simulée peut revenir après 50 ms
  return GESETZT.splice(0).filter((x) => x && typeof x === "object");
}

describe("Q11 · Leitstand — une lecture en vol par (jour, profil)", () => {
  it("① deux appels concurrents : f une fois, le même résultat", async () => {
    let n = 0; const f = vi.fn(async () => { n++; await warte(); return { wert: n }; });
    const [a, b] = await Promise.all([geteilteLesung("k1", f), geteilteLesung("k1", f)]);
    expect(f).toHaveBeenCalledTimes(1); expect(a).toBe(b); expect(a).toEqual({ wert: 1 });
  });
  it("② revenue, oubliée : l'appel suivant relit ; une autre clé lit à part", async () => {
    const f = vi.fn(async () => ({}));
    await geteilteLesung("k2", f); await geteilteLesung("k2", f); await Promise.all([geteilteLesung("k3", f), geteilteLesung("k4", f)]);
    expect(f).toHaveBeenCalledTimes(4);
  });
  it("③ un échec arrive aux deux appelants, puis est oublié", async () => {
    const f = vi.fn(async () => { await warte(); throw new Error("tombé"); });
    const r = await Promise.allSettled([geteilteLesung("k5", f), geteilteLesung("k5", f)]);
    expect(r.map((x) => x.status)).toEqual(["rejected", "rejected"]); expect(f).toHaveBeenCalledTimes(1);
    const g = vi.fn(async () => "ok"); expect(await geteilteLesung("k5", g)).toBe("ok");
  });
  it("④ deux consommateurs montés ensemble : une lecture, les mêmes données ; porten / lesen relisent eux-mêmes", async () => {
    const d = await zweiMontieren();
    expect(rpcAufrufe.filter((x) => x === "zwilling_soll_lesen")).toHaveLength(1);
    expect(rpcAufrufe.filter((x) => x === "zwilling_kette_woche_lesen")).toHaveLength(1);
    expect(rpcAufrufe.filter((x) => x === "listWeeks")).toHaveLength(1);
    expect(d).toHaveLength(2); expect(d[0]).toBe(d[1]); expect(d[0].soll).toEqual({ soll: [] });
    rpcAufrufe.length = 0;
    const lesen = vi.fn(async () => ({ eigen: true }));
    const e = await zweiMontieren({ lesen });
    expect(lesen).toHaveBeenCalledTimes(2); expect(e).toEqual([{ eigen: true }, { eigen: true }]);   // un lecteur donné : chacun le sien, comme avant
    const porten = { historieLesen: vi.fn(async () => ({ zeilen: [] })), fristenWirksam: async () => null };
    await zweiMontieren({ porten });
    expect(porten.historieLesen).toHaveBeenCalledTimes(2);   // des portes données : chacun lit, comme avant
  });
});
