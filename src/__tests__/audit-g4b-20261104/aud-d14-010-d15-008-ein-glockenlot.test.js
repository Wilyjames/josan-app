// ============================================================
//  AUDIT G4b · 04.11.2026 — requêtes en double (AUD-D14-010, AUD-D15-008).
//  Mesuré sur staging : « einreichen » d'un Nachtrag = 2× glocke_unveraendert_lesen
//  + 2× glocke_senden ; chaque geste du registre NK = 3 lots de cloches en série
//  (4,2–4,5 s). Chaque `sende` est un aller-retour (lecture à blanc + envoi).
//  Attendu : UN lot (`sendeAlle`) par geste, mêmes avis. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { projekteRepository } from "../../modules/projekte/repository.js";
import { NACHTRAG_KEY } from "../../modules/projekte/logic.js";
import { nichtkonformitaetenRepository as REG } from "../../lib/audit/nichtkonformitaeten.js";

let einzeln, lot;
beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  setVerlaufAkteur({ name: "Gerda Muster", drole: "chefin" });
  einzeln = vi.spyOn(notificationsRepository, "sende");
  lot = vi.spyOn(notificationsRepository, "sendeAlle");
});
afterEach(() => { vi.restoreAllMocks(); setVerlaufAkteur(null); setDemo(false); });
const ruhe = () => new Promise((r) => setTimeout(r, 20));

describe("un geste, un lot de cloches", () => {
  it("AUD-D14-010 · Nachtrag eingereicht : un sendeAlle avec chaque destinataire, aucune sende", async () => {
    MEM[NACHTRAG_KEY] = [{ id: "n1", nr: "N-001", projektId: "p", status: "pruefung", betrag: 100, betreff: "AUDIT" }];
    await projekteRepository.nachtragStatus("n1", "eingereicht", "Gerda Muster");
    await ruhe();
    expect(einzeln).not.toHaveBeenCalled();
    expect(lot).toHaveBeenCalledTimes(1);
    expect(lot.mock.calls[0][0].length).toBeGreaterThan(1);
    expect(lot.mock.calls[0][0].every((g) => g.typ === "nachtrag_eingereicht")).toBe(true);
  });
  it("AUD-D15-008 · un geste du registre NK : un sendeAlle, aucune sende en série", async () => {
    await REG.erfassen({ herkunft: "kontrolle", herkunftRef: "KON-AUD", ziel: { art: "akte", id: "AKTE-1", bezeichnung: "AUDIT" },
      titel: "AUDIT Bake fehlt", beschreibung: "x", jetzt: "2026-10-01T08:00:00.000Z" });
    expect(einzeln).not.toHaveBeenCalled();
    expect(lot).toHaveBeenCalledTimes(1);
    expect(lot.mock.calls[0][0].map((g) => g.an).sort()).toEqual(["dispo:einsatzleiter", "dispo:qm", "dispo:teamleiter"]);
  });
});
