// ============================================================
//  NUIT 23.11 · n°606 · d3-23 — UN CAS CLASSÉ EST ANONYME POUR QUI NE PEUT PAS ÉCRIRE.
//  Liste « Geklärt » de FgProbleme : la ligne ne porte pas d'id, seul le bouton
//  « wieder öffnen » le porte. Un profil qui lit sans écrire voit donc une ligne sans
//  identité, alors que la liste des cas ouverts porte l'id sur la ligne.
//  Correctif sous read_from["fahrgemeinschaft:geklaert_id_1123"] = "an" (AUS par défaut).
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import FgProbleme from "../../../modules/fahrgemeinschaft/components/FgProbleme.jsx";
import { darfSchreiben } from "../../../lib/roles.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const SCHALTER = "fahrgemeinschaft:geklaert_id_1123";
const ID_OFFEN = "fgp-test-offen-1";
const ID_KLAR = "fgp-test-klar-1";
const PROBLEME = [
  { id: ID_OFFEN, fgId: "fg-t1", typ: "sonstiges", text: "Kein Fahrer für Testbaustelle", status: "offen" },
  { id: ID_KLAR, fgId: "fg-t1", typ: "sonstiges", text: "Testperson fährt mit", status: "geklaert" },
];
const FG = [{ id: "fg-t1", baustelle: "Testbaustelle", datum: "2026-12-03" }];
const markup = (drole) => renderToStaticMarkup(createElement(FgProbleme, {
  probleme: PROBLEME, fahrgemeinschaften: FG, toast: () => {}, akteur: "Test Akteur", drole,
}));
const zaehle = (m, id) => m.split(`data-id="${id}"`).length - 1;
const AN = () => schalterLeserSetzen(() => ({ [SCHALTER]: "an" }));
afterEach(() => schalterLeserSetzen(null));

describe("d3-23 · la ligne du cas classé porte son id", () => {
  it("AN : un profil qui lit sans écrire voit l'id du cas classé sur la ligne", () => {
    AN();
    expect(darfSchreiben("fahrgemeinschaft", "statistiker")).toBe(false);
    const m = markup("statistiker");
    expect(m).not.toContain('data-anker="fg-problem-wieder-oeffnen"');
    expect(zaehle(m, ID_KLAR)).toBe(1);
  });
  it("AN : avec le droit d'écrire, ligne + bouton, comme la liste des cas ouverts", () => {
    AN();
    const m = markup("einsatzleiter");
    expect(zaehle(m, ID_OFFEN)).toBe(2);
    expect(zaehle(m, ID_KLAR)).toBe(2);
  });
  it("AUS (défaut) : le rendu d'avant, octet pour octet (pas d'id sur la ligne)", () => {
    expect(zaehle(markup("statistiker"), ID_KLAR)).toBe(0);
    expect(zaehle(markup("einsatzleiter"), ID_KLAR)).toBe(1);
    schalterLeserSetzen(() => ({ [SCHALTER]: "aus" }));
    expect(zaehle(markup("statistiker"), ID_KLAR)).toBe(0);
  });
});
