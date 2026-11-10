// ============================================================
//  REVUE einsatzsteuerung 11.11 · R6 — UNE CORRECTION DE KM FAITE À 00:30
//  PORTE LE JOUR MÊME, PAS LA VEILLE.
//
//  DistanzKorrektur passait `new Date().toISOString()` : `distanzEintrag`
//  garde les dix premiers caractères d'une chaîne, donc le jour UTC. Entre
//  minuit et 1 h (2 h en été) à Berlin, la case portait la veille.
//  Crochets remplacés, vrai gestionnaire « Speichern ». Monde inventé.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

let init = [];
vi.mock("react", async (orig) => {
  const vrai = await orig();
  let i = 0;
  return { ...vrai, useState: (a) => { const v = init.length ? init[i++ % init.length] : (typeof a === "function" ? a() : a); return [v, () => {}]; } };
});
const gesetzt = [];
vi.mock("../../modules/einsatzsteuerung/repository.js", () => ({
  distanzRepository: { setzen: async (k, e) => { gesetzt.push(e); return e; } } }));

const { default: DistanzKorrektur } = await import("../../modules/einsatzsteuerung/components/DistanzKorrektur.jsx");
const { distanzEintrag, distanzSchluessel } = await import("../../modules/einsatzsteuerung/logic.js");

function finden(el, pred) {
  if (Array.isArray(el)) { for (const k of el) { const r = finden(k, pred); if (r) return r; } return null; }
  if (!el || typeof el !== "object" || !el.props) return null;
  if (pred(el)) return el;
  return finden(el.props.children, pred);
}
afterEach(() => { vi.useRealTimers(); init = []; gesetzt.length = 0; });

describe("R6 · le jour de la correction manuelle", () => {
  it("00:30 à Berlin le 10.11 → am = 2026-11-10", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-09T23:30:00.000Z"));
    const kr = { art: "ma", von: "Teststraße 1, Berlin", nach: "Baustelle 2, Potsdam" };
    const k = distanzSchluessel(kr);
    const matrix = { [k]: { km: 30, lage: "geschaetzt", quelle: "luftlinie", ...kr } };
    init = [true, "", { schluessel: k, km: "34,5", grund: "Strecke gefahren" }, false];
    const tree = DistanzKorrektur({ matrix, darfKorrigieren: true, toast: () => {} });
    const knopf = finden(tree, (e) => e.props["data-anker"] === "distanz.speichern");
    expect(knopf).toBeTruthy();
    await knopf.props.onClick();
    expect(gesetzt.length).toBe(1);
    expect(gesetzt[0].km).toBe(34.5);
    expect(distanzEintrag(gesetzt[0]).am).toBe("2026-11-10");
  });
});
