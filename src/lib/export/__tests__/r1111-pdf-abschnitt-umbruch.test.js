// Revue 11.11 (A.l-pdf) · FAUTE : le titre d'un Abschnitt (nom d'une Baustelle,
// d'un client) replié sur plusieurs lignes n'avançait que d'UNE ligne : son
// sous-titre et le paragraphe suivant étaient écrits par-dessus. Et le titre
// d'une table, posé sans largeur, filait jusqu'au bord de la feuille.
import { describe, it, expect } from "vitest";
import { neuesDokument, abschnittBlock, absatzBlock, tabelleBlock } from "../dokument.js";
import { seiten } from "./_pdfLesen.js";

const LANG = "Baustelle Gleiserneuerung Hauptbahnhof Nord Abschnitt 4 bis 7 Nachtschicht und Tagschicht im Wechsel ";

describe("PDF · un titre replié pousse ce qui suit", () => {
  for (const ebene of [1, 2, 3]) it(`Abschnitt ebene ${ebene} : titre, sous-titre et suite ne se recouvrent pas`, async () => {
    const [s] = await seiten(neuesDokument({ titel: "T", bloecke: [
      abschnittBlock({ titel: LANG.repeat(3), ebene, untertitel: "Untertitel mit vielen Worten ".repeat(10) }),
      absatzBlock("Danach kommt der Absatz."),
    ] }));
    const inhalt = s.items.filter((i) => i.y < s.H - 60 && i.y > 50).sort((a, b) => b.y - a.y);
    expect(inhalt.length).toBeGreaterThanOrEqual(5);
    expect(inhalt.at(-1).s).toBe("Danach kommt der Absatz.");
    for (let k = 1; k < inhalt.length; k++)
      expect(inhalt[k - 1].y - inhalt[k].y, `« ${inhalt[k].s.slice(0, 24)} » sur la ligne d'avant`).toBeGreaterThanOrEqual(Math.min(inhalt[k].h, inhalt[k - 1].h) * 0.95);
  });

  it("le titre long d'une table reste dans les marges et la table commence dessous", async () => {
    const [s] = await seiten(neuesDokument({ titel: "T", bloecke: [
      tabelleBlock({ titel: LANG.repeat(2), kopf: ["Spalte A", "Spalte B"], zeilen: [["1", "2"]] }) ] }));
    const tz = s.items.filter((i) => /Baustelle|Hauptbahnhof|Wechsel|Tagschicht/.test(i.s));
    expect(tz.length).toBeGreaterThanOrEqual(2);
    for (const z of tz) expect(z.x + z.w).toBeLessThanOrEqual(s.W - 39);
    const kopf = s.items.find((i) => i.s === "Spalte A");
    expect(kopf.y).toBeLessThan(Math.min(...tz.map((z) => z.y)) - 8);
  });
});
