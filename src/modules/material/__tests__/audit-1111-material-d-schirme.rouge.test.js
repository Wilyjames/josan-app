// ============================================================
//  AUDIT 1111 · MATERIAL — banc ROUGE des écrans (rouge sur 32i).
//  Fautes E1 et E2 du rapport docs/AUDIT-1111/material.md.
//  Le dépôt n'a pas de DOM de test (pas de jsdom) : la partie écran se
//  prouve par la source, la partie calcul par la vraie fonction.
//  Données inventées. Ce banc ne corrige rien.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { geplanteAusgabe } from "../logic.js";

const SHEET = readFileSync(new URL("../components/MaterialAktionSheet.jsx", import.meta.url), "utf8");
const MA = readFileSync(new URL("../components/MaterialMaBereich.jsx", import.meta.url), "utf8");
const VERF = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");

describe("AUDIT-MAT E1 · une Ausgabe ne réécrit pas le total du plan avec la quantité sortie", () => {
  const A = { id: "aud-bake", name: "Aud-Bake", einheit: "Stück", bestand: 30 };
  const weeks = [{ monday: "2026-11-16", blocks: [{ titles: ["AUD-A"], days: [{ uhrzeit: "07:00" }, null, null, null, null, null, null],
    mat: [{ artikelId: A.id, name: A.name, menge: 10 }] }] }];
  const bew = [{ id: "x1", artikelId: A.id, typ: "ausgabe", menge: 8, baustelle: "AUD-A", empfaenger: "MA probe",
    ts: "2026-11-10T08:00:00.000Z" }];
  it("la vorgabe porte le RESTE (2), pas le total du plan (10)", () => {
    const v = geplanteAusgabe(A, weeks, bew, new Date("2026-11-12T08:00:00.000Z"));
    expect(v && v.menge).toBe(2);
  });
  // Les deux feuilles écrivent `onPlanMengeAendern(vorgabe, menge)` dès que la
  // quantité sortie diffère de ce reste : App.jsx pose alors `m.menge = menge`.
  // Plan 10, 8 dehors, 3 de plus → la ligne du plan passe à 3 (11 dehors).
  // Et rien ne vérifie que la Baustelle choisie est celle de la vorgabe.
  for (const [nom, src] of [["MaterialAktionSheet", SHEET], ["MaMaterialSheet", MA]]) {
    it(`${nom} : le rappel du plan vérifie la Baustelle et n'écrase pas le total par la quantité sortie`, () => {
      const zeile = src.split("\n").find((l) => /onPlanMengeAendern\s*\(\s*vorgabe/.test(l)
        || /onPlanMengeAendern&&Number\(menge\)!==Number\(vorgabe\.menge\)\)onPlanMengeAendern\(vorgabe/.test(l));
      const idx = src.indexOf(zeile);
      const bedingung = src.slice(Math.max(0, idx - 400), idx + zeile.length);
      expect(bedingung, "la condition ne regarde pas vorgabe.baustelle").toMatch(/vorgabe\.baustelle/);
      expect(zeile, "la quantité sortie devient le total du plan").not.toMatch(/einheitNr\s*\?\s*1\s*:\s*Number\(menge\)\s*\)/);
    });
  }
});

describe("AUDIT-MAT E2 · la veille des 14 jours n'écrit pas pour un rôle sans droit d'écriture", () => {
  it("l'effet qui appelle fehlschlagVerbuchen est gardé par darfIchSchreiben", () => {
    const start = VERF.indexOf("fehlgeschlageneKandidaten(bewegungen");
    const effekt = VERF.slice(VERF.lastIndexOf("useEffect(", start), VERF.indexOf("}, [bewegungen]", start));
    expect(effekt).toContain("mat.fehlschlagVerbuchen(");
    expect(effekt, "aucune garde de droit : un Teamleiter écrit le Fehlschlag").toMatch(/darfIchSchreiben|darfSchreiben/);
  });
});
