// ============================================================
//  K0 · 30.09.2026 — concept Datencenter (clause 267, §6) : « une source
//  illisible ne rend jamais une liste vide en silence, elle se nomme dans
//  `stand().fehlendeQuellen` ». `quellen()` gardait l'isolement (une source
//  qui échoue fournit zéro pièce, elle ne vide pas le centre) mais sa chute
//  était muette. Ce banc prouve qu'elle se nomme, et que rien d'autre ne
//  change dans ce que `quellen()` rend.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { datencenterRepository } from "../repository.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { sammleDokumente } from "../logic.js";
import { stand } from "../../../lib/dokument/leser.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });
afterEach(() => { vi.restoreAllMocks(); });

describe("quellen() nomme la source qui n'a pas répondu", () => {
  it("toutes les sources répondent : la liste des manquantes est vide, et connue", async () => {
    const q = await datencenterRepository.quellen();
    expect(q._stand.fehlendeQuellen).toEqual([]);
    expect(typeof q._stand.gelesenAm).toBe("string");
    expect(stand(q).fehlendeQuellen).toEqual([]);
  });

  it("la Personalakte illisible est nommée, et le centre s'ouvre quand même", async () => {
    vi.spyOn(verwaltungRepository, "uebersicht").mockRejectedValue(new Error("RLS"));
    const q = await datencenterRepository.quellen();
    expect(q._stand.fehlendeQuellen).toEqual(["state:verwaltung"]);
    expect(q.verwaltung).toBe(null);
    expect(() => sammleDokumente(q)).not.toThrow();
  });

  it("les clés rendues avant K0 sont toutes là, `_stand` s'ajoute sans rien remplacer", async () => {
    const q = await datencenterRepository.quellen();
    expect(Object.keys(q).sort()).toEqual(["_stand", "anschlaege", "antraege", "archivierte", "ausgangsdokumente",
      "berichte", "dokumentationen", "fotos", "fuelreq", "fuhrpark", "lnState", "lohn", "lohnExporte",
      "mitarbeiter", "qualis", "rechnungZuordnung", "verwaltung"]);
  });
});
