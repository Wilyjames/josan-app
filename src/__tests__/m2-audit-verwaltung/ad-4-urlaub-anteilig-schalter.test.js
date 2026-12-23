// M2 · AD-4 (décision du propriétaire 11.11) — LE CONGÉ AU PRORATA DE L'EINTRITT ET DE L'AUSTRITT
// (§5 BUrlG), DERRIÈRE SON INTERRUPTEUR `verwaltung:ad4_urlaub_anteilig` (AUS par défaut).
// Fiche : docs/schalter/verwaltung-ad4-urlaub-anteilig.md. Ce banc joue les deux positions.
// Joue toujours (pas de VERW_ROUGE). DONNÉES INVENTÉES : aucun nom, des fiches « ma-erf-* ».
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { urlaubsAnspruchStandard } from "../../lib/vertrag.js";
import { urlaubAnspruchAnzeige, urlaubRestAnzeige } from "../../modules/verwaltung/logic.js";
import { urlaubAnspruchStandardFest } from "../../modules/verwaltung/urlaubSaisieFest.js";
import { AD4_SCHALTER, urlaubsAnspruchStandardAnteilig, volleMonate, anteilRunden, ad4Anteil }
  from "../../modules/verwaltung/urlaubAnteilig.js";

const NOW = new Date("2026-11-11T10:00:00Z");
const EIN = () => _readFromFuerBank({ [AD4_SCHALTER]: "ein" });
const AUS = () => _readFromFuerBank({});
const voll = (extra = {}) => ({ id: "ma-erf-1", vertrag: "vollzeit_168", ...extra });   // droit dérivé : 24
const rest = (ma, konto = { jahr: 2026, genommen: 0 }) =>
  urlaubRestAnzeige(konto, NOW, urlaubsAnspruchStandardAnteilig(ma, NOW)).wert;

