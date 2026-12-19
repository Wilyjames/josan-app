// concept 8.2 · C2-INVERSE (lot 5) — le décideur choisit Kosten vor Reserve ; la règle de chaque comparaison est gardée.
// Monde ENTIÈREMENT FICTIF du ch. 09 (_kapitel09.js, prix = Testdaten).
import { describe, it, expect } from "vitest";
import { zielSuche } from "../varianten.js";
import { abwaegen, regelVon, VORRANG, VORRANG_STANDARD } from "../abwaegung.js";
import { zustand09, mandat09 } from "./_kapitel09.js";

const r = zielSuche(mandat09(), zustand09());

describe("concept 8.2 · ordre recommandé et choix du décideur", () => {
  it("proposition par défaut (Reserve vor Kosten) : robust, sparsam, référence ; règle gardée par comparaison", () => {
    const a = abwaegen(r);
    expect(a.vorrang).toBe(VORRANG_STANDARD);
    expect(a.reihenfolge.map((x) => x.key)).toEqual(["robust", "sparsam", "referenz"]);
    expect(a.vergleiche.map((x) => x.kriterium)).toEqual(["Reserve erhalten", "Möglichst viel neuer Dienst, der wirklich trägt"]);
    expect(a.vergleiche[0].text).toMatch(/„Robust“ vor „Sparsam“/);
    expect(a.regel).toHaveLength(6);
    expect(a.regel[3]).toBe("Reserve erhalten");
  });
  it("le décideur met l'économie avant la réserve : sparsam 465 € passe devant robust 545 €", () => {
    const a = abwaegen(r, { vorrang: "kosten" });
    expect(a.reihenfolge.map((x) => x.key)).toEqual(["sparsam", "robust", "referenz"]);
    expect(a.vergleiche[0].kriterium).toBe("Bekannte Mehrkosten, dann unbekannte Kosten");
    expect(a.vorrangText).toBe(VORRANG.kosten);
    expect(regelVon("kosten").slice(3, 5)).toEqual(["kosten", "reserve"]);
  });
  it("obligations et volume restent devant : la référence (32 Std.) reste dernière quel que soit le choix", () => {
    for (const v of ["reserve", "kosten"]) expect(abwaegen(r, { vorrang: v }).reihenfolge.at(-1).key).toBe("referenz");
  });
  it("une variante qui perd un engagement protégé ne remonte jamais", () => {
    const billig = { key: "x", titel: "X", abgedeckt: ["C"], volumen: { minuten: 99999 }, kosten: { vollstaendig: true, bekannt: 0, fehlt: [] }, widersteht: ["s"], reserve: ["a", "b"] };
    const a = abwaegen({ ...r, varianten: [billig, ...r.varianten] }, { vorrang: "kosten" });
    expect(a.reihenfolge.at(-1).key).toBe("x");
    expect(a.hinweis).toMatch(/nur, solange Pflichten/);
  });
  it("valeur inconnue → proposition par défaut ; entrée jamais modifiée (même sortie qu'avant)", () => {
    const vorher = JSON.stringify(r);
    expect(abwaegen(r, { vorrang: "egal" }).vorrang).toBe("reserve");
    abwaegen(r, { vorrang: "kosten" });
    expect(JSON.stringify(r)).toBe(vorher);
    expect(JSON.stringify(zielSuche(mandat09(), zustand09()))).toBe(vorher);
  });
});
