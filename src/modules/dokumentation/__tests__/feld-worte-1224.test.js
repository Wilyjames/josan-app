// 24.12.2026 — les livres (PDF) nomment les champs du Verlauf en allemand : ni nom de code, ni JSON ; aucune valeur ne tombe.
import { describe, it, expect } from "vitest";
import { feldWort, verlaufWertText } from "../buecher/feldWorte.js";
import { korrekturenAus } from "../buecher/_gemeinsam.js";

describe("feldWorte", () => {
  it("objet, date, oui/non, liste, objet dans l'objet", () => {
    expect(verlaufWertText({ mitarbeiterId: "m-1", weekTag: "21.12-27.12.26", von: "2026-12-21", spaet: true, menge: 2.5, leer: "", nix: null })).toBe("Kennung der Person: m-1 · Woche: 21.12-27.12.26 · von: 21.12.2026 · verspätet: ja · Menge: 2,5");
    expect(verlaufWertText({ ziel: { baustelle: "Muster", d: 0 }, zugeordneteNamen: ["A", "B"] })).toBe("Ziel: (Baustelle: Muster · Wochentag: 0) · Personen: A, B");
    expect(verlaufWertText("frei")).toBe("frei"); expect(verlaufWertText(0)).toBe("0"); expect(verlaufWertText(null)).toBe(""); expect(verlaufWertText({})).toBe("");
    expect(verlaufWertText('{"stunden":8}')).toBe("Stunden: 8"); expect(verlaufWertText("{kein Objekt")).toBe("{kein Objekt");
  });
  it("un champ inconnu reste lisible", () => { expect(feldWort("tageOhneAu")).toBe("Tage Ohne Au"); expect(feldWort("lagerId")).toBe("Lager Kennung"); expect(feldWort("Freies Wort")).toBe("Freies Wort"); });
  it("la ligne d'une Korrektur dans le livre", () => {
    const [k] = korrekturenAus([{ ts: "2026-12-21T08:00:00Z", akteur: "Muster", aktion: "bestand_korrigiert", domaene: "material", vorher: { imLager: 3 }, nachher: { imLager: 5 }, ref: { artikelId: "a-1" } }]);
    expect(k.was).toBe("im Lager: 3 → im Lager: 5 · Bezug: Kennung des Artikels: a-1");
  });
});
