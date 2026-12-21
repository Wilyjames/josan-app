// ============================================================
//  NUIT 1121 · M8.lnw — L'ÉCRAN LN DU MITARBEITER NE MONTRE PLUS DE DATE ISO.
//
//  HF21 (17.11, hotfix du propriétaire) a retiré les dates ISO des cartes
//  « Nicht möglich ». Il en restait : la ligne « Durch den Nachweis dieser
//  Baustelle abgedeckt (2026-11-04 → 2026-11-05) » (écran v2 `SakraLnSuivi`,
//  celui de la prod, et l'écran d'hier), « (eingereicht: 2026-… → 2026-…) »
//  et la question « Nachweis-Datei wirklich entfernen? » (« Zeitraum:
//  2026-… → 2026-… »). Le magasin garde l'ISO ; l'écran dit le jour comme
//  partout sur cet écran : « Mi 04.11. → Do 05.11. ». Noms inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import SakraLnSuivi from "../../modules/ln/components/SakraLnSuivi.jsx";
import * as suivi from "../../modules/ln/sakraLnSuivi.js";

const GEDECKT = { key: "k", status: "akzeptiert", baustelle: "Beispielstadt Hbf", dd: new Date(2026, 10, 5), d: 3, uhrzeit: "22:00-05:00",
  dateien: [], gedecktVon: "w|0|2", rec: { st: "geprueft", zeitraum: { von: "2026-11-04", bis: "2026-11-05" } } };
const OFFEN = { ...GEDECKT, key: "o", status: "eingereicht" };
const html = (eintraege) => renderToStaticMarkup(createElement(SakraLnSuivi, { eintraege, nichtMoeglich: [], zeitraumVon: () => ({ von: "2026-11-04", bis: "2026-11-05" }),
  setZr: () => {}, hochladen: () => {}, zuruecknehmen: () => {}, oeffnen: () => {} }));
const ISO = /\d{4}-\d{2}-\d{2} → \d{4}-\d{2}-\d{2}/;

describe("le Zeitraum d'un Nachweis se lit en allemand", () => {
  it("la règle pure : « Mi 04.11. → Do 05.11. », un seul jour une seule fois, rien d'inventé", () => {
    expect(typeof suivi.suiviZeitraum).toBe("function");
    expect(suivi.suiviZeitraum({ von: "2026-11-04", bis: "2026-11-05" })).toBe("Mi 04.11. → Do 05.11.");
    expect(suivi.suiviZeitraum({ von: "2026-11-04", bis: "2026-11-04" })).toBe("Mi 04.11.");
    expect(suivi.suiviZeitraum({ von: "2026-11-04" })).toBe("Mi 04.11.");
    expect(suivi.suiviZeitraum(null)).toBe("");
  });

  it("écran v2 (prod) : la ligne « abgedeckt » ne porte plus l'ISO", () => {
    const h = html([OFFEN]);
    expect(h).toContain("Durch den Nachweis dieser Baustelle abgedeckt");
    expect(h).not.toMatch(ISO);
    expect(h).toContain("Mi 04.11. → Do 05.11.");
  });

  it("les deux écrans et la question de retrait passent par la règle (plus d'ISO interpolé)", () => {
    for (const f of ["SakraLnSuivi.jsx", "SakraLnBereich.jsx"]) {
      const q = readFileSync(new URL("../../modules/ln/components/" + f, import.meta.url), "utf8");
      expect(q, f).not.toMatch(/zeitraum\.von\} → \{e\.rec\.zeitraum\.bis\}/);
      expect(q, f).not.toMatch(/\$\{zeit\.von\} → /);
      expect(q, f).toMatch(/suiviZeitraum\(/);
    }
  });
});
