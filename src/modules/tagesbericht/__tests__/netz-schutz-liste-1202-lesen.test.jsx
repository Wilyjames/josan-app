// ============================================================
//  NETZ · « Automatisch ohne Schutz » (M9, 02.12, lot netz-schutz-erweitert) — la lecture, avec le mini-rendu des bancs mod-1111.
//   ② ouvert : UNE lecture (netz_schutz_liste), les lignes dans l'ordre du serveur ; replié : aucune ;
//   ④ 55000 / 42501 du serveur : dit en mots.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzSchutzListe from "../components/NetzSchutzListe.jsx";

const M = [{ id: "problem_baustelle", name: "Problem auf der Baustelle", schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Meldung aufnehmen" }] }];
const LISTE = { stufen_an: false, anzahl: 2, liste: [
  { art: "ablauf", element: "problem_baustelle", stufen: { starten: 3 }, hoechste: 3, jetzt_automatisch: false },
  { art: "signal", element: "kalender:jaehrlich", stufen: { starten: 3 }, hoechste: 3, jetzt_automatisch: false }] };
beforeEach(() => { zuruecksetzen(); });

describe("NETZ · Automatisch ohne Schutz — lecture", () => {
  it("② replié : aucune lecture ; ouvert : une lecture, les lignes du serveur", async () => {
    const lesen = vi.fn(async () => LISTE);
    const zu = createElement(NetzSchutzListe, { modelle: M, repo: { lesen } });
    zeichnen(zu); await ruhe(); zeichnen(zu);
    expect(lesen).not.toHaveBeenCalled();
    zuruecksetzen();
    const el = createElement(NetzSchutzListe, { modelle: M, repo: { lesen }, startOffen: true });
    zeichnen(el); await ruhe(); zeichnen(el); await ruhe(); const r = zeichnen(el);
    expect(lesen).toHaveBeenCalledTimes(1);
    expect(r.finde((k) => k.props && k.props["data-schutzliste-element"]).map((k) => k.props["data-schutzliste-element"]))
      .toEqual(["ablauf:problem_baustelle", "signal:kalender:jaehrlich"]);
  });

  it("④ refus du serveur : dit en mots", async () => {
    for (const [code, text] of [["55000", "ausgeschaltet"], ["42501", "Nur die Geschäftsführung"]]) {
      zuruecksetzen();
      const lesen = vi.fn(async () => ({ fehler: "x", code }));
      const el = createElement(NetzSchutzListe, { repo: { lesen }, startOffen: true });
      zeichnen(el); await ruhe(); zeichnen(el); await ruhe(); const r = zeichnen(el);
      expect(lesen).toHaveBeenCalledTimes(1);
      expect(r.finde((k) => k.props && k.props.className === "tb-fehler").map((k) => r.text(k)).join(""), code).toContain(text);
    }
  });
});
