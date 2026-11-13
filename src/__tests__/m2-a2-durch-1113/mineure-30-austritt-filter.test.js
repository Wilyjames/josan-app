// M2.a2-durch (13.11) — FAUTE-A2-partiels-30 (mineure) : le filtre des destinataires
// lisait `ausgetreten`, un champ qu'aucune fiche ne porte ; une sortie s'écrit
// `austritt`. Sous read_from["anforderungen.austritt_filter"] (lu par l'appelant).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { empfaengerWahl, AUSTRITT_FILTER_SCHALTER } from "../../modules/anforderungen/dispoAnsicht.js";

const MA = [
  { id: "1", name: "MA Eins" },
  { id: "2", name: "MA Zwei", austritt: "2026-10-31" },   // sorti
  { id: "3", name: "MA Drei", austritt: "2026-12-31" },   // sort plus tard
];

describe("FAUTE-A2-partiels-30 · les sortis ne reçoivent plus d'Anforderung", () => {
  it("le nom de l'interrupteur", () => expect(AUSTRITT_FILTER_SCHALTER).toBe("anforderungen.austritt_filter"));
  it("AUS : la liste d'avant (le sorti reste proposé)", () => {
    expect(empfaengerWahl(MA).map((m) => m.id).sort()).toEqual(["1", "2", "3"]);
  });
  it("EIN : le sorti n'est plus proposé ; une sortie à venir l'est encore", () => {
    expect(empfaengerWahl(MA, "", { austrittPruefen: true, heute: "2026-11-13" }).map((m) => m.id).sort()).toEqual(["1", "3"]);
  });
  it("l'écran passe l'interrupteur et le jour", () => {
    const J = readFileSync(new URL("../../modules/anforderungen/components/DispoAnforderungen.jsx", import.meta.url), "utf8");
    expect(J).toContain("schalterAn(AUSTRITT_FILTER_SCHALTER)");
    expect(J).toContain("heute: heuteIso() }");
  });
});
