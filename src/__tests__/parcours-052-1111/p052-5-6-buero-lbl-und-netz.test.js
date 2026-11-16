// ============================================================
//  P052-5, P052-6 (parcours 052, 11.11.2026) · Lohn › Büro — lot K.
//  ① P052-5 : au téléphone (390 px), la table « Ventilation » se lit en cartes
//     par `data-lbl` ; les deux cellules « (€) » n'en portaient pas — « 150,00 € »
//     et « — » sans libellé. Elles portent « Baustelle (€) » / « Büro (€) », et
//     gardent leur garde de RÔLE puis `betragZeigen` (n°392, K-1675) au FOND.
//  ② P052-6 : réseau coupé, « Erfassen » attendait la porte sans rien dire.
//     L'écran le dit AVANT d'attendre ; la ligne part toujours une fois, avec
//     la même clef (rien ne change à la porte).
//  Données inventées.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { BUERO_OHNE_NETZ_TEXT, bueroOhneNetzMelden } from "../../modules/lohn/bueroNetz.js";

const VUE = readFileSync(new URL("../../modules/lohn/components/BueroTab.jsx", import.meta.url), "utf8");

describe("P052-5 · les cellules € de la Ventilation portent leur libellé", () => {
  it("Baustelle (€) : libellé ET garde de rôle puis betragZeigen dans la même balise", () => {
    expect(VUE).toMatch(/<td className="r" data-lbl=\{tt\("Baustelle \(€\)"\)\}>\{!euroJePerson \? STRICH : bstOk \? euro\(z\.v\.baustelle\.betrag\)/);
  });
  it("Büro (€) : libellé ET garde de rôle puis betragZeigen dans la même balise", () => {
    expect(VUE).toMatch(/<td className="r" data-lbl=\{tt\("Büro \(€\)"\)\}>\{!euroJePerson \? STRICH : bueroOk/);
  });
});

describe("P052-6 · « Erfassen » sans réseau le dit avant d'attendre", () => {
  it("hors ligne : un toast « warn » avec le texte, une seule fois", () => {
    const toast = vi.fn();
    expect(bueroOhneNetzMelden(toast, (s) => s, { onLine: false })).toBe(true);
    expect(toast).toHaveBeenCalledTimes(1);
    expect(toast).toHaveBeenCalledWith(BUERO_OHNE_NETZ_TEXT, "warn");
    expect(BUERO_OHNE_NETZ_TEXT).toMatch(/^Kein Netz/);
  });
  it("en ligne, ou navigateur inconnu : rien", () => {
    const toast = vi.fn();
    expect(bueroOhneNetzMelden(toast, (s) => s, { onLine: true })).toBe(false);
    expect(bueroOhneNetzMelden(toast, (s) => s, null)).toBe(false);
    expect(bueroOhneNetzMelden(null, (s) => s, { onLine: false })).toBe(true);
    expect(toast).not.toHaveBeenCalled();
  });
  it("speichern l'appelle APRÈS le Ja des Rückfragen et AVANT l'await de la porte, clef inchangée", () => {
    const i = VUE.indexOf("const speichern = async () => {");
    const corps = VUE.slice(i, VUE.indexOf("const konditionSpeichern", i));
    const melden = corps.indexOf("bueroOhneNetzMelden(toast, tt)");
    expect(melden).toBeGreaterThan(corps.indexOf("rueckfrageJa("));
    expect(melden).toBeLessThan(corps.indexOf("await bueroRepository.eintragen({ ...form, akteur: wer, clientRequestId: ruf() })"));
  });
});
