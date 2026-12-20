// ============================================================
//  MOBIL-B (30.11.2026) · P2-7 — URLAUBSANSPRUCH : LA MÊME SAISIE POSE STRICTEMENT LA MÊME VALEUR.
//
//  Verwaltung › Urlaub : Anspruch, Genommen, Übertrag étaient des `<input type="number">` — un iPhone allemand
//  y tape « 12,5 », Safari rend "" : le demi-jour tombait. Ils passent à `ZahlFeld` avec `punktIstDezimal` et
//  six décimales, réglage choisi pour que la chaîne émise donne EXACTEMENT la valeur que posait le champ
//  numérique (« 1.500 » : 1,5 jour, comme `Number("1.500")` ; jamais 1 500).
//
//  Le banc fait passer chaque saisie par les VRAIES fonctions d'enregistrement de l'écran
//  (`anspruchZumSpeichern`, `zahl` de VerwaltungBereich.jsx) : la valeur posée par la chaîne de ZahlFeld et
//  par la chaîne d'un champ numérique est identique (Object.is), pour chaque saisie. Aucun calcul ne change.
//  ROUGE sur ec1f65c688 : les trois champs étaient `type="number"`.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zahlEingabeLesen } from "../../lib/zahlEingabe.js";
import { anspruchZumSpeichern } from "../../modules/verwaltung/urlaubAnspruch.js";
import { zahl } from "../../modules/verwaltung/components/VerwaltungBereich.jsx";

const SRC = readFileSync("src/modules/verwaltung/components/VerwaltungBereich.jsx", "utf8");
const OPT = { nachkomma: 6, punktIstDezimal: true };
const zahlFeldGibt = (t) => { const r = zahlEingabeLesen(t, OPT); return r.wert === "" ? "" : r.wert == null ? null : String(r.wert); };
// Ce que `<input type="number">` rend pour une frappe qu'il accepte : la chaîne telle quelle (Chromium).
const SAISIES = ["25", "30", "0", "24", "12.5", "12.50", "0.5", "1.5", "1.500", "24.25", "-1", "2.75", ""];

describe("Urlaub · Anspruch / Genommen / Übertrag : ZahlFeld, valeur posée strictement identique", () => {
  it("les trois champs sont des ZahlFeld (punktIstDezimal, six décimales), plus aucun type=number", () => {
    for (const k of ["uebertrag"])   // M9 (01.12) : anspruch et genommen portent la borne min de urlaub:nicht_negativ_1201 (hier : les trois)
      expect(SRC, k).toContain(`<ZahlFeld className="inp cell w-menge" punktIstDezimal nachkomma={6} value={entwurf.${k}}`);
    for (const k of ["anspruch", "genommen"])
      expect(SRC, k).toContain(`<ZahlFeld className="inp cell w-menge" punktIstDezimal nachkomma={6} min={urlaubMinNull((entwurf.basis || {}).${k})} value={entwurf.${k}}`);
    for (const k of ["anspruch", "genommen", "uebertrag"])
      expect(SRC, k).not.toContain(`type="number" min="0" value={entwurf.${k}}`);
    // les gestionnaires sont ceux d'hier
    expect(SRC).toContain("onChange={(e) => setEntwurf({ ...entwurf, anspruch: e.target.value })}");
    expect(SRC).toContain("onChange={(e) => setEntwurf({ ...entwurf, genommen: e.target.value })}");
    expect(SRC).toContain("onChange={(e) => setEntwurf({ ...entwurf, uebertrag: e.target.value })}");
  });
  for (const s of SAISIES) {
    it(`saisie « ${s} » : Anspruch (anspruchZumSpeichern, avec et sans Standard), Genommen/Übertrag (zahl ?? 0)`, () => {
      const z = zahlFeldGibt(s);
      expect(z, "ZahlFeld lit la saisie").not.toBeNull();
      for (const std of [null, 24, 30]) expect(Object.is(anspruchZumSpeichern(z, std), anspruchZumSpeichern(s, std)), `std ${std}`).toBe(true);
      expect(Object.is(zahl(z) ?? 0, zahl(s) ?? 0)).toBe(true);
    });
  }
  it("la virgule d'un iPhone : « 12,5 » pose 12,5 (hier : le champ numérique rendait \"\" — le demi-jour tombait)", () => {
    expect(zahlFeldGibt("12,5")).toBe("12.5");
    expect(anspruchZumSpeichern(zahlFeldGibt("12,5"), null)).toBe(12.5);
    expect(zahl(zahlFeldGibt("12,5"))).toBe(12.5);
  });
});
