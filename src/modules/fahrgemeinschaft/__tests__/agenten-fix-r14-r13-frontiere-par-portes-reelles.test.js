// ============================================================
//  03.09.2026 (soir) · R14 ↔ R13 — LA FRONTIÈRE JOUÉE PAR DES PORTES RÉELLES.
//
//  Le banc `agenten-axe-r14-transversal-und-grenzen` prouvait le côté R13 par
//  une LECTURE DE SOURCE (`readFileSync` sur logic.js, à la recherche d'une
//  ligne d'import). Doctrine de la maison : un verdict rendu en LISANT le code
//  ne vaut rien. Ici, le logement est CRÉÉ et OCCUPÉ par les portes réelles de
//  R13 (`unterkunftRepository.anlegen` / `.belegen`, magasin mémoire), puis
//  c'est R14 (`startpunktVon`) qui LIT le magasin réel — la frontière est donc
//  traversée pour de vrai, dans les deux sens et dans les deux temps
//  (pendant le séjour, puis hors séjour).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { unterkunftRepository } from "../../unterkunft/repository.js";
import { startpunktVon } from "../logic.js";

const MA = { id: "ma-r13-anna", start: "Weg 1, 64283 Darmstadt" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("R14 ↔ R13 · le point de départ vient du logement — écrit par R13, lu par R14", () => {
  it("occupation réelle : R14 part de l'adresse du logement, avec son id et son nom", async () => {
    const u = await unterkunftRepository.anlegen(
      { name: "Pension Rhein", adresse: "Rheinstr. 5, 67547 Worms", plaetze: 4 }, "EL");
    await unterkunftRepository.belegen(
      u.id, { maId: MA.id, name: "Anna", von: "2026-09-01", bis: "2026-09-30" }, "EL");

    // Le magasin réel, relu par la porte de lecture de R13.
    const unterkuenfte = await unterkunftRepository.liste();
    expect(unterkuenfte).toHaveLength(1);
    expect(unterkuenfte[0].belegungen).toHaveLength(1);

    const s = startpunktVon({ ma: MA, name: "Anna", datum: "2026-09-07", unterkuenfte });
    expect(s).toMatchObject({
      adresse: "Rheinstr. 5, 67547 Worms",
      quelle: "unterkunft",
      unterkunftId: u.id,
      unterkunftName: "Pension Rhein",
    });
  });

  it("hors séjour, le domicile reprend la main : la frontière est bornée dans le temps", async () => {
    const u = await unterkunftRepository.anlegen(
      { name: "Pension Rhein", adresse: "Rheinstr. 5, 67547 Worms", plaetze: 4 }, "EL");
    await unterkunftRepository.belegen(
      u.id, { maId: MA.id, name: "Anna", von: "2026-09-01", bis: "2026-09-30" }, "EL");
    const unterkuenfte = await unterkunftRepository.liste();

    const s = startpunktVon({ ma: MA, name: "Anna", datum: "2026-10-15", unterkuenfte });
    expect(s.quelle).toBe("wohnort");
    expect(s.adresse).toBe("Weg 1, 64283 Darmstadt");
  });

  it("la libération réelle du lit (R13) déplace le point de départ de R14 dès le lendemain", async () => {
    const u = await unterkunftRepository.anlegen(
      { name: "Pension Rhein", adresse: "Rheinstr. 5, 67547 Worms", plaetze: 4 }, "EL");
    const b = await unterkunftRepository.belegen(
      u.id, { maId: MA.id, name: "Anna", von: "2026-09-01", bis: "" }, "EL");
    const belegungId = (b && b.id) ||
      ((await unterkunftRepository.liste())[0].belegungen[0].id);

    // Avant la libération : le logement commande.
    let liste = await unterkunftRepository.liste();
    expect(startpunktVon({ ma: MA, name: "Anna", datum: "2026-09-20", liste, unterkuenfte: liste }).quelle)
      .toBe("unterkunft");

    // Porte réelle de R13 : on rend le lit au 10.09.
    await unterkunftRepository.freigeben(u.id, belegungId, "2026-09-10", "EL");
    liste = await unterkunftRepository.liste();

    expect(startpunktVon({ ma: MA, name: "Anna", datum: "2026-09-09", unterkuenfte: liste }).quelle)
      .toBe("unterkunft");
    expect(startpunktVon({ ma: MA, name: "Anna", datum: "2026-09-20", unterkuenfte: liste }).quelle)
      .toBe("wohnort");
  });
});
