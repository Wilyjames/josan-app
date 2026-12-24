// K7 · S3 (24.12) — un texte écrit par une personne ne devient pas une balise dans la page de la ville.
import { describe, it, expect } from "vitest";
import { harmlos } from "../../modules/planspielFassung/host/harmlos.js";

describe("ville : texte inerte", () => {
  it("aucune balise ni attribut ne naît d'un nom", () => {
    for (const nom of ['Haus <img src=x onerror=alert(1)>', "Halle '\"><i data-k7=1>", "Gbf </b><script>x()</script>", 'x" onmouseover="y()', "<!--", "<x autofocus onfocus=y()>"]) {
      const h = harmlos({ a: [{ name: nom }] }).a[0].name;
      expect(h, nom).not.toMatch(/<[A-Za-z!/?]/);                  // aucune balise ne s'ouvre
      expect(h, nom).not.toMatch(/"\s*>|"[^"]*\son[a-z]+\s*=/);   // ni ne sort d'un attribut pour en poser un
    }
  });
  it("les textes ordinaires et les objets sans danger restent les mêmes", () => {
    const d = { platz: "An <Funktion> weitergeben, <Name> fehlt", name: "D'Arc & Söhne", satz: 'Haus "Sonne" — 3 < 5 Std.', json: '{"a":"b"}', n: 4, w: null, t: new Date(0), l: [1, "x"] };
    expect(harmlos(d)).toBe(d);
  });
  it("un bloc en texte JSON reste du JSON, inerte", () => {
    const roh = JSON.stringify({ a: [["Halle '\"><i data-k7=1>", "An <Funktion> weitergeben"]] });
    const j = JSON.parse(harmlos(roh));
    expect(j.a[0][0]).not.toMatch(/<i|"\s*>/);
    expect(j.a[0][1]).toBe("An <Funktion> weitergeben");
    const sauber = JSON.stringify({ satz: 'er sagte ">" und ging' });
    expect(() => JSON.parse(harmlos(sauber))).not.toThrow();
  });
  it("garde les clés liées : la même règle pour la clé et la valeur", () => {
    const h = harmlos({ "A <b>": { ref: "A <b>" }, m: new Map([["<i>", new Set(["<i>"])]]) });
    expect(Object.keys(h)[0]).toBe(h["A ‹b>"].ref);
    expect(h.m.get("‹i>").has("‹i>")).toBe(true);
  });
});
