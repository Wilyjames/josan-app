// ============================================================
//  M9 (01.12.2026) — décision de la propriétaire (30.11, inbox/M3 dec4 §A.3) : Anspruch et Genommen ≥ 0 à la
//  saisie, Übertrag peut rester négatif ; nouvelles saisies seulement (une valeur stockée négative n'est ni relue
//  ni réécrite). Sous read_from["urlaub:nicht_negativ_1201"] = "an" ; AUS = comme hier. Cas inventés.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { zahlEingabeLesen } from "../../lib/zahlEingabe.js";
import { urlaubMinNull, urlaubNichtNegativAn, URLAUB_NICHT_NEGATIV_SCHALTER } from "../../modules/verwaltung/urlaubNichtNegativ.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import ZahlFeld from "../../components/ZahlFeld.jsx";

const SRC = readFileSync("src/modules/verwaltung/components/VerwaltungBereich.jsx", "utf8");
const an = () => schalterLeserSetzen(() => ({ [URLAUB_NICHT_NEGATIV_SCHALTER]: "an" }));
const opt = (min) => ({ nachkomma: 6, punktIstDezimal: true, min: min == null ? null : Number(min), max: null });
afterEach(() => schalterLeserSetzen(null));

describe("Urlaub · Anspruch et Genommen ≥ 0 (nouvelles saisies)", () => {
  it("la clé : absente ou autre que « an » = AUS", () => {
    expect(URLAUB_NICHT_NEGATIV_SCHALTER).toBe("urlaub:nicht_negativ_1201");
    expect(urlaubNichtNegativAn()).toBe(false);
    schalterLeserSetzen(() => ({ [URLAUB_NICHT_NEGATIV_SCHALTER]: "ein" }));
    expect(urlaubNichtNegativAn()).toBe(false);
    an();
    expect(urlaubNichtNegativAn()).toBe(true);
  });

  it("AUS : aucune borne — « -2 » se lit comme hier", () => {
    for (const b of ["", "12", "-3", null]) expect(urlaubMinNull(b)).toBeUndefined();
    expect(zahlEingabeLesen("-2", opt(urlaubMinNull(""))).wert).toBe(-2);
  });

  it("AN : borne 0 — « -2 » est refusé à la saisie, « 0 » et « 12,5 » passent", () => {
    an();
    for (const b of ["", "0", "12", "12.5", null, undefined]) expect(urlaubMinNull(b)).toBe("0");
    expect(zahlEingabeLesen("-2", opt(urlaubMinNull("12"))).wert).toBeNull();
    expect(zahlEingabeLesen("-0,5", opt(urlaubMinNull("12"))).wert).toBeNull();
    expect(zahlEingabeLesen("0", opt(urlaubMinNull("12"))).wert).toBe(0);
    expect(zahlEingabeLesen("12,5", opt(urlaubMinNull("12"))).wert).toBe(12.5);
  });

  it("AN : une valeur STOCKÉE négative n'est ni relue ni réécrite — pas de borne sur ce champ-là", () => {
    an();
    for (const b of ["-3", "-0.5", "−2", "-1,5", -4]) expect(urlaubMinNull(b), String(b)).toBeUndefined();
  });

  it("l'écran : la borne sur Anspruch et Genommen, jamais sur Übertrag ; la valeur affichée ne change pas", () => {
    expect(SRC).toContain("min={urlaubMinNull((entwurf.basis || {}).anspruch)} value={entwurf.anspruch}");
    expect(SRC).toContain("min={urlaubMinNull((entwurf.basis || {}).genommen)} value={entwurf.genommen}");
    expect(SRC).toContain('<ZahlFeld className="inp cell w-menge" punktIstDezimal nachkomma={6} value={entwurf.uebertrag}');
    expect(SRC).not.toMatch(/min=\{urlaubMinNull\([^)]*uebertrag/);
    // ZahlFeld avec ou sans borne rend la même case pour une même valeur (rien n'est réécrit à l'ouverture)
    const html = (min) => renderToStaticMarkup(createElement(ZahlFeld, { className: "inp cell w-menge", punktIstDezimal: true, nachkomma: 6, min, value: "12.5", onChange: () => {} }));
    expect(html("0")).toBe(html(undefined));
  });
});
