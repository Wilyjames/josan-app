// ============================================================
//  BUGS-947 / L10 · S127-6 — LE COCKPIT PROMETTAIT « 10.08.2026 ».
//
//  `baremAnzeige` compose la ligne permanente du cockpit : quel bareme
//  classe, depuis quand, decide par qui. Son propre commentaire ecrit
//  l'exemple — « Günstig · seit 10.08.2026 · Geschäftsführung » — et le texte
//  rendu disait « seit 2026-08-10 ». Un ecran allemand qui affiche une date
//  ISO au milieu d'une phrase allemande.
//
//  Le CHAMP `seit` reste ISO : c'est une donnee, elle se trie et se compare.
//  Seul le texte, qui se lit, change.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { baremAnzeige, STRATEGIE } from "../../../modules/einsatzsteuerung/logic.js";

const HISTORIE = [
  { abIso: "2026-08-10", strategie: STRATEGIE.GUENSTIG, wer: "Geschäftsführung" },
];

describe("S127-6 · la date du bareme se lit en allemand", () => {
  it("ecrit « seit 10.08.2026 » et jamais la forme ISO", () => {
    const a = baremAnzeige(HISTORIE, "2026-09-01");
    expect(a.text).toContain("seit 10.08.2026");
    expect(a.text).not.toContain("2026-08-10");
  });

  it("garde la forme ISO dans le CHAMP, qui est une donnee", () => {
    expect(baremAnzeige(HISTORIE, "2026-09-01").seit).toBe("2026-08-10");
  });

  it("dit encore les trois faits ensemble", () => {
    const t = baremAnzeige(HISTORIE, "2026-09-01").text;
    expect(t).toBe("Zuerst die günstigsten Stundensätze · seit 10.08.2026 · Geschäftsführung");
  });

  it("ne fabrique pas de date quand rien n'a ete choisi", () => {
    const a = baremAnzeige([], "2026-09-01");
    expect(a.seit).toBe("");
    expect(a.text).not.toContain("seit");
  });
});
