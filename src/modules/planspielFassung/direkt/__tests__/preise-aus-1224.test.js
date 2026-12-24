// JUMEAU-1 · 24.12.2026 (N8) : le prix d'une heure se cherche dans le projet, le catalogue du Kunde, puis le Leistungsverzeichnis.
import { describe, it, expect } from "vitest";
import { preiseAus, vertraegeAus } from "../kosten/kostenWelt.js";

const projekt = (o = {}) => ({ id: "p1", titel: "Projekt Übung Eins", kunde: "Kunde Eins", baustellen: ["Musterstadt Gbf"], preise: {}, sollStunden: { 100: 2520, 150: 1080 },
  lose: [{ positionen: [{ nr: "01.01.0010", kurztext: "[h] Sicherungsposten (Übung)", preis: 41, mengeLV: 2520 }, { nr: "01.01.0020", kurztext: "[h] Aufsicht (Übung)", preis: 55, mengeLV: 1080 }, { nr: "02.01.0010", kurztext: "[Stk] Schild", preis: 9, mengeLV: 2520 }] }], ...o });

describe("planspielFassung · direkt · kosten · preiseAus", () => {
  it("sans prix au projet : la position en heures dont la quantité est le Soll de la fonction donne le prix", () => {
    expect(preiseAus(projekt())).toEqual({ preis: { 100: 41, 150: 55 }, quelle: { 100: "lv", 150: "lv" } });
  });
  it("le projet passe avant le catalogue du Kunde, qui passe avant le LV", () => {
    const r = preiseAus(projekt({ preise: { 100: "47,5".replace(",", ".") } }), { 100: 30, 150: 60, 300: 70 });
    expect(r.preis).toEqual({ 100: 47.5, 150: 60, 300: 70 });
    expect(r.quelle).toEqual({ 100: "projekt", 150: "kunde", 300: "kunde" });
  });
  it("la règle des groupes du LV (sollLvGruppen) est lue avant la recherche par quantité", () => {
    const r = preiseAus(projekt(), null, { funktionen: { 100: { preis: 43 }, 250: { preis: null } } });
    expect(r.preis).toEqual({ 100: 43, 150: 55 }); expect(r.quelle[100]).toBe("lv");
  });
  it("deux positions en heures de même quantité et de prix différents : aucun prix deviné", () => {
    const p = projekt({ sollStunden: { 100: 2520 }, lose: [{ positionen: [{ nr: "a", kurztext: "[h] Eins", preis: 41, mengeLV: 2520 }, { nr: "b", einheit: "h", kurztext: "Zwei", preis: 44, mengeLV: 2520 }] }] });
    expect(preiseAus(p)).toEqual({ preis: {}, quelle: {} });
  });
  it("un prix vide ou 0 n'est pas un prix", () => {
    expect(preiseAus(projekt({ preise: { 100: "", 150: 0 }, lose: [] }))).toEqual({ preis: {}, quelle: {} });
  });
  it("vertraegeAus : le contrat rendu à la page porte le prix trouvé et sa source ; l'unité se lit aussi dans « [h] »", () => {
    const v = vertraegeAus([projekt()], null, { kataloge: { "Kunde Eins": { 150: 60 } } })[0];
    expect(v.preis).toEqual({ 100: 41, 150: 60 }); expect(v.preisQuelle).toEqual({ 100: "lv", 150: "kunde" });
    expect(v.pos[0].slice(0, 5)).toEqual(["01.01.0010", "h", 2520, 41, "Sicherungsposten (Übung)"]);
    expect(vertraegeAus([projekt()], null)[0].preis).toEqual({ 100: 41, 150: 55 });
  });
});
