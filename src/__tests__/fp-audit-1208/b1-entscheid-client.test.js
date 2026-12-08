// ============================================================
//  AUDIT 08.12 (B1, décision M3) — lohnEntscheidungenLesen passe par la RPC
//  fuhrpark_abzug_entscheid_status au serveur ; repli [] si elle manque ou
//  refuse ; jamais de montant dans ce que lit le Fuhrpark. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const karte = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));

import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { BUSSGELD_ABZUG_SCHALTER } from "../../modules/fuhrpark/bussgeld.js";
import { lohnEntscheidungenLesen, ENTSCHEID_STATUS_RPC } from "../../modules/fuhrpark/lohnEntscheidung.js";

const leserMit = (antwort) => {
  const rpc = vi.fn(async () => antwort);
  return { rpc, leser: async () => ({ rpc }) };
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  for (const k of Object.keys(karte)) delete karte[k];
  karte[BUSSGELD_ABZUG_SCHALTER] = "an";
  setDemo(true);
});

describe("B1 · lohnEntscheidungenLesen (client)", () => {
  it("au serveur : la RPC, avec les ids demandés ; statut, mois, motif ; 'offen' écarté", async () => {
    const { rpc, leser } = leserMit({ data: [
      { id: "abz-1", ereignis_id: "E1", status: "bestaetigt", monat: "2026-12", abgelehnt_grund: null },
      { id: "abz-2", ereignis_id: "E2", status: "abgelehnt", monat: "2026-12", abgelehnt_grund: "Halterhaftung" },
      { id: "abz-3", ereignis_id: null, status: "offen", monat: null, abgelehnt_grund: null },
    ], error: null });
    const r = await lohnEntscheidungenLesen(["abz-1", "abz-2", "abz-3", "abz-1", ""], leser);
    expect(rpc).toHaveBeenCalledWith(ENTSCHEID_STATUS_RPC, { p_ids: ["abz-1", "abz-2", "abz-3"] });
    expect(r).toEqual([
      { id: "abz-1", ereignisId: "E1", status: "bestaetigt", monat: "2026-12" },
      { id: "abz-2", ereignisId: "E2", status: "abgelehnt", monat: "2026-12", abgelehntGrund: "Halterhaftung" },
    ]);
  });

  it("RPC absente (PGRST202), refusée (42501) ou en panne : []", async () => {
    for (const antwort of [{ data: null, error: { code: "PGRST202", message: "Could not find the function" } },
      { data: null, error: { code: "42501", message: "kein Recht" } }]) {
      expect(await lohnEntscheidungenLesen(["abz-1"], leserMit(antwort).leser)).toEqual([]);
    }
    expect(await lohnEntscheidungenLesen(["abz-1"], async () => ({ rpc: async () => { throw new Error("Netz"); } }))).toEqual([]);
  });

  it("interrupteur AUS ou aucun id : aucun appel", async () => {
    const { rpc, leser } = leserMit({ data: [], error: null });
    expect(await lohnEntscheidungenLesen([], leser)).toEqual([]);
    delete karte[BUSSGELD_ABZUG_SCHALTER];
    expect(await lohnEntscheidungenLesen(["abz-1"], leser)).toEqual([]);
    expect(rpc).not.toHaveBeenCalled();
  });

  it("hors serveur (démo) : la copie locale, à la même forme — sans montant, sans MA, sans autre source", async () => {
    await sSet("state:lohnabzug_fuhrpark", { entscheidungen: [
      { id: "abz-1", quelle: "fuhrpark", ereignisId: "E1", maId: "m-x", betrag: 98765, status: "bestaetigt", monat: "2026-12" },
      { id: "kf-1", quelle: "kraftstoff", ereignisId: "E1", betrag: 1, status: "bestaetigt", monat: "2026-12" },
      { id: "abz-9", quelle: "fuhrpark", ereignisId: "E9", betrag: 2, status: "bestaetigt", monat: "2026-12" },
    ] });
    const r = await lohnEntscheidungenLesen(["abz-1", "E1"], async () => null);
    expect(r).toEqual([{ id: "abz-1", ereignisId: "E1", status: "bestaetigt", monat: "2026-12" }]);
    expect(JSON.stringify(r)).not.toMatch(/98765|m-x|betrag/);
  });
});
