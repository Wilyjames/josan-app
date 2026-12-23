import { describe, it, expect } from "vitest";
import { arbzgServerText, arbzgVerstossText } from "../arbzgWorte.js";
import { arbzgRefusText } from "../../modules/assistent/arbzgZelle.js";
import { ARBZG_MINUTEN } from "../arbzg.js";
describe("un refus ArbZG se dit en mots simples", () => {
  const V = [{ name: "Muster Eins", tag: 3, regeln: ["tag_plafond", "ruhe"] }, { name: "Muster Eins", tag: 4, regeln: ["ruhe"] }, { name: "Muster Zwei", tag: 3, regeln: ["nacht"] }];
  it("une personne une fois, ses jours derrière, aucun nom de règle", () => {
    expect(arbzgVerstossText(V)).toBe("Muster Eins: Do mehr als 10 Stunden am Tag, weniger als 11 Stunden Ruhe; Fr weniger als 11 Stunden Ruhe · Muster Zwei: Do zu viel Nachtarbeit");
    expect(arbzgRefusText(V)).toBe("ArbZG: Speichern verweigert — " + arbzgVerstossText(V)); expect(arbzgVerstossText(V)).not.toMatch(/_|Tag \d/);
  });
  it("les nombres dits sont ceux de la règle", () => { expect([ARBZG_MINUTEN.tag_plafond, ARBZG_MINUTEN.ruhe, ARBZG_MINUTEN.tag_regel]).toEqual([600, 660, 480]); });
  it("la phrase du serveur aussi ; une autre erreur : null", () => {
    expect(arbzgServerText("ArbZG: Speichern verweigert (2026-12-24, tag_plafond, ruhe)")).toBe("ArbZG: Speichern verweigert — 24.12.2026: mehr als 10 Stunden am Tag, weniger als 11 Stunden Ruhe");
    expect(arbzgServerText("permission denied")).toBe(null); expect(arbzgServerText(undefined)).toBe(null);
  });
});
