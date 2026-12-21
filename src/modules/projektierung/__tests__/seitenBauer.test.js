// ============================================================
//  18.11.2026 · PROJEKTIERUNG · BANC DU CONSTRUCTEUR DE PAGES DU DOSSIER
//
//  Vu au re-test de tous les plans livrés : un titre de partie (« Ausrüstung
//  der Posten ») restait seul en bas d'une page, son tableau partait sur la
//  suivante. Un titre suit toujours le tableau qu'il annonce.
// ============================================================
import { describe, it, expect } from "vitest";
import { seitenBauer } from "../dossierPdfTeile.js";

const messen = (s, g) => String(s).length * g * 0.5;
const texte = (seite) => seite.elemente.filter((e) => e.t === "text").map((e) => e.text);

describe("un titre ne reste pas seul en bas de page", () => {
  it("le tableau ne tient plus sous le titre : le titre passe avec lui sur la page suivante", () => {
    const b = seitenBauer(messen, { titel: "Banc", status: "entwurf" });
    b.absatz("Erste Zeile");
    b.abstand(430);                       // le fil arrive à ~45 pt du bas : le titre seul tiendrait
    b.ueberschrift("Titel der Liste");
    b.tabelle([{ titel: "Position", w: 200 }, { titel: "Quelle", w: null }], [["Signalfahne", "eins zwei drei vier fünf sechs sieben acht neun zehn ".repeat(30)]]);
    const { seiten } = b.fertig();
    expect(seiten).toHaveLength(2);
    expect(texte(seiten[0])).not.toContain("Titel der Liste");
    expect(texte(seiten[1])).toContain("Titel der Liste");
    expect(texte(seiten[1])).toContain("Position");
  });

  it("assez de place : rien ne bouge", () => {
    const b = seitenBauer(messen, { titel: "Banc", status: "entwurf" });
    b.absatz("Erste Zeile");
    b.ueberschrift("Titel der Liste");
    b.tabelle([{ titel: "Position", w: 200 }, { titel: "Quelle", w: null }], [["Signalfahne", "kurz"]]);
    const { seiten } = b.fertig();
    expect(seiten).toHaveLength(1);
    expect(texte(seiten[0])).toEqual(expect.arrayContaining(["Titel der Liste", "Position", "Signalfahne"]));
  });

  it("sans titre non plus, l'en-tête d'un tableau ne reste pas seul en bas de page", () => {
    const b = seitenBauer(messen, { titel: "Banc", status: "entwurf" });
    b.absatz("Erste Zeile");
    b.abstand(435);                       // l’en-tête et 24 pt tiendraient, la première ligne non
    b.tabelle([{ titel: "Position", w: 200 }, { titel: "Quelle", w: null }], [["Signalfahne", "eins zwei drei vier fünf sechs sieben acht neun zehn ".repeat(30)]]);
    const { seiten } = b.fertig();
    expect(texte(seiten[0])).not.toContain("Position");
    expect(texte(seiten[1])).toContain("Position");
  });

  it("un sous-titre (« Ausrüstung der Posten ») suit aussi son tableau", () => {
    const b = seitenBauer(messen, { titel: "Banc", status: "entwurf" });
    b.absatz("Erste Zeile");
    b.abstand(445);
    b.zwischentitel("Ausrüstung der Posten");
    b.tabelle([{ titel: "Position", w: 200 }, { titel: "Quelle", w: null }], [["Signalfahne", "eins zwei drei vier fünf sechs sieben acht neun zehn ".repeat(30)]]);
    const { seiten } = b.fertig();
    expect(texte(seiten[0])).not.toContain("Ausrüstung der Posten");
    expect(texte(seiten[1])).toEqual(expect.arrayContaining(["Ausrüstung der Posten", "Position"]));
  });
});
