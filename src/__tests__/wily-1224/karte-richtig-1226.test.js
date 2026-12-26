// S5, 26.12.2026 — Redensarten, die eine falsche Karte öffneten (voll1224/karteRichtig1226.js) : jede gibt den Auftrag in der Form ihrer Karte zurück ; ein ähnlicher Satz mit anderem Sinn bleibt liegen.
import { it, expect } from "vitest";
import { karteRichtig, lagerOderSchutz } from "../../modules/assistent/voll1224/karteRichtig1226.js";
import { gefahrHoeren } from "../../modules/assistent/voll1224/gefahrLage1226.js";
import { fraglich } from "../../modules/assistent/voll1224/privat1226.js";
const k = (s, drole = "chefin") => karteRichtig(s, { drole, welt: null });
it("das Büro : die Redensart wird der Auftrag ihrer Karte", () => {
  expect(k("Einmal Strg+Z für die Planung, bitte.")).toBe("Mach die letzte Änderung rückgängig");
  expect(k("Kannste mir sagen, ob es Silvester am Gbf stürmt?")).toBe("Wetter Silvester am Gbf?");
  expect(k("Ennos Fahrt streichen komplett")).toBe("Lös die Fahrt von Enno auf");
  expect(k("Wir brauchen dringend Absperrgitter, frag die an.")).toBe("Weise der Materialwirtschaft eine Aufgabe zu: Absperrgitter bereitstellen, bis heute");
  expect(k("Das speichern für Projekt Eins, später gucken")).toBe("Speichere die Variante für Projekt Eins");
});
it("die App des Mitarbeiters", () => {
  expect(k("Isch mei Krankezettel bei euch akomme?", "mitarbeiter")).toBe("Ist mein Krankenschein angekommen?");
  expect(k("Schicht wechseln okay für mich", "mitarbeiter")).toBe("Ja, ich nehme den Tausch an");
});
it("was anders gemeint ist, bleibt liegen", () => {
  for (const s of ["Wir brauchen dringend zwei Mann, frag die an.", "Wer fährt morgen?", "Wie ist das Wetter morgen?", "Alba arbeitet am Montag in Testdorf"]) expect(k(s), s).toBe(null);
  for (const s of ["tausch passt mir nicht", "Bin krank, Attest schicke ich euch gleich", "Der Zug ist da"]) expect(k(s, "mitarbeiter"), s).toBe(null);
});
it("Helm und Weste gibt es im Lager und in der Schutzausrüstung : Wily fragt, außer der Satz sagt es", () => {
  expect(lagerOderSchutz("Bestand Helm: 12").chips.map((c) => c.frage)).toEqual(["⇢g:psa_bestand Setz den Bestand von Helm auf 12", "⇢g:mm_bestand Bestand von Helm auf 12"]);
  expect(lagerOderSchutz("Setz den Bestand Helm im Lager auf 12")).toEqual({ satz: "Bestand von Helm auf 12" });
  for (const s of ["Bestand Warnbake: 12", "Winterjacke als Artikel anlegen", "Wie viele Helme haben wir?", "Gib Alba zwei Helme"]) expect(lagerOderSchutz(s), s).toBe(null);
});
it("ein Kratzer am Auto ist keine Gefahr, ein Unfall schon ; « Ich neue Haus » bleibt eine Meldung", () => {
  expect(gefahrHoeren("Der Kastnwong oans hat an Kratzer an da Seitn")).toBe(null);
  expect(gefahrHoeren("Hilfe, Mann liegt im Gleis und blutet")).not.toBe(null);
  for (const s of ["Ich neue Haus, Straße anders", "ich kom doch noch", "In Testdorf eingetroffen"]) expect(fraglich(s), s).toBe(false);
});
