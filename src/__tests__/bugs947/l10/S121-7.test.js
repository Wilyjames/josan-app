// ============================================================
//  BUGS-947 / L10 · S121-7 — UN ETAT VIDE QUI PARLAIT D'UNE AUTRE SECTION.
//
//  Dans l'Assistent, la section du BESOIN affichait, quand elle n'avait
//  aucune ligne, le texte des Vorschläge : « der Assistent hat nichts
//  vorzuschlagen ». Deux faits differents : zero ligne de besoin ne veut pas
//  dire « rien a proposer », cela veut dire qu'aucun besoin n'a ete trouve
//  sur la periode. Le lecteur cherchait une proposition absente au lieu de
//  lire un fait, et pouvait croire l'assistant en panne.
//
//  TEXTE NEUF, a signaler au lot i18n (L02) : « Kein Bedarf für diesen
//  Zeitraum gefunden. » attend ses cinq traductions. En attendant, `tt` rend
//  l'allemand — ce que fait tout texte non encore traduit dans ce depot.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(
  new URL("../../../modules/einsatzsteuerung/components/AssistentPanel.jsx", import.meta.url), "utf8");

// L'etat vide du BESOIN, avec son ancre.
const bedarfLeer = SRC.slice(
  SRC.indexOf('data-anker="vorschau.bedarf.leer"'),
  SRC.indexOf('data-anker="vorschau.bedarf.leer"') + 1400);

describe("S121-7 · l'etat vide du besoin dit le besoin", () => {
  it("nomme le BESOIN absent, et sur la periode", () => {
    expect(bedarfLeer).toContain('tt("Kein Bedarf für diesen Zeitraum gefunden.")');
  });

  it("ne parle plus des propositions de l'assistant", () => {
    expect(bedarfLeer).not.toMatch(/vorzuschlagen/);
    expect(bedarfLeer).not.toMatch(/nichts vorschlagen/);
  });

  it("la section des Vorschläge garde, elle, son propre texte", () => {
    // Le texte des propositions existe toujours dans le fichier — il n'a
    // simplement plus cours dans la section du besoin.
    expect(SRC).toMatch(/vorzuschlagen|Vorschläge/);
  });
});
