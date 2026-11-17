// B1c (17.11.2026) · les écrans qui ne recevaient pas le pointage le lisent ou le transmettent : Statistik
// (firmenkosten), outil LN-Abgleich, vue MA (Stunden), et un hook pour le compte de congés, l'aperçu de la
// Genehmigung et l'avis « Arbeit statt Urlaub ». Sans effet tant que lohn:urlaub_arbeit_mit_ist_1117 est AUS.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const lis = (p) => readFileSync(new URL("../../" + p, import.meta.url), "utf8");

describe("B1c · le pointage arrive aux écrans de congés et de coûts", () => {
  it("le hook ne lit state:ist que si la clé est allumée", () => {
    const s = lis("modules/abwesenheit/useIstFuerUrlaub.js");
    expect(s).toMatch(/if \(!an\) return undefined;/);
    expect(s).toMatch(/sGet\("state:ist", \{\}\)/);
    expect(s).toMatch(/return an \? ist : null;/);
  });
  it("compte de congés (Verwaltung), aperçu de la Genehmigung et avis passent l'Ist", () => {
    expect(lis("modules/verwaltung/components/VerwaltungBereich.jsx")).toMatch(/einsaetze, ist: istU \}\);/);
    expect(lis("modules/abwesenheit/useUrlaubVorschau.js")).toMatch(/allEinsaetze\(data\) : null, ist \}\)/);
    expect(lis("modules/abwesenheit/components/UrlaubArbeitHinweis.jsx")).toMatch(/einsaetze, freigaben, ist \}\);/);
  });
  it("vue MA, Statistik et outil LN-Abgleich passent le pointage", () => {
    expect(lis("modules/maDesign2/stunden/Stunden.jsx")).toMatch(/einsaetze: all, befund \}\);/);
    expect(lis("modules/statistik/firmenkosten.js")).toMatch(/sd: st\.sd \|\| sd, ist, befund \}\)/);
    expect(lis("modules/lohn/lnAbgleichVergleich.js")).toMatch(/einsaetze: gezaehlt, sd, ist \}\);/);
  });
});
