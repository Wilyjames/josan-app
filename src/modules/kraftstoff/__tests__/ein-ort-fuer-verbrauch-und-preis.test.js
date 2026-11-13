// ============================================================
//  27.10.2026 · ORDRE DE PROPRIETAIRE — « rien ne doit être redondant » ; choix du
//  jour : « Module Carburant ». Verbrauch, Verbrauch Bus et Kraftstoffpreis
//  se modifiaient à DEUX endroits : Kraftstoff › Auswertung › Woche (FuelSec,
//  master/chefin/kraftstoff) et Stammdaten › PARAMETER. Le gestionnaire
//  Kraftstoff n'a pas les Stammdaten : la main reste au module ; les
//  Stammdaten LISENT et renvoient au module. (La Wochenbilanz montait déjà
//  FuelSec sans droit d'écrire.)
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { quelle } from "../../../__tests__/_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();
const zeileVon = (i) => APP.slice(0, i).split("\n").length;
const fn = (name) => { const a = APP.indexOf(`function ${name}(`); return [zeileVon(a), zeileVon(APP.indexOf("\nfunction ", a + 10))]; };

describe("un seul endroit pour Verbrauch et Preis", () => {
  for (const feld of ["verbrauch:", "verbrauchBus:", "preis:"]) {
    it(`« ${feld} » ne s'écrit qu'au module Kraftstoff (FuelSec)`, () => {
      const treffer = [...APP.matchAll(new RegExp(`setStammdaten\\(\\{\\.\\.\\.sd,${feld}`, "g"))].map((m) => zeileVon(m.index));
      expect(treffer).toHaveLength(1);
      const [von, bis] = fn("FuelSec");
      expect(treffer[0]).toBeGreaterThan(von);
      expect(treffer[0]).toBeLessThan(bis);
    });
  }
  it("les Stammdaten lisent et renvoient au module", () => {
    expect(APP).toContain('data-anker="stamm.kraftstoff-parameter-lesend"');
    expect(APP).toContain('onZiel({view:"fuel"})');
    expect(APP).toMatch(/value=\{sd\.preis\} readOnly disabled/);
  });
  it("la Wochenbilanz monte FuelSec sans droit d'écrire", () => {
    expect(APP).toContain('<FuelSec week={week} sd={sd} anfragen={anfragen}/>');
  });
});
