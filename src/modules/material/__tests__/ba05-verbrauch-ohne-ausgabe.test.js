// BA-05 · DÉCISION M1 A2 (12.11.2026) : un Verbrauch sans sortie saisie est
// ACCEPTÉ (pas de refus), et le Lager le VOIT (« Verbrauch ohne Ausgabe »,
// affichage seul). Données inventées.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { verbrauchOhneAusgabe, verfolgungKennzahlen } from "../logic.js";

const art = { id: "vo-x", name: "Sh2 Probe", einheit: "Stück", bestand: 100, verbrauchsart: "verbrauchbar" };
const ts = "2026-11-10T08:00:00.000Z";

describe("Verbrauch ohne Ausgabe", () => {
  it("50 consommés là où rien n'est sorti : nommé pour le Lager", () => {
    const bew = [{ id: "v1", artikelId: "vo-x", typ: "verbrauch", menge: 50, baustelle: "BS Leer", ts }];
    expect(verbrauchOhneAusgabe([art], bew)).toEqual([{ artikelId: "vo-x", name: "Sh2 Probe", baustelle: "BS Leer", menge: 50 }]);
    expect(verfolgungKennzahlen([art], bew).verbrauchOhneAusgabe).toHaveLength(1);
  });
  it("consommé dans la limite de ce qui est sorti : rien à signaler", () => {
    const bew = [{ id: "a1", artikelId: "vo-x", typ: "ausgabe", menge: 8, baustelle: "BS A", ts },
      { id: "v1", artikelId: "vo-x", typ: "verbrauch", menge: 6, baustelle: "BS A", ts }];
    expect(verbrauchOhneAusgabe([art], bew)).toEqual([]);
  });
  it("l'écran du Lager porte le repère", () => {
    const src = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/data-anker="material-verbrauch-ohne-ausgabe"/);
    expect(src).toMatch(/kz\.verbrauchOhneAusgabe/);
  });
});
