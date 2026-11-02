//  S054-8 (MEDIUM) — un bloc plus haut qu'une page sortait de la feuille EN
//  SILENCE.
//
//  `platz(h)` ouvrait une page neuve, et le bloc etait pose quand meme.
//  Au-dela de la hauteur utile d'une page, il courait sous le pied et sortait
//  de la feuille — sans qu'une seule ligne n'entre dans `ueberlaeufe`, parce
//  que la mesure ne regardait que le mot le plus LARGE, jamais la hauteur.
//  C'est un faux vert de la meme famille que le n 452 : la mesure doit dire ce
//  qu'elle ne peut pas tenir.
import { describe, it, expect } from "vitest";
import { messeDokumentPdf } from "../../../lib/dokument/pdf.js";

await import("jspdf");

//  Un texte tres long SANS mot trop large : il se coupe proprement en des
//  centaines de lignes, donc l'ancien garde (le mot le plus large) ne voit
//  rien.
const SEHR_LANG = Array.from({ length: 1200 }, (_, i) => `Zeile ${i} mit Text`).join(" ");

const gabarit = (abschnitte) => ({
  id: "g-hoch", version: "1", titel: "Leistungsnachweis",
  kopf: [], abschnitte, unterschriften: [],
});
const feld = (wert) => ({ wert, schicht: "manuell", herkunft: null });

describe("S054-8 — ce qui ne tient pas sur une page se dit", () => {
  it("un champ plus haut qu'une page entre dans les debordements", () => {
    const G = gabarit([{ art: "felder", titel: "A", felder: [{ feld: "bemerkung", label: "Bemerkung" }] }]);
    const D = { id: "d-1", wurzel: "d-1", version: 1, vorlage: "g-hoch", vorlageVersion: "1",
      felder: { bemerkung: feld(SEHR_LANG) } };
    return messeDokumentPdf(G, D).then((plan) => {
      const seite = plan.ueberlaeufe.filter((u) => u.ort === "seite");
      expect(seite.length).toBeGreaterThanOrEqual(1);
      const champ = seite.find((u) => u.feld === "bemerkung");
      expect(champ, "le champ qui deborde n'est pas nomme").toBeTruthy();
      expect(champ.hoehe).toBeGreaterThan(champ.maxHoehe);
    });
  });

  it("un hinweis plus haut qu'une page aussi", async () => {
    const G = gabarit([{ art: "hinweis", text: SEHR_LANG }]);
    const D = { id: "d-1", wurzel: "d-1", version: 1, vorlage: "g-hoch", vorlageVersion: "1", felder: {} };
    const plan = await messeDokumentPdf(G, D);
    expect(plan.ueberlaeufe.some((u) => u.ort === "seite" && u.label === "hinweis")).toBe(true);
  });

  it("une ligne de tableau plus haute qu'une page aussi", async () => {
    const G = gabarit([{ art: "tabelle", tabelle: "stunden", titel: "Stunden",
      spalten: [{ feld: "text", label: "Text", gewicht: 1 }] }]);
    const D = { id: "d-1", wurzel: "d-1", version: 1, vorlage: "g-hoch", vorlageVersion: "1",
      felder: {}, tabellen: { stunden: [{ text: SEHR_LANG }] } };
    const plan = await messeDokumentPdf(G, D);
    expect(plan.ueberlaeufe.some((u) => u.ort === "seite" && u.tabelle === "stunden")).toBe(true);
  });

  it("un document ordinaire n'a AUCUN debordement de page", async () => {
    const G = gabarit([{ art: "felder", titel: "A", felder: [{ feld: "bemerkung", label: "Bemerkung" }] }]);
    const D = { id: "d-1", wurzel: "d-1", version: 1, vorlage: "g-hoch", vorlageVersion: "1",
      felder: { bemerkung: feld("Alles in Ordnung") } };
    const plan = await messeDokumentPdf(G, D);
    expect(plan.ueberlaeufe.filter((u) => u.ort === "seite")).toEqual([]);
  });
});
