// ============================================================
//  TRAIN 32 (r28) — « VERTRAG STORNIEREN » DEMANDE LE MOIS CLOS.
//
//  Le wagon r28 est sorti du train 31 : `stornieren` retire le Soll d'un bail
//  (vertragAktivAm l'écarte), mais c'était la seule porte du bail sans
//  `monatSperrePruefen`. Le mois COURANT se clôt (abschluss), donc un bail qui
//  commence plus tard dans ce mois a déjà un mois clos. Le refus vient derrière
//  le motif (comme « Zahlung löschen ») et n'écrit rien.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { heuteIso, berlinTagPlus } from "../../../lib/dates.js";
import { _resetDemo } from "../../notifications/repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { unterkunftRepository, unterkunftVertragRepository } from "../repository.js";

const AKTEUR = "P-R28-T32";
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
});
afterEach(() => vi.restoreAllMocks());

const inTagen = (n) => berlinTagPlus(heuteIso(), n);
async function zukunftsVertrag() {
  const u = await unterkunftRepository.anlegen({ name: "T32-Storno-Haus", adresse: "Teststr. 9", plaetze: 2 }, AKTEUR);
  return unterkunftVertragRepository.anlegen({ unterkunftId: u.id, partner: "Vermieter X",
    von: inTagen(40), bis: "", betrag: 900, nebenkosten: 100 }, AKTEUR);
}

describe("TRAIN 32 — stornieren et le mois clos", () => {
  it("① un mois du bail clos : refus nommé, rien n'est écrit", async () => {
    const v = await zukunftsVertrag();
    const monat = v.von.slice(0, 7);
    vi.spyOn(abschlussRepository, "istGeschlossen").mockImplementation(async (m) => m === monat);
    await expect(unterkunftVertragRepository.stornieren(v.id, "Baustelle abgesagt", AKTEUR))
      .rejects.toThrow(`Monat ${monat} ist geschlossen — Vertrag stornieren nicht mehr möglich.`);
    const nach = (await unterkunftVertragRepository.liste()).find((x) => x.id === v.id);
    expect(nach.status).not.toBe("Storniert");
    const ev = (await verlaufListe("unterkunft")).filter((e) => e.aktion === "vertrag_storniert");
    expect(ev).toEqual([]);
  });

  it("② le motif vient d'abord, même sur un mois clos", async () => {
    const v = await zukunftsVertrag();
    vi.spyOn(abschlussRepository, "istGeschlossen").mockResolvedValue(true);
    await expect(unterkunftVertragRepository.stornieren(v.id, "  ", AKTEUR)).rejects.toThrow(/Grund der Stornierung ist Pflicht/);
  });

  it("③ mois ouverts : le storno passe comme avant", async () => {
    const v = await zukunftsVertrag();
    vi.spyOn(abschlussRepository, "istGeschlossen").mockResolvedValue(false);
    const nv = await unterkunftVertragRepository.stornieren(v.id, "Baustelle abgesagt", AKTEUR);
    expect(nv.status).toBe("Storniert");
  });
});
