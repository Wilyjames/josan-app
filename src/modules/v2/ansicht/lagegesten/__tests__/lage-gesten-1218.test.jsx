// QUELLEN · LOT L2 — concept 10.2 : « [Voir les vacations] [Vérifier la cause] [Comparer les options] » dans l'en-tête de la
// Lage ; clé concept:v2_lage_gesten_1218 AUS = octet.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { LageVollAnsicht } from "../../lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../lage/kopie.js";
import { gestenZiel } from "../modell.js";
import { lageGestenDazu } from "../LageGesten.jsx";
import { V2_LAGE_GESTEN_SCHALTER } from "../schalter.js";

afterEach(() => schalterLeserSetzen(null));
const KARTE = { "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_lage_voll_1218": "an" };
const ansicht = (dossierAn) => r(h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: KOPIE_STAND, kopf: null, quellen: {} },
  kette: { glieder: [] }, einsaetze: [], heute: "2026-12-14", dossierAn }));
const AN = () => true;

describe("concept 10.2 — les gestes de l'en-tête", () => {
  it("la cible : le premier Einsatz non prêt ; sinon aucune, avec la raison", () => {
    expect(gestenZiel([{ id: "a", zustand: "nicht_moeglich" }, { id: "b", zustand: "zu_bestaetigen" }])).toEqual({ id: "a", grund: null });
    expect(gestenZiel([{ id: "c", zustand: "bereit" }])).toEqual({ id: null, grund: "Alle Einsätze in diesem Umfang sind bereit." });
    expect(gestenZiel([]).grund).toBe("Kein Einsatz in diesem Umfang.");
  });
  it("« Ursache prüfen » choisit le cas et ouvre « Warum? » ; « Optionen vergleichen » ouvre les variantes", () => {
    const setWahl = vi.fn(), setDossier = vi.fn(), oeffnen = vi.fn();
    const el = lageGestenDazu({ eintraege: [{ id: "a", zustand: "zu_bestaetigen" }], setWahl, dossierAn: true, setDossier }, { an: AN, oeffnen });
    const [ursache, optionen] = el.props.children;
    ursache.props.onClick();
    expect(setWahl).toHaveBeenCalledWith("a"); expect(oeffnen).toHaveBeenCalledTimes(1);
    optionen.props.onClick();
    expect(setDossier).toHaveBeenCalledWith(true);
    expect(optionen.props.disabled).toBe(false);
    const ohneDossier = lageGestenDazu({ eintraege: [{ id: "a", zustand: "zu_bestaetigen" }], setWahl, dossierAn: false, setDossier }, { an: AN, oeffnen });
    expect(ohneDossier.props.children[1].props.disabled).toBe(true);
    const leer = lageGestenDazu({ eintraege: [{ id: "c", zustand: "bereit" }], setWahl, dossierAn: true, setDossier }, { an: AN, oeffnen });
    expect(leer.props.children[0].props.disabled).toBe(true);
    expect(leer.props.children[0].props.title).toBe("Alle Einsätze in diesem Umfang sind bereit.");
  });
});

describe("clé concept:v2_lage_gesten_1218", () => {
  it("AUS : rien dans la Lage complète", () => {
    schalterLeserSetzen(() => KARTE);
    expect(ansicht(true)).not.toMatch(/data-geste="v2l-(ursache|optionen)"/);
  });
  it("AN : les deux gestes, après « Überfällige »", () => {
    schalterLeserSetzen(() => ({ ...KARTE, [V2_LAGE_GESTEN_SCHALTER]: "an" }));
    const html = ansicht(true);
    const i = (g) => html.indexOf(`data-geste="${g}"`);
    expect(i("v2l-ursache")).toBeGreaterThan(i("v2l-ueberfaellig"));
    expect(i("v2l-optionen")).toBeGreaterThan(i("v2l-ursache"));
  });
  it("fiche, pas de <select> ni px", () => {
    const f = fs.readFileSync(path.resolve(process.cwd(), "docs/schalter/concept-v2-lage-gesten-1218.md"), "utf8");
    expect(f).toMatch(/^\*\*Profil\*\* :/m);
    expect(f).toMatch(/Rückweg/);
    for (const x of ["../LageGesten.jsx", "../modell.js"]) {
      const s = fs.readFileSync(path.resolve(__dirname, x), "utf8");
      expect(s).not.toMatch(/<select/);
      expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d+px\b/);
    }
  });
});
