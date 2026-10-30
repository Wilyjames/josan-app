// ============================================================
//  AUDIT-BUSINESS 2026-10-30 · 12-1, 12-2, 12-5 — DER UNGEREGELTE KUNDE IST
//  KEINE SACKGASSE MEHR, UND EIN GESCHEITERTER PLAN-ANLASS BLEIBT LIEGEN.
//
//  12-1 : der planFolger legt den Nachweis für einen ungeregelten Kunden auf
//  dem Standard-Vordruck an (`kundeFuerPlan`, Wortlaut 516). Der Schirm
//  fragte `kundeEntscheidung`, sagte „entsteht kein Nachweis“ und setzte
//  `lage = null` — der geborene Nachweis war weder „Öffnen“ noch „veraltet“.
//  Jetzt : dieselbe Entscheidung wie der planFolger, gelber Chip „vorläufig“,
//  Text „auf dem Standard-Vordruck angelegt … bestätigen“.
//  12-2 : `onZuStammdaten` wurde von LnwTab nie übergeben — der Knopf „In den
//  Kundenstammdaten wählen“ erschien nie.
//  12-5 : ein Plan-Anlass, dessen Schreiben scheiterte (`refus`), ging
//  verloren ; der nächste Lauf war „laden“ und schrieb nie eine Version.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";

const S = await import("../../../lib/storage.js");
S.setDemo(true);
const { planAnlassBleibt } = await import("../../../lib/dokument/planFolger.js");
const { default: LnwVorbereitung } = await import("../components/LnwVorbereitung.jsx");

const tage = ["2026-10-20", "2026-10-21"];
const einsatz = (name, funktion, i) => ({
  id: "E12-" + i, name, funktion, zweitfunktion: "", status: "", weekTag: "19.10-25.10.26", block: 0, tag: i, sid: "s12-" + i,
  datum: tage[i], von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00",
  baustelle: "Musterstrecke 12", kunde: "Muster Bau GmbH", anr: "A-MUSTER-12",
});
const EINSAETZE = [einsatz("Zora Muster", "150 SA", 0), einsatz("Milo Muster", "160", 1)];
const SD = { mitarbeiter: [{ id: "m1", name: "Zora Muster" }, { id: "m2", name: "Milo Muster" }] };
const KOPF = { baustelle: "Musterstrecke 12", anr: "A-MUSTER-12" };
const html = (extra = {}) => renderToStaticMarkup(createElement(LnwVorbereitung, {
  stammdaten: SD, kundeName: "Muster Bau GmbH", ist: null, kopf: KOPF, einsaetze: EINSAETZE,
  baustelleKey: "kasten-12", dokumente: [], darfSchreiben: true, sakra: "Zora Muster",
  onEntwurfAnlegen: () => null, onSenden: () => null, ...extra }));

describe("12-1 · der ungeregelte Kunde : dieselbe Entscheidung wie der planFolger", () => {
  it("die Periode erscheint (Öffnen/veraltet sind wieder erreichbar)", () => {
    expect(html()).toContain('data-testid="lnwv-periode-' + tage[0]);
  });
  it("der Chip sagt „vorläufig“, gelb, Quelle standard", () => {
    const h = html();
    expect(h).toMatch(/data-anker="lnwv.vorlage" data-quelle="standard"/);
    expect(h).toContain("vorläufig");
  });
  it("der Text sagt die Wahrheit", () => {
    const h = html();
    expect(h).not.toContain("entsteht kein Nachweis");
    expect(h).toContain("Der Nachweis wurde auf dem Standard-Vordruck angelegt");
  });
});

describe("12-2 · der Rückweg zu den Stammdaten", () => {
  it("mit onZuStammdaten erscheint der Knopf", () => {
    expect(html({ onZuStammdaten: () => null })).toContain('data-testid="lnwv-zu-stammdaten"');
  });
  it("LnwTab reicht onZuStammdaten durch, LnManagementView setzt es aus goto", () => {
    const tab = readFileSync(new URL("../components/LnwTab.jsx", import.meta.url), "utf8");
    expect(tab).toMatch(/onZuStammdaten=\{onZuStammdaten\}/);
    const view = readFileSync(new URL("../components/LnManagementView.jsx", import.meta.url), "utf8");
    expect(view).toMatch(/onZuStammdaten=\{props\.goto \? /);
    expect(view).toContain('anker: "stammdaten.kunden"');
  });
});

describe("12-5 · ein gescheiterter Plan-Anlass bleibt liegen", () => {
  const leer = { ln: { refus: [] }, checkliste: { refus: [] } };
  it("refus beim LN oder bei der Checkliste : bleibt", () => {
    expect(planAnlassBleibt("plan", { ...leer, ln: { refus: [{ was: "x", code: "netz" }] } })).toBe(true);
    expect(planAnlassBleibt("plan", { ...leer, checkliste: { refus: [{ was: "x", code: "netz" }] } })).toBe(true);
  });
  it("ohne refus und gemessen : geht", () => {
    expect(planAnlassBleibt("plan", leer)).toBe(false);
  });
  it("„laden“ bleibt nie liegen", () => {
    expect(planAnlassBleibt("laden", { ...leer, ln: { refus: [{}] } })).toBe(false);
  });
});
