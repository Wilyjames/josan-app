// P1 P39 (train 41, couloir LU) — les lignes App.jsx de 18-K4/K5 et 02-M5, à poser AVEC
// travail/M4/lignes/T41/P1-P39.txt (src/modules/abwesenheit/__tests__/p39-app-lignes.test.js).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const APP = lies("../../../legacy/App.jsx");

describe("18-K4 · la sentinelle est montée DANS Dispo et lit le cache déjà chargé", () => {
  const debut = APP.indexOf("\nfunction Dispo(props){");
  const fin = APP.indexOf("\nfunction ", debut + 10);
  const dispo = APP.slice(debut, fin);
  it("montée sur la ligne de celle des AU (aucune ligne ajoutée)", () => {
    expect(APP).toMatch(/<AbwesenheitWaechter [^\n]*\/><UebertragVerfallWaechter mitarbeiter=\{data\.stammdaten\.mitarbeiter\}\/>/);
    expect(dispo).toMatch(/<UebertragVerfallWaechter mitarbeiter=\{data\.stammdaten\.mitarbeiter\}\/>/);
  });
  it("Dispo appelle déjà `useVerwaltung()` sans condition : aucune lecture de plus", () => {
    expect(dispo).toMatch(/\n {2}const vwAssistent=useVerwaltung\(\);/);
  });
});

describe("18-K5 · le commentaire du n°132 cite la règle actuelle", () => {
  it("01.04 au matin, pas 30.03", () => {
    expect(APP).toMatch(/uebertragGueltig → now < `\$\{jahr\}-04-01T00:00:00`/);
  });
});

describe("02-M5 · le « Gespräch » sonne chez qui décide, sous antraege:gespraech_glocke", () => {
  const ziele = (APP.match(/const ANTRAG_ZIELE=\{[\s\S]*?\};/) || [""])[0];
  it("AN : Teamleiter et Chefin ; AUS : undefined → le repli Verwaltung", () => {
    expect(ziele).toMatch(/gespraech:luAn\(LU_SCHALTER\.GESPRAECH_GLOCKE\)\?\["dispo:teamleiter","dispo:chefin"\]:undefined/);
  });
  it("ces destinataires décident bien du « Gespräch » par défaut", async () => {
    const { kannBearbeiten } = await import("../../antraege/logic.js");
    expect(kannBearbeiten("teamleiter", "gespraech")).toBe(true);
    expect(kannBearbeiten("chefin", "gespraech")).toBe(true);
  });
});
