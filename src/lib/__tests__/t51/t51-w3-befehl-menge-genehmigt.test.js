// T51 W3 (12.11.2026, FAUTE M1.ba-15) — la commande nachtragEinreichen transmet la Menge accordée
// à la porte du module, refuse une Menge invalide, et dit le montant Σ preis × Menge genehmigt.
// Sans `mengenGenehmigt` (tous les appels d'aujourd'hui) : comportement identique.
import { describe, it, expect, vi, afterEach } from "vitest";
import { projekteRepository } from "../../../modules/projekte/repository.js";
import { nachtragEinreichen } from "../../befehle.metier.js";

const N = { id: "nt-t51", nr: "N-051", status: "eingereicht", betrag: 300, projektId: "p1",
  positionen: [{ nr: "1", preis: 10, menge: 20 }, { nr: "2", preis: 5, menge: 20 }] };

afterEach(() => vi.restoreAllMocks());
function bereit() {
  vi.spyOn(projekteRepository, "nachtraege").mockResolvedValue([N]);
  return vi.spyOn(projekteRepository, "nachtragStatus").mockResolvedValue({ ...N, status: "genehmigt" });
}

describe("T51 W3 · nachtragEinreichen et la Menge genehmigt", () => {
  it("① transmet mengenGenehmigt à la porte", async () => {
    const spy = bereit();
    await nachtragEinreichen({ nachtrag: N, status: "genehmigt", akteur: "GF", drole: "chefin", notiz: "", mengenGenehmigt: { 1: 12, 2: 4 } });
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][4]).toMatchObject({ mengenGenehmigt: { 1: 12, 2: 4 } });
  });
  it("② le montant dit est Σ preis × Menge genehmigt (10×12 + 5×4 = 140)", async () => {
    bereit();
    const r = await nachtragEinreichen({ nachtrag: N, status: "genehmigt", akteur: "GF", drole: "chefin", notiz: "", mengenGenehmigt: { 1: 12, 2: 4 } });
    expect(r.auswirkungen.find((a) => a.was === "erloes").betrag).toBe(140);
  });
  it("③ une Menge négative est refusée avant toute écriture", async () => {
    const spy = bereit();
    await expect(nachtragEinreichen({ nachtrag: N, status: "genehmigt", akteur: "GF", drole: "chefin", notiz: "", mengenGenehmigt: { 1: -1, 2: 4 } })).rejects.toThrow(/Menge genehmigt/);
    expect(spy).not.toHaveBeenCalled();
  });
  it("④ sans mengenGenehmigt : l'appel d'aujourd'hui, montant = nachtrag.betrag, aucune clé transmise", async () => {
    const spy = bereit();
    const r = await nachtragEinreichen({ nachtrag: N, status: "genehmigt", akteur: "GF", drole: "chefin", notiz: "" });
    expect(spy.mock.calls[0][4]).not.toHaveProperty("mengenGenehmigt");
    expect(r.auswirkungen.find((a) => a.was === "erloes").betrag).toBe(300);
  });
});
