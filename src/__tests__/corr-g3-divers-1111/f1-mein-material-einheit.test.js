// CORR-G3 1 (maB3 n°15) · `meinMaterial` rendait la position sans l'unité de l'article : tout lecteur qui écrit
// `m.einheit || "Stück"` (feuille « Material nach Baustelle » du Mitarbeiter) disait « 50 Stück » pour 50 m.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { meinMaterial } from "../../modules/material/logic.js";
import MaterialBlattBs from "../../modules/maB3/MaterialBlattBs.jsx";

const MA = "Erika Beispiel";
const inventar = [
  { id: "a1", name: "Absperrband", kategorie: "sonstiges", einheit: "m", bestand: 500 },
  { id: "a2", name: "Signalhorn", kategorie: "sonstiges", bestand: 10 },
];
const bewegungen = [
  { id: "b1", typ: "ausgabe", artikelId: "a1", menge: 50, baustelle: "BS-1", empfaenger: MA, wer: "Lager", ts: "2026-11-02T08:00:00Z" },
  { id: "b2", typ: "ausgabe", artikelId: "a2", menge: 1, baustelle: "BS-1", empfaenger: MA, wer: "Lager", ts: "2026-11-02T08:00:00Z" },
];

describe("meinMaterial trägt die Einheit des Artikels", () => {
  it("50 m Absperrband bleiben 50 m ; ohne Einheit am Artikel bleibt das Feld leer (der Leser sagt « Stück »)", () => {
    const mein = meinMaterial(inventar, bewegungen, MA);
    const band = mein.find((m) => m.artikelId === "a1"), horn = mein.find((m) => m.artikelId === "a2");
    expect(band.menge).toBe(50);
    expect(band.einheit).toBe("m");
    expect(horn.einheit).toBeUndefined();
  });
  it("die Feuille « Material nach Baustelle » liest die Position allein (kein Artikel-Nachschlag) und sagt « 50 m »", () => {
    const mein = meinMaterial(inventar, bewegungen, MA);
    const h = renderToStaticMarkup(createElement(MaterialBlattBs, { mein, artikelVon: () => null }));
    expect(h).toContain("Absperrband · 50 m");
    expect(h).not.toContain("Absperrband · 50 Stück");
    expect(h).toContain("Signalhorn · 1 Stück");
  });
});
