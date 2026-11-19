// HF P17 (19.11.2026) — clé `lohn_nachweis_festsatz_zeile` (AUS en prod ; fiche
// docs/schalter/lohn-nachweis-festsatz-zeile.md). Vu en capture staging (monde inventé) :
// sous AN, la ligne « 325 – BÜP 24 h × 20,00 € = 480,00 € » paraît, mais la ligne
// « Grundlohn 24 h × 20,00 € = 480,00 € » reste aussi : la liste `grundlohn.versionen`
// (une ligne par taux, lohn:grundlohn_je_satz) n'était pas recalculée par
// `festsatzAufteilen`. La somme des lignes visibles dépassait le total.
// Attendu : sous AN, les heures au taux fixe sortent des lignes Grundlohn ; somme des
// lignes = total. Aucun montant ne change. Sous AUS : rien ne change.
// Personne et montants inventés.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { normSd, statusWirkung, geldLinie } from "../../lib/lohn.js";
import { lohnMineurSetzen, LOHN_MINEURS } from "../../lib/lohnMineurs.js";
import { nachweisMonat } from "../../modules/lohn/nachweis.js";
import { nachweisVorlageDaten } from "../../modules/lohn/nachweisVorlage.js";
import { festsatzImplizit } from "../../modules/lohn/nachweisFestsatz.js";
import { FUNKTIONS_KATALOG } from "../../lib/funktionen.js";

const NAME = "Testperson Delta";
const SD = normSd({
  mitarbeiter: [{ id: "d1", name: NAME, vertrag: "vollzeit_168" }],
  loehne: { d1: { std: 17, "325 BÜP": 20, zusaetze: { 100: 1 } } },
});
const schicht = (tag, funktion) => ({
  name: NAME, monday: new Date("2026-10-12T00:00:00.000Z").toISOString(), tag, funktion,
  von: "07:00", bis: "15:30", net: 480, baustelle: "Musterstrecke",
  wirk: statusWirkung(""), uhrzeit: "07:00-15:30", date: new Date(Date.UTC(2026, 9, 12 + tag)),
});
// Oktober 2026 : 3 jours 325 BÜP, 1 jour 100 SI, 8 h chacun.
const EINSAETZE = [schicht(0, "325 BÜP"), schicht(1, "325 BÜP"), schicht(2, "100 SI"), schicht(3, "325 BÜP")];
const nw = (an) => nachweisMonat({ monat: "2026-10", name: NAME, sd: SD, einsaetze: EINSAETZE, festsatzZeile: an });

// Les lignes d'argent de l'ÉCRAN (NachweisTab.jsx, panneau Lohnkosten, même règle de lecture).
function schirmZeilen(n) {
  const lk = n.lohnkosten, g = lk.grundlohn, out = [];
  if ((g.versionen || []).length > 1) for (const v of g.versionen) out.push(["Grundlohn", v.stunden, v.satz, v.summe]);
  else out.push(["Grundlohn", g.stunden, g.satz, g.summe]);
  for (const f of FUNKTIONS_KATALOG) {
    const x = lk.funktionen[f.code]; if (x) out.push([f.code, x.stunden, x.fest ? x.fest.satz : x.zusatz, x.summe]);
    const xi = festsatzImplizit(lk.funktionen, f.code); if (xi) out.push([f.code + " (implizit)", xi.stunden, xi.zusatz, xi.summe]);
  }
  return out;
}
// Les lignes d'argent du PDF (nachweisVorlage.js), Grundlohn + fonctions.
const pdfZeilen = (n) => nachweisVorlageDaten(n).lohnkosten.zeilen
  .filter((z) => z.label === "Grundlohn" || /^\d{3} - /.test(z.label)).map((z) => [z.label, z.total, z.menge, z.summe]);
const summe = (zeilen) => geldLinie(zeilen.reduce((s, z) => s + (+z[3] || 0), 0));

describe("HF P17 · Delta, Oktober 2026 — lignes Grundlohn sous la clé festsatz", () => {
  beforeAll(() => lohnMineurSetzen(LOHN_MINEURS.GRUNDLOHN_JE_SATZ, true));   // une ligne Grundlohn par taux, comme en staging
  afterAll(() => lohnMineurSetzen(LOHN_MINEURS.GRUNDLOHN_JE_SATZ, null));

  it("le total ne bouge pas entre AUS et AN (624,00 € + VMA 32,00 € = 656,00 €)", () => {
    const aus = nw(false), an = nw(true);
    expect(aus.lohnkosten.stdUndZulagen).toBe(624);
    expect(an.lohnkosten.stdUndZulagen).toBe(624);
    expect(an.lohnkosten.vma).toBe(aus.lohnkosten.vma);
    expect(an.lohnkosten.gesamt).toBe(aus.lohnkosten.gesamt);
    expect(an.lohnkosten.gesamt).toBe(656);
  });

  it("AN, écran : somme des lignes visibles = total ; plus de « Grundlohn 24 h × 20,00 € »", () => {
    const n = nw(true), z = schirmZeilen(n);
    expect(summe(z)).toBe(n.lohnkosten.stdUndZulagen);
    expect(z.filter((r) => r[0] === "Grundlohn")).toEqual([["Grundlohn", 8, 17, 136]]);
    expect(z.find((r) => r[0] === "325")).toEqual(["325", 24, 20, 480]);
  });

  it("AN, PDF : somme des lignes = total ; même lignes Grundlohn qu'à l'écran", () => {
    const n = nw(true), z = pdfZeilen(n);
    expect(summe(z)).toBe(n.lohnkosten.stdUndZulagen);
    expect(z.filter((r) => r[0] === "Grundlohn")).toEqual([["Grundlohn", 8, 17, 136]]);
  });

  it("AUS : l'affichage d'aujourd'hui, mot pour mot", () => {
    const n = nw(false);
    expect(n.lohnkosten.grundlohn).toEqual({ stunden: 32, satz: 17, summe: 616, versionen: [
      { satz: 20, stunden: 24, ab: "2026-10-12", summe: 480 }, { satz: 17, stunden: 8, ab: "2026-10-14", summe: 136 }] });
    expect(n.lohnkosten.funktionen["325"]).toEqual({ stunden: 24, zusatz: 0, summe: 0 });
    expect(schirmZeilen(n).filter((r) => r[0] === "Grundlohn")).toEqual([["Grundlohn", 24, 20, 480], ["Grundlohn", 8, 17, 136]]);
    expect(pdfZeilen(n).filter((r) => r[0] === "Grundlohn")).toEqual([["Grundlohn", 24, 20, 480], ["Grundlohn", 8, 17, 136]]);
    expect(summe(schirmZeilen(n))).toBe(n.lohnkosten.stdUndZulagen);
    // clé absente (aucun read_from dans le banc) = AUS
    const ohne = nachweisMonat({ monat: "2026-10", name: NAME, sd: SD, einsaetze: EINSAETZE });
    expect(ohne.lohnkosten).toEqual(n.lohnkosten);
  });

  it("AN, un seul taux de base (sans lohn:grundlohn_je_satz) : rien d'autre ne change", () => {
    lohnMineurSetzen(LOHN_MINEURS.GRUNDLOHN_JE_SATZ, false);
    try {
      const n = nw(true);
      expect(n.lohnkosten.grundlohn).toEqual({ stunden: 8, satz: 17, summe: 136, stundenGesamt: 32, stundenZumSatz: 8 });
      expect(summe(schirmZeilen(n))).toBe(n.lohnkosten.stdUndZulagen);
    } finally { lohnMineurSetzen(LOHN_MINEURS.GRUNDLOHN_JE_SATZ, true); }
  });
});
