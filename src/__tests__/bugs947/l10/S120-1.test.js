// ============================================================
//  BUGS-947 / L10 · S120-1 — LA GARDE DU MOIS CLOS SAUTAIT SUR UN OBJET DATE.
//
//  `korrekturKontext` lisait son jour avec `String(schichtDatum).slice(0,10)`,
//  alors que `tagIso` existe dix lignes plus haut DANS LE MEME FICHIER pour
//  les deux formes qui arrivent ici. Sur un objet Date, `String(d)` rend
//  « Mon Aug 03 2026 … » : les dix premiers caracteres valent « Mon Aug 0 »,
//  `monat` ne ressemble a rien, la fonction rend `null` — et un `null` veut
//  dire « rien a verifier ». Le mois clos ne gardait donc plus rien : un fait
//  d'un mois PAYE se corrigeait sans motif, sans controle de profil et sans
//  ligne de Verlauf.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../../modules/abschluss/repository.js", () => ({
  abschlussRepository: { istGeschlossen: vi.fn(async (monat) => monat === "2026-08") },
}));

const { korrekturKontext } = await import("../../../modules/durchfuehrung/repository.js");
const { abschlussRepository } = await import("../../../modules/abschluss/repository.js");

beforeEach(() => { abschlussRepository.istGeschlossen.mockClear(); });

describe("S120-1 · la porte du mois clos lit les deux formes de jour", () => {
  it("garde le mois clos quand le jour arrive en objet Date", async () => {
    const r = await korrekturKontext({ schichtDatum: new Date(2026, 7, 3), rolle: "einsatzleiter" });
    expect(abschlussRepository.istGeschlossen).toHaveBeenCalledWith("2026-08");
    // La porte REPOND — elle ne se tait plus.
    expect(r).not.toBeNull();
    expect(r.erlaubt).toBe(false);
  });

  it("une chaine ISO se comporte exactement comme avant", async () => {
    const r = await korrekturKontext({ schichtDatum: "2026-08-03", rolle: "einsatzleiter" });
    expect(abschlussRepository.istGeschlossen).toHaveBeenCalledWith("2026-08");
    expect(r.erlaubt).toBe(false);
  });

  it("un mois ouvert n'a rien a garder, dans les deux formes", async () => {
    expect(await korrekturKontext({ schichtDatum: "2026-09-03" })).toBeNull();
    expect(await korrekturKontext({ schichtDatum: new Date(2026, 8, 3) })).toBeNull();
  });

  it("un jour illisible ne devient pas un mois", async () => {
    expect(await korrekturKontext({ schichtDatum: "irgendwas" })).toBeNull();
    expect(await korrekturKontext({ schichtDatum: new Date("pas une date") })).toBeNull();
    expect(await korrekturKontext({})).toBeNull();
  });
});
