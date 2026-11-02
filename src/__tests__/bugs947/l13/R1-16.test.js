// ============================================================
//  BUGS-947 · L13 · R1-16 — LA MAISON SUPPRIMEE EMPORTAIT SON PASSE.
//
//  `unterkunftRepository.loeschen` sort la FICHE du parc et garde
//  deliberement les contrats et les echeances (n°125 (c)). Mais
//  `kostenAusUnterkunft` ne bouclait que sur les fiches EXISTANTES : le
//  loyer des mois passes disparaissait des couts, et la marge d'un
//  chantier clos changeait apres coup.
//
//  AVANT le correctif : [] — zero euro pour trois mois de contrat.
// ============================================================
import { describe, it, expect } from "vitest";
import { kostenAusUnterkunft } from "../../../modules/statistik/sammler.js";

// Un contrat de la cle soeur `state:unterkunft_vertraege`, dont la fiche
// `uk-weg` n'est plus dans `state:unterkunft` : exactement l'etat du parc
// apres un `loeschen`.
const VERTRAG = { id: "v-weg", unterkunftId: "uk-weg", partner: "Haus Speyer",
  von: "2026-06-01", bis: "2026-08-31", betrag: 900, nebenkosten: 100.25,
  status: "Aktiv" };

describe("R1-16 — le loyer d'une maison supprimee reste un cout", () => {
  it("les mois du contrat produisent leurs positions, fiche absente", () => {
    const out = kostenAusUnterkunft({ unterkuenfte: [] },
      { bisMonat: "2026-09", unterkunftVertraege: [VERTRAG] });
    expect(out.map((p) => p.id)).toEqual([
      "unterkunft:uk-weg:2026-06",
      "unterkunft:uk-weg:2026-07",
      "unterkunft:uk-weg:2026-08",
    ]);
    // Le contrat fait le prix (n°100) : 900,00 + 100,25.
    expect(out.map((p) => p.betrag)).toEqual([1000.25, 1000.25, 1000.25]);
  });

  it("le libelle DIT que la fiche a disparu, et nomme le bailleur", () => {
    const [p] = kostenAusUnterkunft({ unterkuenfte: [] },
      { bisMonat: "2026-06", unterkunftVertraege: [VERTRAG] });
    expect(p.bezeichnung).toContain("gelöscht");
    expect(p.bezeichnung).toContain("Haus Speyer");
    expect(p.quelleId).toBe("uk-weg");
  });

  it("aucun mois HORS contrat : septembre ne coute rien", () => {
    const out = kostenAusUnterkunft({ unterkuenfte: [] },
      { bisMonat: "2026-12", unterkunftVertraege: [VERTRAG] });
    expect(out.every((p) => p.datum < "2026-09-01")).toBe(true);
  });

  it("une maison qui EXISTE ne se compte pas deux fois", () => {
    const HAUS = { id: "uk-weg", name: "Pension Speyer", baustelle: "",
      vertragsBeginn: "2026-06-01" };
    const out = kostenAusUnterkunft({ unterkuenfte: [HAUS] },
      { bisMonat: "2026-09", unterkunftVertraege: [VERTRAG] });
    const ids = out.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((i) => !i.startsWith("unterkunft:ist:"))).toBe(true);
    expect(out.every((p) => !p.bezeichnung.includes("gelöscht"))).toBe(true);
  });
});
