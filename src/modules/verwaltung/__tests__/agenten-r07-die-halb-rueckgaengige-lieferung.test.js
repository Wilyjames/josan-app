// ============================================================
//  R07 · LA LIVRAISON PSA QUI SE DÉFAIT À MOITIÉ — l'argent
//  s'en va, la marchandise reste
//
//  CE QUI L'A FAIT NAÎTRE. Le Wortlaut (27) veut un INVENTAIRE DES
//  COÛTS pour la PSA & la Kleidung, et `psaBestellungLiefern` tient
//  parole : une livraison AJOUTE la quantité au stock ET crée une
//  kosten_position « psa_kleidung » (→ Statistiker, R19).
//  La suppression, elle, n'en défait qu'une :
//     repository.js · psaBestellungLoeschen
//       const kostenPositionen = b && b.kostenId
//         ? S.kostenPositionen.filter((k) => k.id !== b.kostenId)
//         : S.kostenPositionen;
//  Le stock n'est jamais touché. Supprimer une Bestellung déjà livrée
//  laisse donc la quantité au Bestand et retire son coût du récap :
//  du matériel qui n'a jamais coûté un centime, et un Mindestbestand
//  calculé sur un stock que plus aucune ligne ne justifie.
//
//  CE QUI EST MESURÉ : on passe par l'API du repository (livrer, puis
//  supprimer), on relit le magasin, on lit le stock et la somme des
//  coûts. Rien n'est supposé.
//
//  RÈGLE MÉTIER : la maison peut trancher dans les deux sens — soit la
//  suppression défait aussi le stock, soit elle refuse de supprimer une
//  Bestellung livrée (comme `psaBestellungSpeichern` refuse déjà de la
//  ré-éditer : « Gelieferte Bestellung kann nicht geändert werden »).
//  Ce qui n'est PAS défendable, c'est de n'en défaire que la moitié.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../repository.js";
import { kostenSumme, psaUnterMindest } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

async function livrer() {
  const a = await verwaltungRepository.psaArtikelSpeichern({
    name: "P-Sicherheitsschuhe", groesse: "43", bestand: 0, mindest: 5,
  });
  const b = await verwaltungRepository.psaBestellungSpeichern({
    artikelId: a.id, menge: 10, betrag: 500, lieferant: "P-Lieferant", datum: "2026-09-01",
  });
  await verwaltungRepository.psaBestellungLiefern(b.id);
  return { a, b };
}

describe("R07 · supprimer une Bestellung livrée", () => {
  it("MESURE — la livraison fait bien les deux gestes : +10 au stock, 500 € au récap", async () => {
    const { a } = await livrer();
    const u = await verwaltungRepository.uebersicht();
    expect(u.psaArtikel.find((x) => x.id === a.id).bestand).toBe(10);
    expect(kostenSumme(u.kostenPositionen)).toBe(500);
    expect(u.kostenPositionen[0].kategorie).toBe("psa_kleidung");
    expect(psaUnterMindest(u.psaArtikel), "10 ≥ 5 : plus sous le minimum").toHaveLength(0);
  });

  it("DÉFAUT — la suppression retire le coût mais laisse la marchandise au stock", async () => {
    const { a, b } = await livrer();
    await verwaltungRepository.psaBestellungLoeschen(b.id, { grund: "Banc: geprüfte Löschung" });
    const u = await verwaltungRepository.uebersicht();
    expect(kostenSumme(u.kostenPositionen), "le coût, lui, a bien disparu").toBe(0);
    expect(u.psaArtikel.find((x) => x.id === a.id).bestand,
      "une livraison qu'on annule ne laisse pas dix paires derrière elle").toBe(0);
  });

  // Q52, 02.09.2026, agents — RÉPARÉ : la mesure disait « dix paires restent au
  // Bestand, sans aucune ligne pour les payer ». Décision de le propriétaire : la
  // suppression défait les DEUX gestes de la livraison, le stock comme le coût.
  it("MESURE — l'état exact APRÈS la suppression : zéro paire, zéro euro", async () => {
    const { a, b } = await livrer();
    await verwaltungRepository.psaBestellungLoeschen(b.id, { grund: "Banc: geprüfte Löschung" });
    const u = await verwaltungRepository.uebersicht();
    expect(u.psaBestellungen, "la Bestellung est partie").toHaveLength(0);
    expect(kostenSumme(u.kostenPositionen), "son coût aussi").toBe(0);
    expect(u.psaArtikel.find((x) => x.id === a.id).bestand,
      "…et la marchandise avec — plus rien qu'aucune ligne ne paie").toBe(0);
    expect(psaUnterMindest(u.psaArtikel),
      "le Mindestbestand redevient visible : 0 < 5").toHaveLength(1);
  });

  it("SAIN — livrer deux fois ne compte qu'une fois (idempotent)", async () => {
    const { a, b } = await livrer();
    await verwaltungRepository.psaBestellungLiefern(b.id);
    await verwaltungRepository.psaBestellungLiefern(b.id);
    const u = await verwaltungRepository.uebersicht();
    expect(u.psaArtikel.find((x) => x.id === a.id).bestand, "le stock ne double pas").toBe(10);
    expect(kostenSumme(u.kostenPositionen), "le coût ne double pas").toBe(500);
    expect(u.kostenPositionen, "une seule ligne de coût").toHaveLength(1);
  });

  it("SAIN — une Bestellung livrée ne se ré-édite pas", async () => {
    const { a, b } = await livrer();
    await expect(verwaltungRepository.psaBestellungSpeichern({ id: b.id, artikelId: a.id, menge: 99, betrag: 9 }))
      .rejects.toThrow(/geändert/i);
  });
});
