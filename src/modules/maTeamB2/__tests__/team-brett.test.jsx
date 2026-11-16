// 08.11.2026 · LAUF 4 · B2 — le Schwarzes Brett BRANCHÉ (TeamBrett.jsx + maBrettAnsicht) : AU-02/03/04 côté MA.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import TeamBrett, { NUR_LESEN_BRETT } from "../TeamBrett.jsx";
import { maBrettAnsicht } from "../maBrettAnsicht.js";
import { SEED_BRETT_LISTE } from "../seedPalette.maTeamB2.js";

const JETZT = "2026-11-08T08:00:00Z";
const ansicht = (lesungen = {}, liste = SEED_BRETT_LISTE) => maBrettAnsicht(liste, { lesungen, leserId: "ma-13", jetzt: JETZT });
const html = (props = {}, a = ansicht()) => renderToStaticMarkup(<TeamBrett ansicht={a} {...props} />);

describe("modèle du Schwarzes Brett vu par le MA", () => {
  it("cartes dans l'ordre, pastilles Dienstag / Heute, auteur + rôle, « Für … · gültig bis … »", () => {
    const a = ansicht();
    expect(a.karten.map((k) => [k.id, k.tag])).toEqual([["x47", "Dienstag"], ["x48", "Heute"]]);
    expect(a.karten[1]).toMatchObject({ wer: "MA-1", rolle: "Geschäftsführung", zeit: "07:30",
      fuer: "Für: Alle Mitarbeiter · gültig bis 30.11.2026", knopf: true, gelesen: false });
    expect(a.offen).toBe(2);
  });

  it("AU-02 : signé → plus de bouton ; AU-04 : changé après la signature → bouton + « erneut lesen »", () => {
    const signiert = { x48: { "ma-13": "2026-11-08T07:00:00.000Z" } };
    expect(ansicht(signiert).karten[1]).toMatchObject({ gelesen: true, knopf: false, erneut: false });
    const geaendert = SEED_BRETT_LISTE.map((a) => (a.id === "x48" ? { ...a, inhaltGeaendertAm: "2026-11-08T07:30:00.000Z" } : a));
    expect(ansicht(signiert, geaendert).karten[1]).toMatchObject({ gelesen: false, knopf: true, erneut: true });
  });

  it("la signature d'un autre ne compte pas pour lui", () => {
    expect(ansicht({ x48: { "ma-15": "2026-11-08T07:00:00.000Z" } }).karten[1].knopf).toBe(true);
  });
});

describe("écran TeamBrett", () => {
  it("le fil du seed : en-tête, consigne, cartes, pied « nur lesen », un bouton par Aushang", () => {
    const h = html();
    expect(h).toContain("Schwarzes Brett");
    expect(h).toContain("Aushänge der Firma. Bei einer Lesebestätigung");
    expect(h).toContain("Aushang: Sicherheitsunterweisung");
    expect(h).toContain("Schwarzes Brett · nur lesen");
    expect(h.match(/data-a="w-todo"/g)).toHaveLength(2);
  });

  it("AU-03 : signé → « bestätigt » et le retrait ; changé → « bitte erneut lesen »", () => {
    const h = html({}, ansicht({ x48: { "ma-13": "2026-11-08T07:00:00.000Z" } }));
    expect(h).toContain("Gelesen &amp; verstanden · bestätigt");
    expect(h).toContain('data-a="w-undo" data-v="x48"');
    const g = SEED_BRETT_LISTE.map((a) => (a.id === "x48" ? { ...a, inhaltGeaendertAm: "2026-11-08T07:30:00.000Z" } : a));
    expect(html({}, ansicht({ x48: { "ma-13": "2026-11-08T07:00:00.000Z" } }, g))).toContain("Geändert · bitte erneut lesen");
  });

  it("viewAs : aucun bouton ne se monte, ni confirmer ni retirer ; la ligne dit pourquoi", () => {
    const h = html({ nurLesen: true }, ansicht({ x48: { "ma-13": "2026-11-08T07:00:00.000Z" } }));
    expect(h).not.toContain('data-a="w-todo"');
    expect(h).not.toContain('data-a="w-undo"');
    expect(h).toContain(NUR_LESEN_BRETT);
    expect(h).toContain("bestätigt"); // l'état du salarié reste montré, inchangé
  });
});
