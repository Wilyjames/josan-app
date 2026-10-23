// ============================================================
//  BUGS-947 · L13 · R1-17 — LA CASCADE OUBLIAIT LES DECISIONS.
//
//  `unterkunftRepository.loeschen` emporte les Zuordnungen, garde les
//  contrats et les echeances (n°125 (c)) — et ne touchait PAS
//  `state:unterkunft_entscheidungen`. Une decision dont l'offre etait UNE
//  DE NOS MAISONS porte un `unterkunftId` : la maison partie, ce champ
//  nommait un logement introuvable. Un orphelin.
//
//  ON MARQUE, ON N'EFFACE PAS : une decision porte un cout, un auteur et
//  un motif — c'est une trace, pas un brouillon.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { unterkunftRepository,
  unterkunftEntscheidungRepository } from "../../../modules/unterkunft/repository.js";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

const entscheidung = (unterkunftId, o = {}) => ({
  mitarbeiterName: "P-R117-MANN", baustelle: "P-R117-BAU",
  von: "2026-10-01", bis: "2026-10-10",
  wahl: "unterkunft", angebotName: "P-R117-ANGEBOT", unterkunftId,
  quelle: "telefon", kostenEuro: 640, naechte: 10,
  entschiedenVon: "banc", entschiedenAm: "2026-09-25", ...o });

describe("R1-17 — la decision ne reste pas orpheline", () => {
  it("la decision de la maison supprimee est MARQUEE, pas effacee", async () => {
    const u = await unterkunftRepository.anlegen(
      { name: "P-R117-HAUS", adresse: "P-R117-WEG 1", plaetze: 4 }, "banc");
    const e = await unterkunftEntscheidungRepository
      .entscheidungFesthalten(entscheidung(u.id), "banc");
    expect(e.unterkunftId).toBe(u.id);

    await unterkunftRepository.loeschen(u.id, "banc", "banc R1-17");

    const nach = await unterkunftEntscheidungRepository.liste();
    const meine = nach.find((x) => x.id === e.id);
    expect(meine, "la decision reste lisible — c'est une trace").toBeTruthy();
    expect(meine.unterkunftEntfernt).toBe(true);
    expect(meine.unterkunftEntferntAm).toBeTruthy();
    // Le nom est recopie : sans lui, la ligne ne nommerait plus rien.
    expect(meine.unterkunftName).toBe("P-R117-HAUS");
    // Et le cout decide ne bouge pas d'un centime.
    expect(meine.kostenEuro).toBe(640);
  });

  it("la decision d'une AUTRE maison n'est pas touchee", async () => {
    const a = await unterkunftRepository.anlegen(
      { name: "P-R117-HAUS-A", adresse: "A 1", plaetze: 4 }, "banc");
    const b = await unterkunftRepository.anlegen(
      { name: "P-R117-HAUS-B", adresse: "B 1", plaetze: 4 }, "banc");
    const ea = await unterkunftEntscheidungRepository
      .entscheidungFesthalten(entscheidung(a.id), "banc");
    const eb = await unterkunftEntscheidungRepository
      .entscheidungFesthalten(entscheidung(b.id,
        { mitarbeiterName: "P-R117-MANN-B", von: "2026-10-02" }), "banc");

    await unterkunftRepository.loeschen(a.id, "banc", "banc R1-17");

    const nach = await unterkunftEntscheidungRepository.liste();
    expect(nach.find((x) => x.id === ea.id).unterkunftEntfernt).toBe(true);
    expect(nach.find((x) => x.id === eb.id).unterkunftEntfernt).toBeUndefined();
  });

  it("une offre EXTERNE (unterkunftId null) ne se fait pas marquer", async () => {
    const u = await unterkunftRepository.anlegen(
      { name: "P-R117-HAUS", adresse: "P-R117-WEG 1", plaetze: 4 }, "banc");
    const extern = await unterkunftEntscheidungRepository
      .entscheidungFesthalten(entscheidung(null), "banc");
    await unterkunftRepository.loeschen(u.id, "banc", "banc R1-17");
    const nach = await unterkunftEntscheidungRepository.liste();
    expect(nach.find((x) => x.id === extern.id).unterkunftEntfernt).toBeUndefined();
  });

  it("les candidats a la main de la MEME cle survivent a l'ecriture", async () => {
    const u = await unterkunftRepository.anlegen(
      { name: "P-R117-HAUS", adresse: "P-R117-WEG 1", plaetze: 4 }, "banc");
    await unterkunftEntscheidungRepository
      .entscheidungFesthalten(entscheidung(u.id), "banc");
    const k = await unterkunftEntscheidungRepository.kandidatHinzufuegen(
      { mitarbeiterName: "P-R117-KANDIDAT", baustelle: "P-R117-BAU",
        von: "2026-10-05", bis: "2026-10-09", grund: "banc" }, "banc");

    await unterkunftRepository.loeschen(u.id, "banc", "banc R1-17");

    // La cle porte DEUX listes : ecrire l'une ne doit pas effacer l'autre.
    const kand = await unterkunftEntscheidungRepository.kandidatenListe();
    expect(kand.map((x) => x.id)).toContain(k.id);
  });
});
