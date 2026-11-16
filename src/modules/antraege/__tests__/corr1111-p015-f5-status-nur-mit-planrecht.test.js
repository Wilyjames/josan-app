// ============================================================
//  11.11.2026 · CORRECTIFS ANTRAEGE — P015-F5 (parcours 015, Teamleiter) :
//  chaque ouverture d'Anträge appelait `ma_status_lesen` (droit serveur :
//  schreiben.plan) → 403 et erreur console chez qui n'a pas ce droit.
//  Attendu : sans le droit d'écrire le plan, l'appel ne part pas.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { setDemo } from "../../../lib/storage.js";
import { ALLE_PROFILE, darfSchreiben, setSchreibRechteAktuell } from "../../../lib/roles.js";

const RPC = [];
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { RPC.push([name, args]); return { data: [{ zuweisung_ref: "r" }], error: null }; } } }));
const { statusLesenFuer } = await import("../checkinStatus.js");

beforeEach(() => { setDemo(false); setSchreibRechteAktuell(null); RPC.length = 0; });
afterEach(() => { setDemo(true); setSchreibRechteAktuell(null); });

describe("P015-F5 · le statut du jour ne se demande qu'avec le droit du plan", () => {
  it("① Teamleiter (sans schreiben.plan) : aucun appel serveur, la section reste absente (null)", async () => {
    expect(darfSchreiben("plan", "teamleiter"), "témoin : le Teamleiter n'écrit pas le plan").toBe(false);
    expect(await statusLesenFuer("teamleiter")).toBeNull();
    expect(RPC).toEqual([]);
  });
  it("② Einsatzleitung : l'appel part comme avant et rend les lignes", async () => {
    expect(await statusLesenFuer("einsatzleiter")).toEqual([{ zuweisung_ref: "r" }]);
    expect(RPC).toEqual([["ma_status_lesen", { p_seit: null }]]);
  });
  it("③ tous profils : l'appel part si et seulement si le profil écrit le plan", async () => {
    for (const d of ALLE_PROFILE) {
      RPC.length = 0;
      await statusLesenFuer(d);
      expect(RPC.length === 1, d).toBe(darfSchreiben("plan", d));
    }
  });
  it("④ profil inconnu ou absent : rien ne part", async () => {
    expect(await statusLesenFuer("")).toBeNull();
    expect(await statusLesenFuer(undefined)).toBeNull();
    expect(RPC).toEqual([]);
  });
});
