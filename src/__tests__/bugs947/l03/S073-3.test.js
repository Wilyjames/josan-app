import "../../_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// BUGS-947 / L03 — S073-3 : LE FEIERTAGSZUSCHLAG S ARRETAIT AU 31.12.2026.
//
// `ZUSCHLAG_DEF.feiertage` est un tableau ecrit a la main qui ne porte que
// 2026. Avec la configuration par defaut, un jour ferie de 2027 ne portait
// AUCUN Zuschlag, sans un message.
//
// LE COMPTE A LA MAIN, 01.01.2027, 8 h a 14,00 EUR, Feiertagszuschlag 125 % :
//   Grundlohn    8 × 14,00                    = 112,00 EUR
//   Zuschlag     8 × 14,00 × 1,25             = 140,00 EUR
// AVANT : 0,00 EUR de Zuschlag. 140,00 EUR manquants pour UN homme, UN jour.
import { describe, it, expect } from "vitest";
import { zuschlaegeFuer, deutscheFeiertage, feiertageFuerJahr, ZUSCHLAG_DEF } from "../../../lib/lohn.js";

const SD = (feiertage) => ({
  zuschlaege: {
    regeln: [{ id: "z-fei", name: "Feiertagszuschlag", proz: 125, typ: "feiertag", von: "", bis: "", tage: [], aktiv: true, lohnart: 8102 }],
    feiertage,
  },
});
const RATE = 14;

describe("S073-3 — les jours feries se calculent pour l annee de la Schicht", () => {
  it("le tableau de 2026 du depot sort du calcul a l identique", () => {
    expect(deutscheFeiertage(2026)).toEqual([...ZUSCHLAG_DEF.feiertage].sort());
  });

  it("les cinq jours accroches a Paques suivent Paques", () => {
    // Paques 2027 : dimanche 28.03. Karfreitag le 26, Ostermontag le 29,
    // Himmelfahrt a +39 jours (06.05), Pfingstmontag a +50 (17.05).
    expect(deutscheFeiertage(2027)).toEqual([
      "2027-01-01", "2027-03-26", "2027-03-29", "2027-05-01",
      "2027-05-06", "2027-05-17", "2027-10-03", "2027-12-25", "2027-12-26",
    ]);
    // Paques 2025 : dimanche 20.04.
    expect(deutscheFeiertage(2025)).toEqual([
      "2025-01-01", "2025-04-18", "2025-04-21", "2025-05-01",
      "2025-05-29", "2025-06-09", "2025-10-03", "2025-12-25", "2025-12-26",
    ]);
  });

  it("le 01.01.2027 porte enfin son Feiertagszuschlag", () => {
    const z = zuschlaegeFuer(SD([...ZUSCHLAG_DEF.feiertage]), { von: "08:00", bis: "16:00", net: 480 }, "2027-01-01", RATE);
    expect(z.list).toHaveLength(1);
    expect(z.list[0].h).toBeCloseTo(8, 10);
    expect(z.list[0].eur).toBeCloseTo(140, 10);
  });

  it("un jour ferie de 2026 compte toujours, lui", () => {
    const z = zuschlaegeFuer(SD([...ZUSCHLAG_DEF.feiertage]), { von: "08:00", bis: "16:00", net: 480 }, "2026-10-03", RATE);
    expect(z.list[0].eur).toBeCloseTo(140, 10);
  });

  it("un jour qui n est pas ferie ne porte rien", () => {
    const z = zuschlaegeFuer(SD([...ZUSCHLAG_DEF.feiertage]), { von: "08:00", bis: "16:00", net: 480 }, "2027-01-02", RATE);
    expect(z.list).toEqual([]);
  });

  it("UNE ANNEE QUE LA MAISON A ECRITE N EST JAMAIS RECALCULEE", () => {
    // La chefin a retire le 03.10 de 2027 : le calcul ne le remet pas.
    const eigene = ["2027-01-01", "2027-12-25"];
    expect(feiertageFuerJahr(eigene, 2027)).toEqual(eigene);
    const z = zuschlaegeFuer(SD(eigene), { von: "08:00", bis: "16:00", net: 480 }, "2027-10-03", RATE);
    expect(z.list).toEqual([]);
    // Et 2028, dont la liste ne dit rien, est calculee.
    expect(feiertageFuerJahr(eigene, 2028)).toContain("2028-10-03");
  });

  it("une annee illisible ne fabrique aucun jour ferie", () => {
    expect(deutscheFeiertage("nein")).toEqual([]);
    expect(deutscheFeiertage(null)).toEqual([]);
  });
});
