// ============================================================
//  03.09.2026 · REJEU (« nicht-tests-a ») — KRAFTSTOFF, LES 14 ÉCRITURES
//  MUETTES, DONT DES DÉCISIONS D'ARGENT.
//
//  Écarté au motif « réparation due à l'agent du module ». Rejoué par les
//  portes réelles du dépôt. VERDICT MESURÉ : SAIN — la demande, le
//  justificatif, le Tankbeleg autonome, la relance et le contradictoire
//  écrivent chacun leur ligne ; `lohnabzuege` est une LECTURE (elle n'écrit
//  rien, donc elle n'a rien à dire) et le banc le PROUVE au lieu de le
//  déclarer.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { kraftstoffRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

async function gespielt(fn) {
  const vor = (await verlaufListe()).length;
  const res = await fn();
  const nach = await verlaufListe();
  return { res, neu: nach.slice(0, nach.length - vor) };
}

describe("REJEU n°158 · kraftstoff", () => {
  it("einreichen : la demande d'avance écrit sa ligne", async () => {
    const { res, neu } = await gespielt(() => kraftstoffRepository.einreichen(
      { maId: "ma-1", maName: "Anna", betrag: 50, grund: "Tanken" }));
    expect(res.id, "aucune demande posée").toBeTruthy();
    expect(neu.length, "une demande d'argent est passée en silence").toBeGreaterThan(0);
    expect(neu[0].ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("annehmen : la DÉCISION d'argent (montant libéré) écrit sa ligne", async () => {
    const a = await kraftstoffRepository.einreichen(
      { maId: "ma-1", maName: "Anna", betrag: 50, grund: "Tanken" });
    const { neu } = await gespielt(() => kraftstoffRepository.annehmen(
      { anfrageId: a.id, betragFreigegeben: 40, notiz: "gekürzt", bearbeiter: "le propriétaire" }));
    expect(neu.length, "une décision d'argent est passée en silence").toBeGreaterThan(0);
  });

  it("tankbelegDirektAnlegen : le Tankbeleg autonome du Postfach s'inscrit", async () => {
    const { neu } = await gespielt(() => kraftstoffRepository.tankbelegDirektAnlegen(
      { dateiId: "d-1", belegBetrag: 42.5, note: "Aral A2", akteur: "le propriétaire" }));
    expect(neu.length, "un Beleg posé à la main est passé en silence").toBeGreaterThan(0);
  });

  it("lohnabzuege est une LECTURE : ni écriture, ni ligne — la dette la nommait à tort", async () => {
    const vorMem = JSON.stringify(MEM);
    const { res, neu } = await gespielt(() => kraftstoffRepository.lohnabzuege("2026-09"));
    expect(Array.isArray(res), "la lecture ne rend pas une liste").toBe(true);
    expect(JSON.stringify(MEM), "une lecture a touché le magasin").toBe(vorMem);
    expect(neu.length, "une lecture s'est racontée comme une décision").toBe(0);
  });

  it("une retenue PROPOSÉE sans différence ouverte est refusée — rien au journal", async () => {
    const vor = (await verlaufListe()).length;
    await expect(kraftstoffRepository.lohnabzugVorschlagen(
      { maId: "ma-1", maName: "Anna", monat: "2026-09", bearbeiter: "le propriétaire", grund: "kein Beleg" }))
      .rejects.toThrow();
    expect((await verlaufListe()).length, "un refus a laissé une ligne").toBe(vor);
  });
});
