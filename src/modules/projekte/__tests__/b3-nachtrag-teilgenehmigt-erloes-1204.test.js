// ============================================================
//  04.12.2026 · M10-B3 — ACCORD PARTIEL : TOUT COMPTAIT LE MONTANT DEMANDÉ.
//  Au pas « genehmigt » avec des Mengen accordées (Tracker, Nachtrag-Modell), nachtragStatus posait
//  positionen[].mengeGenehmigt mais gardait `betrag` = le montant DEMANDÉ. La boîte de confirmation et l'impact de la
//  commande disaient le montant accordé ; l'Erlös (nachtragErloesCt), le budget (budgetStand), la carte, la Statistik,
//  le PDF et « Nachträge abrechenbar » comptaient le montant demandé : 500 × 40 € demandés, 100 accordés → 20 000 €
//  comptés au lieu de 4 000 €.
//  DÉCISION DE LA PROPRIÉTAIRE (04.12, session B3, « tranche selon ton Vorschlag ») : le montant ACCORDÉ (Σ prix × Menge
//  genehmigt) fait foi ; le montant demandé reste, à part (`betragBeantragt`, PDF « Beantragt »).
//  Sans Mengen accordées (le pas d'aujourd'hui) : rien ne change. ROUGE sur ecb654f141, VERT après. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { projekteRepository } from "../repository.js";
import { nachtragErloesCt } from "../nachtrag.js";
import { budgetStand } from "../logic.js";
import { nachtragDokument } from "../export.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
afterEach(() => { setDemo(false); });
const lesen = async (id) => (await projekteRepository.nachtraege()).find((x) => x.id === id);
const eingereicht = async (positionen, betrag) => {
  const n = await projekteRepository.nachtragErfassen({ projektId: "P-B3", betreff: "B3 Mehrmengen", typ: "budget", betrag, positionen }, "B3-PM");
  await projekteRepository.nachtragStatus(n.id, "pruefung", "B3-PM", ""); await projekteRepository.nachtragStatus(n.id, "eingereicht", "B3-PM", "");
  return n.id;
};
const POS = [{ nr: "01.01.0010", kurztext: "[h] B3 Einsatz", einheit: "h", preis: 40, menge: 500 }];

describe("B3 · accord partiel : le montant accordé fait foi", () => {
  it("500 × 40 € demandés, 100 accordés → betrag 4 000 €, Erlös 400 000 ct, budget +4 000 ; demandé gardé à part (avant : 20 000 € partout)", async () => {
    const id = await eingereicht(POS, 20000);
    await projekteRepository.nachtragStatus(id, "genehmigt", "B3-GF", "Kunde: 100 h", { istGf: true, mengenGenehmigt: { "01.01.0010": 100 } });
    const n = await lesen(id);
    expect(n.betrag).toBe(4000);
    expect(n.betragBeantragt).toBe(20000);
    expect(nachtragErloesCt(n)).toBe(400000);
    expect(budgetStand({ budget: { gesamt: 10000 } }, { verbraucht: 0 }, [n]).nachtrag).toBe(4000);
    const pdf = JSON.stringify(nachtragDokument({ nachtrag: n, projekt: { titel: "B3" } }));
    expect(pdf).toMatch(/4\.000,00/); expect(pdf).toMatch(/Beantragt/); expect(pdf).toMatch(/20\.000,00/);
  });
  it("accord à 0 sur toutes les positions : exige un motif (règle M1, sur le montant ACCORDÉ)", async () => {
    const id = await eingereicht(POS, 20000);
    await expect(projekteRepository.nachtragStatus(id, "genehmigt", "B3-GF", "", { istGf: true, mengenGenehmigt: { "01.01.0010": 0 } })).rejects.toThrow();
  });
  it("accord sans Mengen (le pas d'aujourd'hui) : betrag inchangé, pas de betragBeantragt", async () => {
    const id = await eingereicht(POS, 20000);
    await projekteRepository.nachtragStatus(id, "genehmigt", "B3-GF", "ok", { istGf: true });
    const n = await lesen(id);
    expect(n.betrag).toBe(20000); expect(n.betragBeantragt).toBeUndefined();
  });
  it("accord total (Mengen = demandées) : betrag inchangé", async () => {
    const id = await eingereicht(POS, 20000);
    await projekteRepository.nachtragStatus(id, "genehmigt", "B3-GF", "ok", { istGf: true, mengenGenehmigt: { "01.01.0010": 500 } });
    expect((await lesen(id)).betrag).toBe(20000);
  });
});
