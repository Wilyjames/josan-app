// PR-verw-c-05 (M2.p-verw-c, haute, argent) — deux postes encaissent le MÊME loyer.
// Repris du banc rouge m2/p-verw-c-1111 @a785372c31 (src/__tests__/profils-1111/
// verw-c-05-miete-zweimal-kassiert.rouge.test.js) ; mesuré avant : Soll 900, Ist 1800.
// Règle : la clef du geste reste ; l'écran envoie l'Ist qu'il affichait
// (`erwartetIst`) ; une échéance soldée ne s'encaisse plus sans confirmation.
// DONNÉES ERFUNDEN.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { unterkunftRepository, unterkunftZahlungRepository } from "../repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

const echeance = async () => {
  const u = await unterkunftRepository.anlegen({ name: "Haus Nord", adresse: "Bahnhofstr. 1, 30159 Hannover", plaetze: 4, kostenMonat: 900, baustelle: "BS-Nord" }, "U");
  return unterkunftZahlungRepository.planen({ unterkunftId: u.id, monat: "2026-11", faelligAm: "2026-11-01", betragSoll: 900 }, "U");
};
const ist = async (id) => (await unterkunftZahlungRepository.liste()).find((x) => x.id === id).betragIst;

describe("PR-verw-c-05 · le même loyer encaissé par deux postes", () => {
  it("la 2e saisie de 900 € sur une échéance déjà payée ne porte pas l'Ist à 1800", async () => {
    const z = await echeance();
    await unterkunftZahlungRepository.erfassen(z.id, { betrag: 900, clientRequestId: "poste-A" }, "A");
    let r = null; try { r = await unterkunftZahlungRepository.erfassen(z.id, { betrag: 900, clientRequestId: "poste-B" }, "B"); } catch { /* un refus est vert */ }
    expect({ ist: await ist(z.id), zweiteAngenommen: !!r }).toEqual({ ist: 900, zweiteAngenommen: false });
  });
  it("l'Ist affiché a bougé (acompte de A) → la saisie de B est refusée, nommée", async () => {
    const z = await echeance();
    await unterkunftZahlungRepository.erfassen(z.id, { betrag: 400, clientRequestId: "poste-A", erwartetIst: 0 }, "A");
    await expect(unterkunftZahlungRepository.erfassen(z.id, { betrag: 900, clientRequestId: "poste-B", erwartetIst: 0 }, "B"))
      .rejects.toThrow(/inzwischen erfasst/);
    expect(await ist(z.id)).toBe(400);
  });
  it("témoins : acompte puis solde passent ; le rejeu du même geste reste muet ; la surpaye confirmée passe", async () => {
    const z = await echeance();
    await unterkunftZahlungRepository.erfassen(z.id, { betrag: 400, clientRequestId: "a1", erwartetIst: 0 }, "A");
    await unterkunftZahlungRepository.erfassen(z.id, { betrag: 500, clientRequestId: "a2", erwartetIst: 400 }, "A");
    await unterkunftZahlungRepository.erfassen(z.id, { betrag: 500, clientRequestId: "a2", erwartetIst: 400 }, "A");
    expect(await ist(z.id)).toBe(900);
    await unterkunftZahlungRepository.erfassen(z.id, { betrag: 50, clientRequestId: "a3", ueberzahlungBestaetigt: true }, "A");
    expect(await ist(z.id)).toBe(950);
  });
});
