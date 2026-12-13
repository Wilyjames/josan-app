// ============================================================
//  PORTE-3 · 13.12.2026 — Josan ne lit pour le Mitarbeiter AUCUNE lecture réservée au Büro.
//  Constat (sonde locale, 390 px, onglet « Heute » du MA) : 5 RPC en 403 à chaque ouverture —
//  zwilling_fakten_lesen, zwilling_katalog_stand, zwilling_meine_ablaeufe, zwilling_regler_lesen,
//  zwilling_autonomie_lesen. Le serveur les garde (zwilling_zustand_garde / zwilling_buero_garde /
//  zwilling_regler_garde : « Nur für das Büro », 42501) ; les sources de Josan (quellen-zwilling.js)
//  les appelaient sans regarder le profil. Ici : le MA (drole null) n'en appelle aucune ;
//  la Chefin les appelle toutes (témoin : le banc voit bien les appels).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const appels = [];
vi.mock("../../../../supabase.js", () => {
  const rpc = async (name) => { appels.push(name); return { data: null, error: { code: "42501", message: "Nur für das Büro" } }; };
  const supabase = { rpc, auth: { getSession: async () => ({ data: { session: null } }) } };
  return { supabase, default: supabase, getSupabase: async () => supabase };
});
vi.mock("../../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: () => true }));
vi.mock("../../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: () => true }));

const { QUELLEN } = await import("../quellen-zwilling.js");

const BUERO_RPC = ["zwilling_fakten_lesen", "zwilling_katalog_stand", "zwilling_meine_ablaeufe", "zwilling_regler_lesen", "zwilling_autonomie_lesen"];
const QUELLEN_BUERO = ["zwillingZustand", "zwillingKatalog", "zwillingMeineAblaeufe", "zwillingRegler", "zwillingAutonomie"];

beforeEach(() => { appels.length = 0; });

describe("Josan · le Mitarbeiter ne lit pas ce que le serveur réserve au Büro", () => {
  it("MA (drole null) : aucune des 5 lectures Büro n'est appelée, et chaque source rend null", async () => {
    const ctx = { drole: null, person: { name: "MA Banc" }, kontext: {} };
    for (const q of QUELLEN_BUERO) expect(await QUELLEN[q](ctx), q).toBeNull();
    for (const q of Object.keys(QUELLEN)) await QUELLEN[q](ctx);   // toutes les sources, comme l'hôte les lit
    expect(appels.filter((n) => BUERO_RPC.includes(n))).toEqual([]);
  });
  it("sakra : pas de Büro non plus", async () => {
    for (const q of QUELLEN_BUERO) await QUELLEN[q]({ drole: "sakra", kontext: {} });
    expect(appels.filter((n) => BUERO_RPC.includes(n))).toEqual([]);
  });
  it("témoin · Chefin : les 5 lectures partent (le banc voit les appels)", async () => {
    for (const q of QUELLEN_BUERO) await QUELLEN[q]({ drole: "chefin", kontext: {} });
    expect([...new Set(appels.filter((n) => BUERO_RPC.includes(n)))].sort()).toEqual([...BUERO_RPC].sort());
  });
});
