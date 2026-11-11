// P069 (corrigée par rev-unterkunft ; était ROUGE VOULU) : la carte de l'Unterkunft écrit « 🌍 5.5 km » (point décimal) au milieu d'un écran allemand — à verdir par la correction dans src/modules/unterkunft/components/UnterkunftHaeuser.jsx (~l. 484)
//
// Parcours 069 (Geschäftsführung · Unterkunft › 🏠 Unterkünfte), joué en local :
// KM saisi « 5,5 » à la création ; la carte affiche « 🌍 5.5 km » alors que
// la même carte écrit « 1.250,50 €/Monat » et que le champ ✏️ Ändern relit « 5,5 ».
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../lib/storage.js";
import UnterkunftHaeuser from "../../modules/unterkunft/components/UnterkunftHaeuser.jsx";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("Parcours 069 · Unterkunft — la distance à la virgule", () => {
  it("« 5,5 km », jamais « 5.5 km »", () => {
    const html = renderToStaticMarkup(createElement(UnterkunftHaeuser, {
      unterkuenfte: [{ id: "u-p069", name: "P069 Haus", status: "Aktiv", plaetze: 4, entfernungKm: 5.5, belegungen: [], zahlungen: [] }],
      zuordnungen: [], zahlungen: [], vertraege: [], mitarbeiter: [], baustellen: [],
      toast: () => {}, akteur: "banc", drole: "chefin" })).replace(/<!-- -->/g, "");
    expect(html).toContain("🌍 5,5 km");
    expect(html).not.toContain("5.5 km");
  });
});
