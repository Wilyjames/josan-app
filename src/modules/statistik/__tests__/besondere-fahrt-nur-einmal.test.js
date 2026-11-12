// ============================================================
//  26.10.2026 · ORDRE DE LE PROPRIÉTAIRE — « corrige tout le module Statistik …
//  surtout si tous les Kosten remontent ». INVENTAIRE MESURÉ (démo) : le
//  carburant d'une Besondere Fahrt entrait DEUX FOIS dans la rentabilité.
//    · `kostenAusKraftstoff` (sammler.js) range toute Anfrage genehmigt — la
//      Besondere Fahrt comprise — en position pauschale (sans chantier),
//      avec son Vorschuss et sa correction par Beleg ;
//    · et StatistikBereich.jsx ajoutait ENCORE ces mêmes Anfragen en
//      `besondereKosten` (pool carburant pauschal) : 108 € comptés deux fois.
//  LA RÈGLE : une seule porte, celle du sammler (elle sait le Beleg). L'écran
//  ne recompte plus ; le paramètre `besondereKosten` de la logique reste,
//  pour les bancs qui le pilotent.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kostenAusKraftstoff } from "../sammler.js";

const SRC = readFileSync(new URL("../components/StatistikBereich.jsx", import.meta.url), "utf8");

describe("Besondere Fahrt : un euro, une fois", () => {
  it("le sammler range déjà la Besondere Fahrt genehmigt en position pauschale", () => {
    const pos = kostenAusKraftstoff({ anfragen: [{ id: "bf1", status: "angenommen", besonderheit: "Sonderfahrt",
      name: "P-BF", betragFreigegeben: 108, betragVorschlag: 108, createdAt: "2026-10-10T08:00:00.000Z" }] });
    const p = pos.find((x) => x.quelleId === "bf1");
    expect(p, "la position existe").toBeTruthy();
    expect(p.betrag).toBe(108);
    expect(p.baustelle, "sans chantier : pauschal").toBeNull();
  });
  it("l'écran ne la recompte plus depuis ksAnfragen", () => {
    const i = SRC.indexOf("function useRentabilitaet(");
    const bloc = SRC.slice(i, SRC.indexOf("rentabilitaetJeBaustelle({", i));
    expect(bloc).not.toMatch(/a\.besonderheit && istGenehmigt/);
    expect(bloc).toMatch(/const besondereKosten = 0;/);
  });
});
