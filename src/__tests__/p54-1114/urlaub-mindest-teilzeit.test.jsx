// ============================================================
//  14.11.2026 · P1 P54 (b) — plancher légal des congés Teilzeit (4 × jours/semaine), sous lohn:urlaub_mindest_teilzeit.
//  AUS (défaut) : le droit d'avant, au jour près, et aucun champ à l'écran. AN : plancher, indication si le nombre manque.
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { lohnMineurSetzen } from "../../lib/lohnMineurs.js";
import { urlaubsAnspruchStandard, vertragsAnspruch, urlaubMindestTeilzeit, urlaubMindestHinweis, arbeitstageProWoche,
  URLAUB_MINDEST_TEILZEIT_SCHALTER as K } from "../../lib/vertrag.js";
import ArbeitstageProWocheFeld from "../../modules/lohn/ArbeitstageProWocheFeld.jsx";

const tz = (x = {}) => ({ id: "t", name: "TZ Probe", vertrag: "teilzeit_80", ...x });
const vz = { id: "v", name: "VZ Probe", vertrag: "vollzeit_168" };
afterEach(() => lohnMineurSetzen(K, null));

describe("P1 P54 (b) · la règle", () => {
  it("le nombre : entier 1–7, sinon null", () => {
    expect(arbeitstageProWoche(tz({ arbeitstageProWoche: 4 }))).toBe(4);
    expect(arbeitstageProWoche(tz({ arbeitstageProWoche: "5" }))).toBe(5);
    for (const v of [null, "", 0, 8, 2.5, "x"]) expect(arbeitstageProWoche(tz({ arbeitstageProWoche: v })), String(v)).toBe(null);
    expect(urlaubMindestTeilzeit(tz({ arbeitstageProWoche: 5 }))).toBe(20);
    expect(urlaubMindestTeilzeit({ ...vz, arbeitstageProWoche: 5 })).toBe(null);   // Teilzeit seulement
  });
  it("AUS (défaut) : le droit d'avant, aucune indication, aucun champ", () => {
    expect(urlaubsAnspruchStandard(tz({ arbeitstageProWoche: 5 }))).toBe(12);
    expect(urlaubsAnspruchStandard(vz)).toBe(24);
    expect(urlaubMindestHinweis(tz())).toBe(null);
    expect(renderToStaticMarkup(createElement(ArbeitstageProWocheFeld, { ma: tz() }))).toBe("");
  });
  it("AN : plancher 4 × jours ; un droit déjà au-dessus ne bouge pas ; sans le nombre, pas de plancher mais une indication", () => {
    lohnMineurSetzen(K, true);
    expect(urlaubsAnspruchStandard(tz({ arbeitstageProWoche: 5 }))).toBe(20);
    expect(vertragsAnspruch(tz({ arbeitstageProWoche: 5 }))).toBe(20);
    expect(urlaubsAnspruchStandard(tz({ arbeitstageProWoche: 2 }))).toBe(12);
    expect(urlaubsAnspruchStandard(tz({ arbeitstageProWoche: 5, urlaubTage: 25 }))).toBe(25);
    expect(urlaubsAnspruchStandard(tz({ arbeitstageProWoche: 5, urlaubTage: 10 }))).toBe(20);
    expect(urlaubsAnspruchStandard(tz())).toBe(12);
    expect(urlaubsAnspruchStandard(vz)).toBe(24);
    expect(urlaubMindestHinweis(tz())).toEqual({ code: "fehlt" });
    expect(urlaubMindestHinweis(tz({ arbeitstageProWoche: 5 }))).toEqual({ code: "angehoben", vorher: 12, mindest: 20 });
    expect(urlaubMindestHinweis(tz({ arbeitstageProWoche: 2 }))).toBe(null);
    expect(urlaubMindestHinweis(vz)).toBe(null);
  });
  it("AN : le champ s'affiche pour un Teilzeit (et l'indication), pas pour un Vollzeit", () => {
    lohnMineurSetzen(K, true);
    const html = renderToStaticMarkup(createElement(ArbeitstageProWocheFeld, { ma: tz() }));
    expect(html).toContain('data-anker="lohn.vertrag.arbeitstage"');
    expect(html).toContain("Tage/Woche fehlen");
    expect(renderToStaticMarkup(createElement(ArbeitstageProWocheFeld, { ma: vz }))).toBe("");
  });
});
