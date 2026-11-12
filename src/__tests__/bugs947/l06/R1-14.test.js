// BUGS-947 · L06 · R1-14 — LA SUPPRESSION D'ARTICLE REECRIVAIT UN MOIS CLOS.
//
// `inventarLoeschen` emporte la fiche, TOUS les mouvements de l'article et
// TOUTES ses Rueckgaben. Ces mouvements portent de l'argent : les retirer
// change la valeur du stock et les chiffres d'un mois DEJA PAYE. La porte le
// faisait sans aucun contrôle et sans un mot — alors que toutes les autres
// portes de correction du module demandent `monatSperrePruefen`.
//
// On compte donc les pieces et les couts AVANT et APRES l'appel.
//
// Et le verrou se lit a BERLIN (R1-12) : une Ausgabe du 1er a 00:30 Berlin
// porte le `ts` UTC du 30 du mois d'avant. Le `slice(0,7)` interrogeait le
// verrou du MAUVAIS mois.
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../../../modules/material/repository.js";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";
import { artikelStand } from "../../../modules/material/logic.js";
import { _resetDemo as resetNotifications } from "../../../modules/notifications/repository.js";

const ARTIKEL = { id: "a1", name: "Absperrgitter", bestand: 20, mindest: 0, kategorie: "absperrung", preis: 42 };
/** Trois sorties d'octobre, dont UNE saisie le 1er a 00:30 a Berlin : son
 *  horodatage UTC tombe le 30.09. C'est la ligne que `slice(0,7)` rangeait
 *  sous septembre. */
const BEWEGUNGEN = [
  { id: "b1", artikelId: "a1", typ: "ausgabe", baustelle: "Bf Altona", menge: 5,
    empfaenger: "Marek", empfaengerId: "marek", ts: "2026-09-30T22:30:00Z" },
  { id: "b2", artikelId: "a1", typ: "ausgabe", baustelle: "Bf Altona", menge: 4,
    empfaenger: "Marek", empfaengerId: "marek", ts: "2026-10-07T06:00:00Z" },
  { id: "b3", artikelId: "a1", typ: "rueckgabe", baustelle: "Bf Altona", menge: 2,
    empfaenger: "Marek", empfaengerId: "marek", ts: "2026-10-09T15:00:00Z" },
];

const laden = () => ({
  inventar: [{ ...ARTIKEL }],
  bewegungen: BEWEGUNGEN.map((b) => ({ ...b })),
  rueckgaben: [], vorschlagEntscheidungen: {},
});

/** Les pieces et les couts que le magasin porte pour cet article, maintenant. */
async function zaehlung() {
  const u = await materialRepository.uebersicht();
  const art = (u.inventar || []).find((a) => a.id === "a1") || null;
  const bew = (u.bewegungen || []).filter((b) => b.artikelId === "a1");
  const stand = art ? artikelStand(art, u.bewegungen) : null;
  return {
    artikel: !!art,
    bewegungen: bew.length,
    draussen: stand ? stand.draussen : 0,
    imLager: stand ? stand.imLager : 0,
    kosten: bew.filter((b) => b.typ === "ausgabe")
      .reduce((s, b) => s + Number(b.menge) * ARTIKEL.preis, 0),
  };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  resetNotifications();
  MEM[MATERIAL_KEY] = laden();
});
afterEach(() => { vi.restoreAllMocks(); });

describe("R1-14 · une suppression qui touche un mois clos se REFUSE", () => {
  it("mois ouverts : la suppression passe, comme avant", async () => {
    vi.spyOn(abschlussRepository, "istGeschlossen").mockResolvedValue(false);
    await materialRepository.inventarLoeschen("a1", "Artikel wird nicht mehr geführt", "le propriétaire");
    const nach = await zaehlung();
    expect(nach.artikel).toBe(false);
    expect(nach.bewegungen).toBe(0);
  });

  it("LE COMPTE DES PIECES : octobre clos, la suppression est refusee et RIEN ne bouge", async () => {
    const vor = await zaehlung();
    // AVANT : l'article, ses 3 mouvements, 7 pieces dehors, 378 € sortis.
    expect(vor).toMatchObject({ artikel: true, bewegungen: 3, draussen: 7, imLager: 13 });
    expect(vor.kosten).toBe(9 * 42);

    vi.spyOn(abschlussRepository, "istGeschlossen")
      .mockImplementation(async (m) => m === "2026-10");

    await expect(materialRepository.inventarLoeschen("a1", "Artikel wird nicht mehr geführt", "le propriétaire"))
      .rejects.toThrow(/Monat 2026-10 ist geschlossen/);

    // APRES : exactement le meme compte. Pas une piece, pas un euro de moins.
    expect(await zaehlung()).toEqual(vor);
  });

  it("le refus NOMME le mois et le geste — il ne se fait pas en silence", async () => {
    vi.spyOn(abschlussRepository, "istGeschlossen")
      .mockImplementation(async (m) => m === "2026-10");
    await expect(materialRepository.inventarLoeschen("a1", "Grund", "le propriétaire"))
      .rejects.toThrow(/Artikel löschen nicht mehr möglich/);
  });

  it("R1-12 · LE MOIS EST CELUI DE BERLIN : la ligne du 1er a 00:30 tient a OCTOBRE", async () => {
    // Seul b1 reste : `ts` 2026-09-30T22:30Z = 01.10.2026 00:30 a Berlin.
    MEM[MATERIAL_KEY] = { ...laden(), bewegungen: [{ ...BEWEGUNGEN[0] }] };
    const vor = await zaehlung();

    // Septembre clos ne protege PAS cette ligne : elle appartient a octobre.
    const spy = vi.spyOn(abschlussRepository, "istGeschlossen")
      .mockImplementation(async (m) => m === "2026-09");
    await materialRepository.inventarLoeschen("a1", "Grund", "le propriétaire");
    expect((await zaehlung()).artikel, "septembre clos ne verrouille pas octobre").toBe(false);
    expect(spy).toHaveBeenCalledWith("2026-10");

    // Et octobre clos, lui, la protege.
    MEM[MATERIAL_KEY] = { ...laden(), bewegungen: [{ ...BEWEGUNGEN[0] }] };
    spy.mockImplementation(async (m) => m === "2026-10");
    await expect(materialRepository.inventarLoeschen("a1", "Grund", "le propriétaire"))
      .rejects.toThrow(/Monat 2026-10 ist geschlossen/);
    expect(await zaehlung()).toEqual(vor);
  });

  it("une Rueckgaben en attente d'un mois clos bloque aussi", async () => {
    MEM[MATERIAL_KEY] = {
      ...laden(), bewegungen: [],
      rueckgaben: [{ id: "r1", artikelId: "a1", baustelle: "Bf Altona", menge: 2,
        status: "pruefung", ts: "2026-08-12T09:00:00Z" }],
    };
    vi.spyOn(abschlussRepository, "istGeschlossen")
      .mockImplementation(async (m) => m === "2026-08");
    await expect(materialRepository.inventarLoeschen("a1", "Grund", "le propriétaire"))
      .rejects.toThrow(/Monat 2026-08 ist geschlossen/);
  });
});
