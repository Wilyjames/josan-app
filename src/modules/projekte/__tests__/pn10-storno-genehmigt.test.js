// ============================================================
//  PN-10 (train 41, couloir C3b, 14.11.2026) — QCM A5.b, source feat/qcm-los-a2 @ef62e49564,
//  réécrit sur le gel 39 @cad00277cf.
//  « Remplacer la suppression par une annulation tracée » : un Nachtrag DÉJÀ genehmigt se
//  storniert, avec son motif, par la Geschäftsführung seule ; il ne compte plus (forecast,
//  Übersicht) et reste dans la liste (le serveur, trg_18b 20261109110200, interdit seulement
//  de le RETIRER de state:nachtraege — il ne juge pas le statut).
//  Derrière l'interrupteur read_from["projekte:nachtrag_storno"] = "an" ; AUS = le chemin d'avant.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { NACHTRAG_STORNO_SCHALTER, nachtragNaechste, nachtragUebergangFehler, nachtragUebersicht, forecast } from "../nachtrag.js";
import { projekteRepository } from "../repository.js";
import { nachtragEinreichen } from "../../../lib/befehle.metier.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _readFromFuerBank({}); });
afterEach(() => { _readFromFuerBank({}); setDemo(false); });

const genehmigterNachtrag = async () => {
  const n = await projekteRepository.nachtragErfassen({ projektId: "P1", betreff: "Mehrstunden KW46", betrag: 500 }, "PM");
  await projekteRepository.nachtragStatus(n.id, "pruefung", "PM", "");
  await projekteRepository.nachtragStatus(n.id, "eingereicht", "PM", "");
  return projekteRepository.nachtragStatus(n.id, "genehmigt", "GF", "Kunde einverstanden", { istGf: true });
};

describe("PN-10 · Storno d'un Nachtrag genehmigt", () => {
  it("AUS (défaut) : le chemin d'avant — genehmigt ne mène qu'à abgerechnet", () => {
    expect(nachtragNaechste("genehmigt")).toEqual(["abgerechnet"]);
    expect(nachtragUebergangFehler("genehmigt", "storniert", { istGf: true })).toBeTruthy();
  });
  it("AN : genehmigt → storniert offert, mais à la GF seule", () => {
    _readFromFuerBank({ [NACHTRAG_STORNO_SCHALTER]: "an" });
    expect(nachtragNaechste("genehmigt")).toEqual(["abgerechnet", "storniert"]);
    expect(nachtragUebergangFehler("genehmigt", "storniert", { istGf: true })).toBeNull();
    expect(nachtragUebergangFehler("genehmigt", "storniert", { istGf: false })).toMatch(/Geschäftsführung/);
    // les autres chemins ne changent pas
    expect(nachtragNaechste("abgerechnet")).toEqual([]);
    expect(nachtragNaechste("abgelehnt")).toEqual(["pruefung"]);
  });
  it("AN : la commande exige le motif, puis le Nachtrag reste listé, ne compte plus, et le Verlauf le dit", async () => {
    _readFromFuerBank({ [NACHTRAG_STORNO_SCHALTER]: "an" });
    const g = await genehmigterNachtrag();
    expect(g.status).toBe("genehmigt");
    await expect(nachtragEinreichen({ nachtrag: g, status: "storniert", akteur: "GF", drole: "chefin", notiz: "" }))
      .rejects.toThrow(/Grund/);
    await expect(nachtragEinreichen({ nachtrag: g, status: "storniert", akteur: "PM", drole: "projektmanager", notiz: "Kunde zieht zurück" }))
      .rejects.toThrow();
    await nachtragEinreichen({ nachtrag: g, status: "storniert", akteur: "GF", drole: "chefin", notiz: "Kunde zieht zurück" });
    const alle = MEM["state:nachtraege"] || [];
    const s = alle.find((x) => x.id === g.id);
    expect(s, "le Nachtrag reste dans la liste").toBeTruthy();
    expect(s.status).toBe("storniert");
    expect(s.verlauf.at(-1)).toMatchObject({ von: "genehmigt", nach: "storniert", notiz: "Kunde zieht zurück" });
    const u = nachtragUebersicht([s]);
    expect(u.storniert).toBe(1);
    expect(u.genehmigtCt).toBe(0);
    expect(u.offenCt).toBe(0);
    const f = forecast({ budgetCt: 100000, istKostenCt: 0, nachtraege: [s] });
    expect(f.nachtragGenehmigtCt, "un storno ne compte plus comme Erlös").toBe(0);
    expect(f.nachtragOffenCt).toBe(0);
  });
  it("AUS : la commande refuse le storno d'un genehmigt, comme avant", async () => {
    const g = await genehmigterNachtrag();
    await expect(nachtragEinreichen({ nachtrag: g, status: "storniert", akteur: "GF", drole: "chefin", notiz: "Kunde zieht zurück" }))
      .rejects.toThrow();
  });
  it("l'écran lit le chemin par nachtragNaechste et garde le pas à la GF", () => {
    const src = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/const naechste = nachtragNaechste\(n\.status\)/);
    expect(src).toMatch(/!\(n\.status === "genehmigt" && s === "storniert"\)/);
  });
});
