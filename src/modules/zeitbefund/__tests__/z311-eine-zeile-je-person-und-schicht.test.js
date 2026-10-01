// ============================================================
//  Clause 311 (constat de la fenêtre 6, 01.10.2026) — UNE LIGNE PAR PERSONNE
//  ET PAR SCHICHT. Mesuré en démonstration : une même personne planifiée
//  deux fois sur la même Schicht (« 300 SAS » et « 200 ARB ») donnait deux
//  Zeitbefunde de même identifiant ; React signalait une clé double, gardait
//  ou jetait une ligne au hasard, et la ligne ne relisait plus son état.
// ============================================================
import { describe, it, expect } from "vitest";
import { zeitbefundAus } from "../adapter.js";
import { emptyBlock } from "../../../lib/woche.js";

function woche(personen) {
  const b = emptyBlock();
  b.titles[1] = "Baustelle Beispiel";
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "DB InfraGO AG", anr: "A-1" };
  b.pers = personen.map(([funktion, name]) => {
    const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "" }));
    perDay[1] = { funktion, gemeldet: name, abgerechnet: "" };
    return { perDay };
  });
  return { tag: "28.09-04.10.26", monday: new Date(2026, 8, 28).toISOString(), blocks: [b] };
}

describe("clause 311 — la Zeiterfassung compte une présence par personne et par Schicht", () => {
  it("deux lignes de la même personne sur la même Schicht donnent UN Zeitbefund, la seconde fonction nommée", () => {
    const zs = zeitbefundAus({ week: woche([["300 SAS", "Person A"], ["200 ARB", "Person A"], ["100 SI", "Person B"]]) });
    const ids = zs.map((z) => z.id);
    expect(new Set(ids).size, "aucune clé double").toBe(ids.length);
    expect(zs).toHaveLength(2);
    const a = zs.find((z) => /person a/.test(z.id));
    expect(a.weitereFunktionen, "la seconde fonction reste nommée").toEqual(["200 ARB"]);
  });

  it("TÉMOIN NÉGATIF — deux personnes différentes gardent chacune leur ligne, sans fonction en plus", () => {
    const zs = zeitbefundAus({ week: woche([["300 SAS", "Person A"], ["100 SI", "Person B"]]) });
    expect(zs).toHaveLength(2);
    expect(zs.every((z) => !z.weitereFunktionen)).toBe(true);
  });
});
