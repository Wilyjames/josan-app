// ============================================================
//  M1.ba-02 · T06 (12.11.2026) — LES ÉCRANS DE L'ÄNDERUNG :
//  « Änderung beantragen » (MA, sur SON Urlaub genehmigt) et la liste du
//  bureau (Abwesenheiten). AUS : rien ne se peint (l'app d'aujourd'hui).
//  DONNÉES FICTIVES.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MaUrlaubAenderung from "../components/MaUrlaubAenderung.jsx";
import MaAntragZurueckziehen from "../components/MaAntragZurueckziehen.jsx";
import UrlaubAenderungen, { offeneAenderungen } from "../components/UrlaubAenderungen.jsx";

const U = { id: "u-t06", typ: "urlaub", name: "Probe Mann", von: "2026-11-16", bis: "2026-11-20", status: "genehmigt" };
const html = (c, p) => renderToStaticMarkup(h(c, p));

describe("T06 · MA : « Änderung beantragen »", () => {
  it("AUS : rien (MaUrlaubAenderung et MaAntragZurueckziehen sur un Urlaub genehmigt)", () => {
    expect(html(MaUrlaubAenderung, { antrag: U, name: "Probe Mann" })).toBe("");
    expect(html(MaAntragZurueckziehen, { antrag: U, name: "Probe Mann" })).toBe("");
  });
  it("EIN : le bouton sur un Urlaub genehmigt ; rien sur un Krank, une demande ouverte, en vue empruntée", () => {
    expect(html(MaUrlaubAenderung, { antrag: U, name: "Probe Mann", schalter: true })).toContain('data-anker="ma-urlaub-aenderung-knopf"');
    expect(html(MaUrlaubAenderung, { antrag: { ...U, typ: "krank" }, name: "Probe Mann", schalter: true })).toBe("");
    expect(html(MaUrlaubAenderung, { antrag: { ...U, status: "eingereicht" }, name: "Probe Mann", schalter: true })).toBe("");
    expect(html(MaUrlaubAenderung, { antrag: U, name: "Probe Mann", schalter: true, nurLesen: true })).toBe("");
  });
  it("EIN : une demande ouverte se dit ; un refus se dit avec son motif", () => {
    expect(html(MaUrlaubAenderung, { antrag: { ...U, aenderung: { art: "storno", grund: "x", status: "offen" } }, name: "Probe Mann", schalter: true }))
      .toContain("Änderung beantragt — wartet auf Entscheidung");
    const ab = html(MaUrlaubAenderung, { antrag: { ...U, aenderung: { art: "storno", grund: "x", status: "abgelehnt", entscheidGrund: "Personalengpass" } }, name: "Probe Mann", schalter: true });
    expect(ab).toContain("Änderung abgelehnt"); expect(ab).toContain("Personalengpass");
    expect(ab).toContain('data-anker="ma-urlaub-aenderung-knopf"');
  });
});

describe("T06 · bureau : la liste des Änderungen", () => {
  const L = [U, { ...U, id: "u2", name: "Probe Frau", aenderung: { art: "kuerzen", von: "2026-11-16", bis: "2026-11-17", grund: "Projekt", status: "offen" } },
    { ...U, id: "u3", aenderung: { art: "storno", grund: "x", status: "abgelehnt" } }];
  it("seules les demandes OUVERTES sur un Urlaub genehmigt", () => {
    expect(offeneAenderungen(L).map((a) => a.id)).toEqual(["u2"]);
  });
  it("AUS : rien ; EIN : la demande, son motif, Annehmen / Ablehnen ; lecture seule : sans boutons", () => {
    expect(html(UrlaubAenderungen, { antraege: L })).toBe("");
    const s = html(UrlaubAenderungen, { antraege: L, schalter: true });
    expect(s).toContain("Probe Frau"); expect(s).toContain("Projekt");
    expect(s).toContain('data-anker="abw-urlaub-aenderung-annehmen.u2"');
    expect(s).toContain('data-anker="abw-urlaub-aenderung-ablehnen.u2"');
    expect(html(UrlaubAenderungen, { antraege: L, schalter: true, nurLesen: true })).not.toContain("annehmen.u2");
    expect(html(UrlaubAenderungen, { antraege: [U], schalter: true })).toBe("");
  });
});
