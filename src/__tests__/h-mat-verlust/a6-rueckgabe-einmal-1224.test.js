// A6 24.12.2026 — la passerelle répond 503 alors que la Rückgabe est écrite, le Mitarbeiter reclique : une seule Rückgabe.
// Mesuré sur l'app : 2 pièces rendues, notées 2 fois « in Prüfung ». DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { materialRepository } from "../../modules/material/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "P-Bank-Bea", rolle: "Mitarbeiter", drole: "mitarbeiter" });
});
const BEA = { maId: "p-bea", maName: "P-Bank-Bea", baustelle: "A6-BAU", fotoId: "f1", zustand: "einsatzbereit" };
const start = async () => {
  const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "A6-Leuchte", kategorie: "absperrung", einheit: "Stück", bestand: 10, mindest: 0, preis: 4 });
  await materialRepository.bewegungBuchen({ rolle: "material", artikelId: a.id, typ: "ausgabe", menge: 4, baustelle: BEA.baustelle, wer: "Lager", empfaenger: BEA.maName, empfaengerId: BEA.maId });
  return { ...BEA, artikelId: a.id };
};
const zeilen = async () => (await materialRepository.uebersicht()).rueckgaben;

describe("Rückgabe — derselbe Versuch zählt einmal", () => {
  it("gleicher Schlüssel → eine Zeile", async () => {
    const r = { ...(await start()), menge: 2, clientRequestId: "rg-1" };
    const e1 = await materialRepository.rueckgabeEinreichen(r), e2 = await materialRepository.rueckgabeEinreichen(r);
    expect(e2.id).toBe(e1.id); expect(await zeilen()).toHaveLength(1);
  });
  it("die ganze Menge: der zweite Versuch wird nicht als « zu viel » abgewiesen", async () => {
    const r = { ...(await start()), menge: 4, clientRequestId: "rg-2" };
    await materialRepository.rueckgabeEinreichen(r); await materialRepository.rueckgabeEinreichen(r);
    expect(await zeilen()).toHaveLength(1);
  });
  it("zwei gewollte Rückgaben bleiben zwei, und zu viel bleibt verboten", async () => {
    const r = { ...(await start()), menge: 2 };
    await materialRepository.rueckgabeEinreichen({ ...r, clientRequestId: "rg-3" }); await materialRepository.rueckgabeEinreichen({ ...r, clientRequestId: "rg-4" });
    expect(await zeilen()).toHaveLength(2);
    await expect(materialRepository.rueckgabeEinreichen({ ...r, clientRequestId: "rg-5" })).rejects.toThrow();
  });
});
