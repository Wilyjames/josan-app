// ============================================================
//  P1 P54 (b) — LE PLANCHER DE CONGÉS, derrière `lohn:urlaub_mindest_teilzeit`
//  (livrée ÉTEINTE). Règle : VERDICT M5 20261116T203455Z-M5-M3-e4y7.
//
//  BUrlG §3 Abs. 1 : quatre semaines de congé par an, Teilzeit compris. Dans
//  l'unité de cette app — un jour d'Urlaub est un jour lun–ven, pour tout le
//  monde — quatre semaines font VINGT jours. D'où : droit = max(droit, 20).
//
//  Ce banc tient les deux moitiés : ALLUMÉE, les cinq cas de la règle ;
//  ÉTEINTE, le droit d'aujourd'hui octet pour octet, et c'est le défaut.
//  ⚠ Allumée, la clé fait MONTER de l'argent (Resturlaub, Urlaubsabgeltung,
//  Urlaubsentgelt) : la bascule revient au propriétaire (ECARTS-44).
// ============================================================
import { afterEach, describe, it, expect } from "vitest";
import {
  urlaubsAnspruchStandard, vertragsAnspruch,
  urlaubMindestTeilzeit, urlaubMindestTeilzeitAn, urlaubMindestTeilzeitSetzen,
  URLAUB_MINDEST_SCHALTER, URLAUB_MINDEST_TAGE,
} from "../vertrag.js";

const teilzeit = (urlaubTage = null) => ({ vertrag: "teilzeit_80", urlaubTage });
const vollzeit = (urlaubTage = null) => ({ vertrag: "vollzeit_168", urlaubTage });
const minijob = (urlaubTage = null) => ({ vertrag: "geringfuegig_36", urlaubTage });

afterEach(() => { urlaubMindestTeilzeitSetzen(null); });

describe("P1 P54 (b) · ÉTEINT (le défaut) : le droit d'aujourd'hui, octet pour octet", () => {
  it("sans forçage et sans carte, la clé est ÉTEINTE", () => {
    expect(urlaubMindestTeilzeitAn()).toBe(false);
  });
  it("Teilzeit sans saisie reste à 12 — la ligne d'hier", () => {
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(12);
  });
  it("Vollzeit reste à 24, une saisie reste ce qu'elle est", () => {
    expect(urlaubsAnspruchStandard(vollzeit())).toBe(24);
    expect(urlaubsAnspruchStandard(teilzeit(15))).toBe(15);
    expect(urlaubsAnspruchStandard(teilzeit(25))).toBe(25);
  });
  it("un contrat sans Urlaub rend null, comme avant", () => {
    expect(urlaubsAnspruchStandard(minijob())).toBe(null);
  });
  it("le plancher seul, éteint, rend sa valeur telle quelle", () => {
    expect(urlaubMindestTeilzeit(12)).toBe(12);
    expect(urlaubMindestTeilzeit(null)).toBe(null);
  });
});

describe("P1 P54 (b) · ALLUMÉ : max(droit, 20) — les cinq cas de la règle", () => {
  it("① Teilzeit 12 → 20", () => {
    urlaubMindestTeilzeitSetzen(true);
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(20);
  });
  it("② Vollzeit 24 → 24 : au-dessus du plancher, rien ne bouge", () => {
    urlaubMindestTeilzeitSetzen(true);
    expect(urlaubsAnspruchStandard(vollzeit())).toBe(24);
  });
  it("③ une saisie à 25 → 25 : le plancher ne RABAISSE jamais", () => {
    urlaubMindestTeilzeitSetzen(true);
    expect(urlaubsAnspruchStandard(teilzeit(25))).toBe(25);
    expect(urlaubsAnspruchStandard(vollzeit(30))).toBe(30);
  });
  it("④ une saisie à 15 → 20 : la décision humaine ne passe pas sous la loi", () => {
    urlaubMindestTeilzeitSetzen(true);
    expect(urlaubsAnspruchStandard(teilzeit(15))).toBe(20);
  });
  it("⑤ null → null : un plancher ne CRÉE pas un droit qui n'existe pas", () => {
    urlaubMindestTeilzeitSetzen(true);
    expect(urlaubsAnspruchStandard(minijob())).toBe(null);
  });
});

describe("P1 P54 (b) · ce que le plancher ne fait PAS", () => {
  it("aucun arrondi vers le bas : 12,5 monte à 20, et 20,5 ne descend pas à 20", () => {
    urlaubMindestTeilzeitSetzen(true);
    expect(urlaubMindestTeilzeit(12.5)).toBe(URLAUB_MINDEST_TAGE);
    expect(urlaubMindestTeilzeit(20.5)).toBe(20.5);
    expect(urlaubMindestTeilzeit(20)).toBe(20);
  });
  it("une valeur illisible repart telle quelle — on n'invente pas un droit", () => {
    urlaubMindestTeilzeitSetzen(true);
    expect(urlaubMindestTeilzeit("peut-être")).toBe("peut-être");
    expect(urlaubMindestTeilzeit(undefined)).toBe(undefined);
  });
  it("la clé porte le nom convenu, et le plancher vaut quatre semaines lun–ven", () => {
    expect(URLAUB_MINDEST_SCHALTER).toBe("lohn:urlaub_mindest_teilzeit");
    expect(URLAUB_MINDEST_TAGE).toBe(20);
  });
});

describe("P1 P54 (b) · les LECTEURS du droit suivent d'un seul coup", () => {
  it("le gris du champ (`vertragsAnspruch`) dit le droit réel, éteint comme allumé", () => {
    expect(vertragsAnspruch(teilzeit(25))).toBe(12);
    urlaubMindestTeilzeitSetzen(true);
    expect(vertragsAnspruch(teilzeit(25))).toBe(20);
    expect(vertragsAnspruch(vollzeit())).toBe(24);
  });
  it("le droit figé de la Verwaltung (`urlaubAnspruchStandardFest`) suit aussi", async () => {
    const { urlaubAnspruchStandardFest } = await import("../../modules/verwaltung/urlaubSaisieFest.js");
    expect(urlaubAnspruchStandardFest(teilzeit())).toBe(12);
    urlaubMindestTeilzeitSetzen(true);
    expect(urlaubAnspruchStandardFest(teilzeit())).toBe(20);
  });
});
