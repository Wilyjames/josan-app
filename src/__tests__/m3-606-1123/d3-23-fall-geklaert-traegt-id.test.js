// ============================================================
//  n°606 · D3-23 (M3.w10, 23.11.2026) — un cas Fahrgemeinschaft CLASSÉ ne dit pas lequel il est, pour qui ne peut pas
//  écrire. La ligne d'un cas ouvert porte `data-id` ; celle d'un cas clarifié ne le portait que sur le bouton
//  « ↺ wieder öffnen », rendu seulement si l'on peut écrire. Un profil en lecture voyait « ✓ Geklärt » sans identité.
//  Clé fahrgemeinschaft:d3_23_1123 — AN : la ligne du cas classé porte son id ; AUS : le DOM d'aujourd'hui.
//  Banc de COMPORTEMENT (le rendu, pour un profil vérifié en lecture). Données inventées.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import FgProbleme from "../../modules/fahrgemeinschaft/components/FgProbleme.jsx";
import { darfSchreiben } from "../../lib/roles.js";

const KEY = "fahrgemeinschaft:d3_23_1123";
const ID_OFFEN = "fgp-erf-offen", ID_KLAR = "fgp-erf-geklaert";
const PROBLEME = [
  { id: ID_OFFEN, fgId: "fg-erf", typ: "fahrer_fehlt", text: "Kein Fahrer (erfunden)", status: "offen" },
  { id: ID_KLAR, fgId: "fg-erf", typ: "sonstiges", text: "Erledigt (erfunden)", status: "geklaert" },
];
const FG = [{ id: "fg-erf", baustelle: "ERF Baustelle", datum: "2026-12-03" }];
const markup = (drole) => renderToStaticMarkup(createElement(FgProbleme, { probleme: PROBLEME, fahrgemeinschaften: FG, toast: () => {}, akteur: "Erfunden", drole }));
const zahl = (m, id) => m.split(`data-id="${id}"`).length - 1;
afterEach(() => { schalter.an = {}; });

describe("D3-23 · AN — le cas classé garde son identité, même sans le bouton", () => {
  it("profil en LECTURE : « ✓ Geklärt » à l'écran ET l'id du cas sur sa ligne", () => {
    schalter.an = { [KEY]: true };
    expect(darfSchreiben("fahrgemeinschaft", "statistiker")).toBe(false);
    const m = markup("statistiker");
    expect(m).toContain("Geklärt");
    expect(m).not.toContain('data-anker="fg-problem-wieder-oeffnen"');
    expect(zahl(m, ID_KLAR)).toBe(1);
  });
  it("profil qui écrit : la ligne ET son bouton (comme la liste des cas ouverts)", () => {
    schalter.an = { [KEY]: true };
    expect(darfSchreiben("fahrgemeinschaft", "einsatzleiter")).toBe(true);
    const m = markup("einsatzleiter");
    expect(zahl(m, ID_OFFEN)).toBe(2);
    expect(zahl(m, ID_KLAR)).toBe(2);
  });
});

describe("D3-23 · AUS — témoin : le DOM d'aujourd'hui", () => {
  it("la ligne du cas classé ne porte pas d'id ; seul le bouton (profil qui écrit) le porte", () => {
    expect(zahl(markup("statistiker"), ID_KLAR)).toBe(0);
    expect(zahl(markup("einsatzleiter"), ID_KLAR)).toBe(1);
    expect(zahl(markup("einsatzleiter"), ID_OFFEN)).toBe(2);
  });
});
