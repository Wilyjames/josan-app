// ============================================================
//  BUGS-947 · L13 · JOSAN-V2-L09 (P1) — ON POUVAIT SORTIR LE CA D'UN MOIS
//  CLOTURE.
//
//  `rechnungZeitraumSetzen` porte, noir sur blanc : « re-dater une facture
//  DANS un mois clos y ferait entrer de l'Erloes apres la paie, re-dater
//  HORS d'un mois clos l'en sortirait ». Le code n'en gardait qu'UN SENS :
//  `monatsWache(von)` et `monatsWache(bis)` ne pesaient que la periode
//  NEUVE. Re-dater d'aout (clos) vers septembre (ouvert) passait donc la
//  porte, et le CA du mois paye baissait apres coup.
//
//  LA REGLE : une garde de mois cloture se pose sur l'ancienne ET la
//  nouvelle valeur.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { statistikRepository } from "../../../modules/statistik/repository.js";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Statistiker" });
});

async function monatSchliessen(monat) {
  await abschlussRepository.schliessen({ monat, akteur: "Chefin", rolle: "master" });
  expect(await abschlussRepository.istGeschlossen(monat)).toBe(true);
}

const setzen = (o) => statistikRepository.rechnungZeitraumSetzen({
  nr: "RE-947-L09", akteur: "le propriétaire", drole: "statistiker", ...o });

describe("JOSAN-V2-L09 — le CA d'un mois clos ne sort plus", () => {
  it("SORTIR d'un mois clos vers un mois ouvert est refuse", async () => {
    await monatSchliessen("2026-08");
    await expect(setzen({ von: "2026-09-01", bis: "2026-09-30",
      grund: "Kunde hat korrigiert",
      vorher: { von: "2026-08-01", bis: "2026-08-31", akzeptiert: true } }))
      .rejects.toThrow(/2026-08 ist abgeschlossen/);
  });

  it("l'ancienne borne de FIN compte autant que celle de debut", async () => {
    await monatSchliessen("2026-08");
    await expect(setzen({ von: "2026-09-01", bis: "2026-09-30",
      grund: "Kunde hat korrigiert",
      vorher: { von: "2026-07-15", bis: "2026-08-14", akzeptiert: true } }))
      .rejects.toThrow(/2026-08 ist abgeschlossen/);
  });

  it("DEFAIRE l'acceptation d'une periode close est refuse aussi", async () => {
    await monatSchliessen("2026-08");
    await expect(setzen({ von: "2026-08-01", bis: "2026-08-31",
      akzeptiert: false, grund: "zurueck",
      vorher: { von: "2026-08-01", bis: "2026-08-31", akzeptiert: true } }))
      .rejects.toThrow(/2026-08 ist abgeschlossen/);
  });

  it("ENTRER dans un mois clos reste refuse — le sens deja garde", async () => {
    await monatSchliessen("2026-08");
    await expect(setzen({ von: "2026-08-01", bis: "2026-08-31",
      vorher: { von: "2026-09-01", bis: "2026-09-30", akzeptiert: true },
      grund: "Kunde hat korrigiert" }))
      .rejects.toThrow(/2026-08 ist abgeschlossen/);
  });

  it("deux mois OUVERTS : le geste passe, et sa trace est entiere", async () => {
    const neu = await setzen({ von: "2026-10-01", bis: "2026-10-31",
      grund: "Kunde hat korrigiert",
      vorher: { von: "2026-09-01", bis: "2026-09-30", akzeptiert: true } });
    expect(neu).toEqual({ von: "2026-10-01", bis: "2026-10-31", akzeptiert: true });
  });

  it("la premiere acceptation, sans `vorher`, n'est pas genee", async () => {
    await monatSchliessen("2026-08");
    const neu = await setzen({ von: "2026-09-01", bis: "2026-09-30" });
    expect(neu.von).toBe("2026-09-01");
  });
});
