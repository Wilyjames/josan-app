// QUELLEN · LOT L1 — concept 10.2 (maquette du poste de direction) : « S51 · lundi 14 clos », « Exécution estimée ·
// Preuves non mesurées · Validation non mesurée », « Sources à vérifier » ; clé AUS = octet. TZ : UTC et Europe/Berlin.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { berlinMinuten } from "../../../kern/index.js";
import { kette7 } from "../../lage/modell.js";
import { LageVollAnsicht } from "../../lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../lage/kopie.js";
import { wocheText, folgeText, quellenPruefen } from "../modell.js";
import { wocheDazu, folgeDazu, quellenPruefenDazu } from "../LageKopfDetails.jsx";
import { V2_LAGE_KOPF_DETAILS_SCHALTER } from "../schalter.js";

afterEach(() => schalterLeserSetzen(null));
const KETTE = { glieder: [{ nr: 1, gemessen: true, wirksam: 280.5 }, { nr: 2, gemessen: true, wirksam: 280.5 }, { nr: 3, gemessen: true, wirksam: 211.5 },
  { nr: 4, gemessen: true, geschaetzt: true, wirksam: 96 }, { nr: 5, gemessen: false }, { nr: 6, gemessen: false }, { nr: 7, gemessen: false }] };
const KARTE = { "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_lage_voll_1218": "an" };
const ansicht = () => r(h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: KOPIE_STAND, kopf: null, quellen: {} },
  kette: KETTE, einsaetze: [], heute: "2026-12-14", dossierAn: false }));

describe("concept 10.2 — en-tête de la Lage", () => {
  it("« S51 · lundi 14 clos » : au 15.12. (date de la maquette) → KW 51 · Mo 14.12. abgeschlossen", () => {
    expect(wocheText(berlinMinuten("2026-12-15", "09:00"))).toBe("KW 51 · Mo 14.12. abgeschlossen");
    expect(wocheText(berlinMinuten("2026-12-15", "00:30"))).toBe("KW 51 · Mo 14.12. abgeschlossen");   // minuit Berlin, pas UTC
    expect(wocheText(berlinMinuten("2026-12-14", "18:00"))).toBe("KW 51 · So 13.12. abgeschlossen");
    expect(wocheText(null)).toBe("Woche nicht gelesen");
  });
  it("« Exécution estimée · Preuves non mesurées · Validation non mesurée »", () => {
    expect(folgeText(kette7(KETTE, []))).toBe("Ausführung geschätzt 96 Std. · Nachweise nicht gemessen · Freigabe nicht gelesen");
    expect(folgeText([])).toBe("Ausführung nicht gemessen · Nachweise nicht gemessen · Freigabe nicht gemessen");
  });
  it("« Sources à vérifier » : Einsätze avec une source non lue", () => {
    const v = [{ id: "a", quellen: { Wochenplan: "gelesen" } }, { id: "b", quellen: { Wochenplan: "gelesen", Material: "nicht gelesen" } }];
    expect(quellenPruefen(v)).toEqual({ anzahl: 1, ids: ["b"] });
    expect(quellenPruefen(null)).toEqual({ anzahl: 0, ids: [] });
  });
});

describe("clé concept:v2_lage_kopf_details_1218", () => {
  it("AUS : aucun complément ; la Lage complète sans aucune marque du lot", () => {
    schalterLeserSetzen(() => KARTE);
    expect(wocheDazu(KOPIE_JETZT)).toBe(null);
    expect(folgeDazu([])).toBe(null);
    expect(quellenPruefenDazu([])).toBe(null);
    expect(ansicht()).not.toMatch(/data-v2-lage-(woche|folge|quellen-pruefen)/);
  });
  it("AN : les trois dans la Lage complète (copie)", () => {
    schalterLeserSetzen(() => ({ ...KARTE, [V2_LAGE_KOPF_DETAILS_SCHALTER]: "an" }));
    const html = ansicht();
    expect(html).toContain("KW 51 · So 13.12. abgeschlossen");
    expect(html).toContain("Ausführung geschätzt 96 Std. · Nachweise nicht gemessen · Freigabe nicht gelesen");
    expect(html).toMatch(/data-v2-lage-quellen-pruefen="\d+"/);
    expect(html).not.toMatch(/<p[ >](?:(?!<\/p>).)*<p[ >]/);   // pas de <p> dans un <p>
  });
  it("audit « nicht gelesen ≠ 0 » : Lage non lue → « Quellen prüfen · nicht gelesen », jamais « · 0 »", () => {
    schalterLeserSetzen(() => ({ ...KARTE, [V2_LAGE_KOPF_DETAILS_SCHALTER]: "an" }));
    const html = r(h(LageVollAnsicht, { quelle: { verdikte: [], kopie: false, jetzt: null, bis: null, stand: null, kopf: null, quellen: {} }, kette: null, einsaetze: null, heute: "" }));
    expect(html).toContain("Quellen prüfen · nicht gelesen");
    expect(html).not.toContain("Quellen prüfen · 0");
    expect(r(quellenPruefenDazu([], null, { gelesen: true }))).toContain("Quellen prüfen · 0");   // lue et rien à vérifier : un vrai 0
  });
  it("fiche, pas de <select> ni px", () => {
    const f = fs.readFileSync(path.resolve(process.cwd(), "docs/schalter/concept-v2-lage-kopf-details-1218.md"), "utf8");
    expect(f).toMatch(/^\*\*Profil\*\* :/m);
    expect(f).toMatch(/Rückweg/);
    for (const x of ["../LageKopfDetails.jsx", "../modell.js"]) {
      const s = fs.readFileSync(path.resolve(__dirname, x), "utf8");
      expect(s).not.toMatch(/<select/);
      expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d+px\b/);
    }
  });
});
