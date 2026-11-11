// ============================================================
//  l-woche 4 · 11.11.2026 — L'ABSENCE SE RETROUVE SOUS LA MÊME AUTORITÉ DE
//  NOM QUE LE RESTE DU PLAN (n°321 : `namensSchluessel`).
//
//  `buildAbsences` posait sa clé sous `clean(nom)|jour` et `isAbsent` la
//  demandait pareil : sensible à la casse. Un Antrag au nom « max muster »
//  (saisi à la main, importé) ne retirait pas « Max Muster » du Vorschlag,
//  ne le marquait pas absent au plan, et son jour d'absence « manquait »
//  au LN — alors que perMA, la Doppelschicht, la Ruhezeit et la porte de
//  confirmation tiennent ces deux écritures pour UN homme.
//
//  La clé exacte d'avant reste posée : un lecteur direct de la Map
//  (`abs.get(\`${name}|${iso}\`)`, App.jsx) lit ce qu'il lisait.
// ============================================================
import { describe, it, expect } from "vitest";
import { buildAbsences, isAbsent } from "../../lib/woche.js";

const antrag = (name, extra = {}) => ({ typ: "urlaub", status: "genehmigt", name, von: "2026-11-10", bis: "2026-11-12", art: "Urlaub", ...extra });
const TAG = new Date(2026, 10, 11);

describe("buildAbsences / isAbsent — un homme, quelle que soit l'écriture de son nom", () => {
  it("témoin : même écriture des deux côtés", () => {
    expect(isAbsent(buildAbsences([antrag("Max Muster")]), "Max Muster", TAG)).toBe("Urlaub");
  });
  it("Antrag « max muster », plan « Max Muster » : absent", () => {
    expect(isAbsent(buildAbsences([antrag("max muster")]), "Max Muster", TAG)).toBe("Urlaub");
  });
  it("Antrag « Max Muster », plan « MAX MUSTER » et « max  muster » (double espace) : absent", () => {
    const abs = buildAbsences([antrag("Max Muster")]);
    expect(isAbsent(abs, "MAX MUSTER", TAG)).toBe("Urlaub");
    expect(isAbsent(abs, " Max Muster ", TAG)).toBe("Urlaub");
  });
  it("Krank reste « Krank », hors période rien, un autre homme rien", () => {
    const abs = buildAbsences([antrag("max muster", { typ: "krank" })]);
    expect(isAbsent(abs, "Max Muster", TAG)).toBe("Krank");
    expect(isAbsent(abs, "Max Muster", new Date(2026, 10, 13))).toBeFalsy();
    expect(isAbsent(abs, "Eva Beispiel", TAG)).toBeFalsy();
    expect(isAbsent(abs, "Max Muster", null)).toBeNull();
  });
  it("liste absente ou entrée nulle : une Map vide ou partielle, pas de chute", () => {
    expect(buildAbsences(null).size).toBe(0);
    expect(buildAbsences(undefined).size).toBe(0);
    expect(isAbsent(buildAbsences([null, antrag("Max Muster")]), "Max Muster", TAG)).toBe("Urlaub");
  });
  it("la clé exacte d'avant reste lisible par un lecteur direct de la Map", () => {
    const abs = buildAbsences([antrag("Max Muster")]);
    expect(abs.get("Max Muster|2026-11-11")).toBe("Urlaub");
  });
});
