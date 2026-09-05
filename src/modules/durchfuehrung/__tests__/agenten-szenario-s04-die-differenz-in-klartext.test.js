// ============================================================
//  S04 « Ist-Zeiten unter dem Regen » — LA DIFFÉRENCE SE LIT, ELLE NE SE
//  CALCULE PAS DE TÊTE.
//
//  Mesuré à l'écran le 05.09.2026 : le Durchführung-Board et la ligne Ist du
//  Mitarbeiter montraient les deux plages (« geplant 13:00–23:00 », « Ist
//  13:00–23:40 ») et rien d'autre. Le scénario exige le contraire, mot pour
//  mot : « L'écran doit afficher la DIFFÉRENCE : +0:40 en clair, pas un
//  chiffre nu ». C'est ce chiffre qui déclenche « Ist akzeptiert », qui part
//  au Lohn (9,67 h au lieu de 9,00 h) et qui justifie le Nachtzuschlag.
//
//  Ce banc tient le calcul PUR. Les deux écrans (Präsenz-Kontrolle et la
//  ligne Ist du Mitarbeiter) l'appellent — un seul calcul, deux lecteurs.
// ============================================================
import { describe, it, expect } from "vitest";
import { istAbweichung, abweichungText, spanneMinuten,
  schichtDifferenz } from "../differenz.js";

describe("S04 · abweichungText — le signe AVANT le chiffre", () => {
  it("40 minutes de retard s'écrivent « +0:40 »", () => {
    expect(abweichungText(40)).toBe("+0:40");
  });
  it("un départ anticipé s'écrit avec le moins de la maison", () => {
    expect(abweichungText(-15)).toBe("-0:15");
  });
  it("l'égalité se dit « ±0:00 » — jamais un vide qui passerait pour une absence", () => {
    expect(abweichungText(0)).toBe("±0:00");
  });
  it("au-delà de l'heure, les minutes restent sur deux chiffres", () => {
    expect(abweichungText(125)).toBe("+2:05");
    expect(abweichungText(-60)).toBe("-1:00");
  });
});

describe("S04 · spanneMinuten — le service qui passe minuit", () => {
  it("13:00–23:40 fait 640 minutes brutes", () => {
    expect(spanneMinuten({ von: "13:00", bis: "23:40" })).toBe(640);
  });
  it("21:00–05:00 fait 480 minutes, pas −960", () => {
    expect(spanneMinuten({ von: "21:00", bis: "05:00" })).toBe(480);
  });
  it("une plage amputée ne rend rien — « not found » n'est pas « égal »", () => {
    expect(spanneMinuten({ von: "13:00" })).toBe(null);
    expect(spanneMinuten({})).toBe(null);
  });
});

describe("S04 · istAbweichung — le jeudi 10.09 de Marek Nowak", () => {
  it("plan 13:00–23:00, Ist 13:00–23:40 → +0:40", () => {
    const a = istAbweichung({ plan: { von: "13:00", bis: "23:00" },
      ist: { von: "13:00", bis: "23:40" } });
    expect(a.minuten).toBe(40);
    expect(a.art).toBe("mehr");
    expect(a.text).toBe("+0:40");
  });
  it("la pause s'annule : le +0:40 brut est le +0:40 net (9,00 h → 9,67 h)", () => {
    // 13:00–23:00 pause 60 = 540 min = 9,00 h ; 13:00–23:40 pause 60 = 580 min.
    const a = istAbweichung({ plan: { von: "13:00", bis: "23:00" },
      ist: { von: "13:00", bis: "23:40" } });
    expect((540 + a.minuten) / 60).toBeCloseTo(9.67, 2);
  });
  it("une Nachtschicht finie plus tôt : 21:00–05:00 → 21:00–04:30 = -0:30", () => {
    expect(istAbweichung({ plan: { von: "21:00", bis: "05:00" },
      ist: { von: "21:00", bis: "04:30" } }).text).toBe("-0:30");
  });
  it("sans Ist saisi, aucun écart n'est affirmé", () => {
    expect(istAbweichung({ plan: { von: "13:00", bis: "23:00" }, ist: {} })).toBe(null);
  });
  it("wie geplant se dit « ±0:00 », pas rien", () => {
    expect(istAbweichung({ plan: { von: "06:00", bis: "16:00" },
      ist: { von: "06:00", bis: "16:00" } }).text).toBe("±0:00");
  });
});

describe("S04 · schichtDifferenz porte le chiffre dans son texte", () => {
  it("la ligne personne dit les deux plages ET l'écart", () => {
    const d = schichtDifferenz({
      plan: { von: "13:00", bis: "23:00",
        personen: [{ name: "Marek Nowak", funktion: "325 BÜP" }] },
      ist: { von: "13:00", bis: "23:00",
        personen: [{ name: "Marek Nowak", von: "13:00", bis: "23:40" }] } });
    const u = d.unterschiede.find((x) => x.art === "zeit_person");
    expect(u.text).toContain("13:00–23:40");
    expect(u.text).toContain("+0:40");
    expect(u.minuten).toBe(40);
  });
  it("la ligne Schicht porte le même écart", () => {
    const d = schichtDifferenz({
      plan: { von: "13:00", bis: "23:00", personen: [] },
      ist: { von: "13:00", bis: "23:40", personen: [] } });
    const u = d.unterschiede.find((x) => x.art === "zeit");
    expect(u.text).toContain("+0:40");
    expect(u.minuten).toBe(40);
  });
  it("rien ne bouge → aucune ligne d'écart inventée", () => {
    const d = schichtDifferenz({
      plan: { von: "06:00", bis: "16:00", personen: [{ name: "Ali Demir" }] },
      ist: { von: "06:00", bis: "16:00", personen: [{ name: "Ali Demir" }] } });
    expect(d.wieGeplant).toBe(true);
  });
});
