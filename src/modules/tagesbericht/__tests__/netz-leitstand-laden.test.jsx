// ============================================================
//  NETZ — « Leitstand des Netzes » : la LECTURE au montage (M9 01.12, lot C). Rendu sans DOM (mini-rendu mod-1111).
//   ① lu au montage, une fois ; la réponse s'affiche ;
//   ② refus du serveur (55000 clé éteinte, 42501 compte) : rien n'est rendu ; panne (réseau, réponse vide) : « nicht
//      gelesen » et « Erneut laden » (N1 13.12 : un échec n'est jamais un panneau qui disparaît en silence) ;
//      aucune erreur ne remonte ; une relecture en panne garde la dernière lecture, marquée « nicht gelesen » ;
//   ③ « Details » : le détail d'un Ablauf en un clic (aria-expanded), jusqu'à l'étape ;
//   ④ AblaufVerwaltung, clé AUS : le Leitstand n'est pas monté, AUCUNE lecture.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzLeitstand from "../components/NetzLeitstand.jsx";
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import { _bancNetzClientSetzen } from "../netzVorschlaege.js";
import { M, F, GF, P } from "./_netz-leitstand-daten.js";

beforeEach(() => zuruecksetzen());
afterEach(() => abbauen());
const sektion = (r) => r.anker("tagesbericht.netz.leitstand");

describe("NETZ · Leitstand (lecture)", () => {
  it("① lu au montage, une fois ; la réponse s'affiche", async () => {
    const repo = { leitstand: vi.fn(async () => GF) };
    const el = createElement(NetzLeitstand, { modelle: M, funktionen: F, repo });
    expect(sektion(zeichnen(el))).toHaveLength(0);
    await ruhe();
    const r = zeichnen(el);
    expect(repo.leitstand).toHaveBeenCalledTimes(1);
    expect(sektion(r)).toHaveLength(1);
    expect(r.allesText()).toContain("Leitstand des Netzes");
  });

  it("② refus (55000, 42501) : rien ; panne : « nicht gelesen », aucune erreur", async () => {
    for (const [antwort, still] of [[async () => ({ fehler: "Der Leitstand des Netzes ist ausgeschaltet", code: "55000" }), true],
      [async () => ({ fehler: "Keine Berechtigung", code: "42501" }), true], [async () => { throw new Error("offline"); }, false],
      [async () => null, false], [async () => ({ fehler: "Keine Verbindung", code: null }), false]]) {
      zuruecksetzen();
      const repo = { leitstand: vi.fn(antwort) };
      const el = createElement(NetzLeitstand, { modelle: M, funktionen: F, repo });
      expect(() => zeichnen(el)).not.toThrow();
      await ruhe();
      const r = zeichnen(el);
      expect(repo.leitstand).toHaveBeenCalledTimes(1);
      if (still) expect(r.alle).toHaveLength(0);
      else {
        expect(r.allesText()).toContain("Der Leitstand konnte nicht gelesen werden");
        expect(r.allesText()).toContain("Erneut laden");
        expect(r.allesText()).not.toMatch(/offline|null|undefined/);
      }
    }
  });

  it("② une relecture en panne garde la dernière lecture et le dit", async () => {
    let n = 0;
    const repo = { leitstand: vi.fn(async () => (n++ === 0 ? GF : { fehler: "Keine Verbindung", code: null })) };
    const el = createElement(NetzLeitstand, { modelle: M, funktionen: F, repo });
    zeichnen(el); await ruhe();
    let r = zeichnen(el);
    expect(r.allesText()).not.toContain("nicht gelesen werden");
    r.finde((k) => k.tag === "button" && r.text(k) === "Neu laden")[0].props.onClick(); await ruhe();
    r = zeichnen(el);
    expect(repo.leitstand).toHaveBeenCalledTimes(2);
    expect(r.allesText()).toContain("Der Leitstand konnte nicht gelesen werden");
    expect(r.allesText()).toContain("Kennzahlen");
  });

  it("③ « Details » : un clic ouvre l'Ablauf jusqu'à l'étape", () => {
    const el = createElement(NetzLeitstand, { modelle: M, funktionen: F, start: GF, repo: {} });
    let r = zeichnen(el);
    const knopf = () => r.finde((k) => k.tag === "button" && k.props["aria-expanded"] !== undefined && r.text(k) === "Details")[2];
    expect(knopf().props["aria-expanded"]).toBe(false);
    expect(r.allesText()).not.toContain("Schritt 1 · Disposition · verspätet");
    knopf().props.onClick();
    r = zeichnen(el);
    expect(knopf().props["aria-expanded"]).toBe(true);
    const t = r.allesText();
    expect(t).toContain("Schritt 1 · Disposition: 1 laufend · 1 verspätet");
    expect(t).toMatch(/Planung · Schritt 1 · Disposition · verspätet · Frist 30\.11\.2026/);
    expect(t).toMatch(/Planung · Schritt 2 · Fuhrpark prüfen · läuft · Frist 03\.12\.2026/);
  });

  it("④ AblaufVerwaltung, clé AUS : pas de Leitstand, aucune lecture ; AN : netz_leitstand lu une fois", async () => {
    const rpc = vi.fn(async (name) => ({ data: name === "netz_leitstand" ? GF : [], error: null }));
    _bancNetzClientSetzen({ rpc });
    try {
      const props = (leitstand) => ({ ...P, netz: false, leitstand, repo: { lesen: async () => M },
        stamm: { stammLesen: async () => ({ funktionen: F }) }, gesten: { liste: async () => ({ ketten: [] }) } });
      const aus = createElement(AblaufVerwaltung, props(false));
      zeichnen(aus); await ruhe();
      expect(sektion(zeichnen(aus))).toHaveLength(0);
      expect(rpc).not.toHaveBeenCalled();
      abbauen();
      const an = createElement(AblaufVerwaltung, props(true));
      zeichnen(an); await ruhe();
      expect(sektion(zeichnen(an))).toHaveLength(1);
      expect(rpc.mock.calls).toEqual([["netz_leitstand", { p_stichtag: null }]]);
    } finally { _bancNetzClientSetzen(null); }
  });
});
