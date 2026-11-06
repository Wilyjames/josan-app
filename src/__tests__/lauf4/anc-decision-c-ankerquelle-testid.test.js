// ============================================================
//  LAUF 4 · ANC · DÉCISION C (tour 7) : une ankerQuelle désigne une ligne
//  qui PORTE l'ancre citée en data-anker
//
//  Objection de relecture (tour 6) : la lecture du passage de
//  sonstigeAntraegeRepository.vorschussAbziehen (2026-11-30.kontrolle,
//  profil lohn, lesen[0]) avait été remappée vers « vorschuss-summe-abgezogen »
//  avec ankerQuelle LohnabzuegeTab.jsx:468 ; cette ligne porte un
//  data-testid, pas un data-anker : liens --ancres la tient pour
//  introuvable. Elle revient à son nom de 8da506a72
//  (« lohn-abzuege-vorschuss »), sans ankerQuelle, sans pose dans l'app.
//  Le second volet balaie les Drehbücher que le lot a remappés (kontrolle,
//  v3, deckung) : aucune ankerQuelle n'y désigne une ligne qui ne porte
//  l'ancre qu'en data-testid.
//  Le banc lit la SOURCE du Drehbuch et des composants.
// ============================================================
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path"; import process from "node:process";
import { describe, it, expect } from "vitest";

const D = "docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/";
const lire = (f) => readFileSync(resolve(process.cwd(), f), "utf8");

describe("ANC · décision C : ankerQuelle sur une ligne qui porte le data-anker", () => {
  it("vorschussAbziehen (passage, lohn) lesen[0] : nom d'origine, sans ankerQuelle", () => {
    const g = JSON.parse(lire(D + "2026-11-30.kontrolle.json")).gesten
      .find((x) => x.id === "2026-11-30|lohn|passage|sonstigeAntraegeRepository.vorschussAbziehen#kontrolle");
    expect(g).toBeTruthy();
    const l = g.lesen[0];
    expect(l.schirm).toBe("lohnauto");
    expect(l.anker).toBe("lohn-abzuege-vorschuss");
    expect(l.ankerQuelle).toBeUndefined();
  });

  it("LohnabzuegeTab.jsx : le chip de la somme abgezogen n'a qu'un data-testid (aucune pose)", () => {
    const s = lire("src/modules/lohn/components/LohnabzuegeTab.jsx");
    expect(s).toContain('data-testid="vorschuss-summe-abgezogen"');
    expect(s).not.toContain('data-anker="vorschuss-summe-abgezogen"');
    expect(s).not.toContain('data-anker="lohn-abzuege-vorschuss"');
  });

  it("kontrolle / v3 / deckung : aucune ankerQuelle ne désigne une ligne à data-testid seul", () => {
    const fautes = [];
    const cache = new Map();
    const zeilen = (p) => {
      if (!cache.has(p)) { try { cache.set(p, lire(p).split("\n")); } catch { cache.set(p, []); } }
      return cache.get(p);
    };
    for (const f of readdirSync(resolve(process.cwd(), D)).filter((x) => /\.(kontrolle|v3|deckung)\.json$/.test(x))) {
      for (const g of JSON.parse(lire(D + f)).gesten || []) {
        (g.lesen || []).forEach((l, i) => {
          if (!l.ankerQuelle) return;
          for (const m of l.ankerQuelle.matchAll(/(src\/[^\s:()]+):(\d+)/g)) {
            const z = zeilen(m[1])[+m[2] - 1] || "";
            if (z.includes(`data-testid="${l.anker}"`) && !z.includes(`data-anker="${l.anker}"`))
              fautes.push(`${f} ${g.id} lesen[${i}] ${l.anker} @ ${m[1]}:${m[2]}`);
          }
        });
      }
    }
    expect(fautes).toEqual([]);
  });
});
