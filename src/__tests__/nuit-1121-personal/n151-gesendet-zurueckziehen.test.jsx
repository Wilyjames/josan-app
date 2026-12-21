// ============================================================
//  n°151 (nuit 21.11.2026, M8.personal) — « ↩ ANTRAG ZURÜCKZIEHEN » DANS TEAM › GESENDET.
//  Constat 7ub6 : dans la coquille actuelle (Team › Für dich › Gesendet › détail, GesendetBlatt.jsx) le retrait
//  par le Mitarbeiter (abwesenheit:selbstrueckzug, « an » en prod) n'a PAS de bouton ; il ne vit que sur l'ancien
//  écran Anträge. Sous la clé NEUVE `team:gesendet_zurueckziehen_1121` (AUS), la feuille monte le MÊME composant
//  `MaAntragZurueckziehen` (même porte abwesenheitTor.zurueckziehen, même motif obligatoire, aucun droit nouveau),
//  dans la ligne habillée du geste T40 (.mx-sub-aenderung : bouton à --mx-ziel = 44 px).
//  renderToStaticMarkup ; la carte des interrupteurs est doublée. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";

const SCHALTER = "team:gesendet_zurueckziehen_1121";
const KARTE = new Map();
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.get(k) === "an" }));

const { renderToStaticMarkup } = await import("react-dom/server");
const { default: GesendetBlatt } = await import("../../modules/maTeamB1/GesendetBlatt.jsx");

const EINTRAG = { id: "a-151", titel: "Urlaub", zeile: "02.12.–04.12.", tage: 3, am: "20.11.", schritte: ["Gesendet", "In Prüfung", "Entschieden"], st: 0 };
const antrag = (status = "eingereicht", mehr = {}) => ({ id: "a-151", typ: "urlaub", status, von: "2026-12-02", bis: "2026-12-04", ma: "Probe Eins", ...mehr });
const zeig = (props) => renderToStaticMarkup(createElement(GesendetBlatt, { eintrag: EINTRAG, name: "Probe Eins", toast: () => {}, ...props }));
const KNOPF = 'data-anker="ma-antrag-zurueckziehen"';

beforeEach(() => { KARTE.clear(); KARTE.set("abwesenheit:selbstrueckzug", "an"); });

describe("n°151 · clé « an » : la feuille Gesendet porte le retrait de l'Antrag", () => {
  it("demande non tranchée → « ↩ Antrag zurückziehen », dans la ligne à 44 px du geste T40", () => {
    KARTE.set(SCHALTER, "an");
    const h = zeig({ antrag: antrag("eingereicht") });
    expect(h).toContain(KNOPF);
    expect(h).toContain("Antrag zurückziehen");
    expect(h).toMatch(/class="mx-sub mx-sub-aenderung mx-sub-zurueck"><button type="button" class="btn-ghost sm" data-anker="ma-antrag-zurueckziehen"/);
  });
  it("in_pruefung → le bouton aussi (non tranchée)", () => {
    KARTE.set(SCHALTER, "an");
    expect(zeig({ antrag: antrag("in_pruefung") })).toContain(KNOPF);
  });
});

describe("n°151 · contre-cas, clé « an »", () => {
  beforeEach(() => KARTE.set(SCHALTER, "an"));
  it("vue empruntée (nurLesen) → rien", () => { expect(zeig({ antrag: antrag(), nurLesen: true })).not.toContain(KNOPF); });
  it("déjà tranchée (genehmigt, abgelehnt) ou déjà zurückgezogen → rien", () => {
    for (const st of ["genehmigt", "abgelehnt", "zurueckgezogen"]) expect(zeig({ antrag: antrag(st) }), st).not.toContain(KNOPF);
  });
  it("aucun Antrag relié à l'entrée → rien", () => { expect(zeig({ antrag: null })).not.toContain(KNOPF); });
  it("le retrait lui-même éteint en prod (abwesenheit:selbstrueckzug AUS) → rien : la clé n'ouvre aucun droit", () => {
    KARTE.delete("abwesenheit:selbstrueckzug");
    expect(zeig({ antrag: antrag() })).not.toContain(KNOPF);
  });
});

describe("n°151 · TÉMOIN — clé ÉTEINTE : la feuille d'aujourd'hui, octet pour octet", () => {
  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`clé ${name} → aucun bouton, même balisage que sans la clé`, () => {
      const heute = zeig({ antrag: antrag() });
      if (wert !== undefined) KARTE.set(SCHALTER, wert);
      const h = zeig({ antrag: antrag() });
      expect(h).not.toContain(KNOPF);
      expect(h).toBe(heute);
    });
});