describe("AD-4 — Urlaub au prorata, interrupteur verwaltung:ad4_urlaub_anteilig", () => {
  afterEach(() => { _readFromFuerBank(null); });

  it("EIN · Eintritt au 15.03 : avril–décembre = 9 mois complets → 20 + 4 × 9/12 = 23 (minimum légal entier, 23.12.2026)", () => {
    EIN();
    expect(volleMonate("2026-03-15", "", 2026)).toBe(9);
    const ma = voll({ eintritt: "2026-03-15" });
    expect(urlaubsAnspruchStandardAnteilig(ma, NOW)).toBe(23);
    expect(rest(ma)).toBe(23);
  });

  it("EIN · Austritt au 30.06 : janvier–juin = 6 mois complets → 24 × 6/12 = 12", () => {
    EIN();
    expect(volleMonate("2019-04-01", "2026-06-30", 2026)).toBe(6);
    const ma = voll({ eintritt: "2019-04-01", austritt: "2026-06-30" });
    expect(urlaubsAnspruchStandardAnteilig(ma, NOW)).toBe(12);
    // une sortie le 15.06 : juin n'est pas complet → 5 mois → 10
    expect(urlaubsAnspruchStandardAnteilig(voll({ austritt: "2026-06-15" }), NOW)).toBe(10);
  });

  it("EIN · Eintritt au 01.01 : 12/12, le droit entier, inchangé", () => {
    EIN();
    expect(volleMonate("2026-01-01", "", 2026)).toBe(12);
    expect(urlaubsAnspruchStandardAnteilig(voll({ eintritt: "2026-01-01" }), NOW)).toBe(24);
    // et une Eintritt d'une année passée ne réduit rien
    expect(urlaubsAnspruchStandardAnteilig(voll({ eintritt: "2024-03-15" }), NOW)).toBe(24);
  });

  it("EIN · Eintritt et Austritt la même année : les mois complets entre les deux", () => {
    EIN();
    // 15.03 → 31.08 : avril–août = 5 mois → 24 × 5/12 = 10
    expect(volleMonate("2026-03-15", "2026-08-31", 2026)).toBe(5);
    expect(urlaubsAnspruchStandardAnteilig(voll({ eintritt: "2026-03-15", austritt: "2026-08-31" }), NOW)).toBe(10);
    // 01.02 → 15.04 : février et mars = 2 mois → 4
    expect(urlaubsAnspruchStandardAnteilig(voll({ eintritt: "2026-02-01", austritt: "2026-04-15" }), NOW)).toBe(4);
    // aucun mois complet : 0
    expect(urlaubsAnspruchStandardAnteilig(voll({ eintritt: "2026-05-10", austritt: "2026-05-20" }), NOW)).toBe(0);
  });

  it("EIN · arrondi §5 Abs. 2 BUrlG : au moins un demi-jour → jour entier supérieur ; en dessous, la fraction reste", () => {
    EIN();
    expect(anteilRunden(12.5)).toBe(13);          // juste un demi-jour : vers le haut
    expect(anteilRunden(18.75)).toBe(19);
    expect(anteilRunden(4.25)).toBe(4.25);        // moins d'un demi-jour : reste tel quel
    expect(anteilRunden(18)).toBe(18);
    // 30 jours/an (Stammdaten « Urlaub/J. »), Eintritt 15.07 : août–déc = 5 → 12,5 → 13
    expect(urlaubsAnspruchStandardAnteilig(voll({ urlaubTage: 30, eintritt: "2026-07-15" }), NOW)).toBe(13);
    // 26 jours/an, Eintritt 15.10 : nov–déc = 2 → 4,333… → 4,33 (pas arrondi vers le bas)
    expect(urlaubsAnspruchStandardAnteilig(voll({ urlaubTage: 26, eintritt: "2026-10-15" }), NOW)).toBe(4.33);
  });

  it("EIN · aucun jour pris n'est retiré : seul le droit et le solde changent", () => {
    EIN();
    const ma = voll({ eintritt: "2026-03-15" });
    const konto = { jahr: 2026, genommen: 20 };
    expect(urlaubRestAnzeige(konto, NOW, urlaubsAnspruchStandardAnteilig(ma, NOW)).wert).toBe(3);   // 23 − 20
    expect(konto.genommen).toBe(20);
    // un Anspruch saisi à la main garde le dernier mot
    expect(urlaubAnspruchAnzeige({ anspruch: 21 }, urlaubsAnspruchStandardAnteilig(ma, NOW)).wert).toBe(21);
  });

  it("AUS (défaut) : strictement identique à urlaubsAnspruchStandard, au jour près", () => {
    const faelle = [
      voll({ eintritt: "2026-03-15" }), voll({ austritt: "2026-06-30" }), voll({ eintritt: "2026-01-01" }),
      voll({ eintritt: "2026-03-15", austritt: "2026-08-31" }), voll({ urlaubTage: 30, eintritt: "2026-07-15" }),
      { id: "ma-erf-2", vertrag: "teilzeit_80", eintritt: "2026-09-01" }, { id: "ma-erf-3", vertrag: "geringfuegig_40" }, {},
    ];
    for (const wert of [null, {}, { [AD4_SCHALTER]: "an" }, { [AD4_SCHALTER]: "EIN" }, { [AD4_SCHALTER]: true }]) {
      _readFromFuerBank(wert);
      for (const ma of faelle) {
        expect(urlaubsAnspruchStandardAnteilig(ma, NOW)).toBe(urlaubsAnspruchStandard(ma));
        const k = { jahr: 2026, genommen: 3 };
        expect(urlaubRestAnzeige(k, NOW, urlaubsAnspruchStandardAnteilig(ma, NOW)))
          .toEqual(urlaubRestAnzeige(k, NOW, urlaubsAnspruchStandard(ma)));
      }
    }
    AUS();
    expect(urlaubsAnspruchStandardAnteilig(voll({ eintritt: "2026-03-15" }), NOW)).toBe(24);
  });

  // 21.12 (oubli, prod 46d67593ac) : la prod a remplacé les appels du 11.11 par
  // urlaubAnspruchStandardFest(m, k.jahr) (année du COMPTE, P1 P54). Le prorata
  // est posé DANS ce point unique : les mêmes écrans (et ceux venus depuis)
  // passent par lui. Le câblage est vérifié au point unique ET à chaque écran.
  it("les écrans du solde passent par le prorata (Verwaltung, MA-Stunden, aperçu d'approbation)", () => {
    const src = (p) => readFileSync(p, "utf8");
    expect(src("src/modules/verwaltung/urlaubSaisieFest.js")).toMatch(/return ad4Anteil\(festOhneAnteil\(ma, jahr\), ma, jahr\);/);
    const v = src("src/modules/verwaltung/components/VerwaltungBereich.jsx");
    expect((v.match(/urlaubAnspruchStandardFest\(m, k\.jahr\)/g) || []).length).toBeGreaterThanOrEqual(2);
    expect(src("src/modules/maDesign2/stunden/Stunden.jsx")).toMatch(/urlaubAnspruchStandardFest\(ma \|\| \{\}, kontoRoh\.jahr\)/);
    expect(src("src/modules/abwesenheit/useUrlaubVorschau.js")).toMatch(/urlaubAnspruchStandardFest\(m, konto && konto\.jahr\)/);
  });

  it("EIN · le point unique (urlaubAnspruchStandardFest) rend le prorata ; AUS : la valeur de la prod", () => {
    const ma = voll({ eintritt: "2026-03-15" });
    expect(urlaubAnspruchStandardFest(ma, 2026)).toBe(urlaubsAnspruchStandard(ma, 2026));
    _readFromFuerBank({ [AD4_SCHALTER]: "ein" });
    expect(urlaubAnspruchStandardFest(ma, 2026)).toBe(23);
    expect(urlaubAnspruchStandardFest(ma, 2027)).toBe(24);
    expect(ad4Anteil(null, ma, 2026)).toBe(null);
  });
});
