// ============================================================
//  FAUTE-A2-modules-09 · 13.11.2026 (audit métier, 2e tour) — BANC ROUGE.
//
//  `verlassenGeste` : TOUTE erreur de `server.verlassen` (réseau compris)
//  rendait « Gruppe verlassen ist noch nicht freigeschaltet ». Règle « jamais
//  d'erreur avalée » : un refus réseau n'est pas « pas encore livré ». Seule une
//  fonction ABSENTE du serveur (PGRST202 / 42883, `funktionFehlt`) dit
//  « noch nicht freigeschaltet ».
// ============================================================
import { describe, it, expect } from "vitest";
import { verlassenGeste } from "../useMaGruppe.js";
import { VERLASSEN_FEHLT } from "../maGruppeAnsicht.js";

const PROJEKT = { id: "g1", typ: "projekt", nachrichten: [] };
const wirft = (e) => ({ verlassen: async () => { throw e; } });
const OFF = { palette: false };

describe("FAUTE-A2-modules-09 · un refus réseau n'est pas « noch nicht freigeschaltet »", () => {
  it("témoin : fonction absente du serveur → « noch nicht freigeschaltet »", async () => {
    expect(await verlassenGeste({ server: wirft(Object.assign(new Error("Could not find the function"), { code: "PGRST202" })), gruppe: PROJEKT, ...OFF }))
      .toEqual({ ok: false, grund: VERLASSEN_FEHLT });
  });
  it("ROUGE : panne réseau → un motif qui dit l'échec, pas « noch nicht freigeschaltet »", async () => {
    const r = await verlassenGeste({ server: wirft(new TypeError("Failed to fetch")), gruppe: PROJEKT, ...OFF });
    expect(r.ok).toBe(false);
    expect(r.grund).not.toBe(VERLASSEN_FEHLT);
    expect(r.grund).toMatch(/nicht geklappt/);
  });
  it("ROUGE : refus du serveur (22023) → son motif est dit", async () => {
    const r = await verlassenGeste({ server: wirft(Object.assign(new Error("Eine Gruppe braucht mindestens einen Verwalter"), { code: "22023" })), gruppe: PROJEKT, ...OFF });
    expect(r).toEqual({ ok: false, grund: "Eine Gruppe braucht mindestens einen Verwalter" });
  });
});
