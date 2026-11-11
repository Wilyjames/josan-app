// ROUGE VOULU : Kraftstoff → Auswertung (Wochen-Tabelle) schreibt „🚗 1 Einsätze mit Auto“ — à verdir par la correction dans src/modules/kraftstoff/components/MitAutoRecap.jsx:171
// ============================================================
//  PARCOURS 093 · Administrator · Kraftstoff — F5 (libellé allemand, même famille que F4).
//
//  RELEVÉ (local, monde de banc, semaine KW 46 avec UNE Schicht « mit Auto ») :
//  Auswertung (Wochen-Tabelle) → « Plan der Woche (Lesen) » → « 🚗 1 Einsätze mit Auto ».
//  CAUSE : MitAutoRecap.jsx:171 `{tt("Einsätze mit Auto")}` sans singulier.
//  ATTENDU : « 1 Einsatz mit Auto » ; « 0 / 2 Einsätze mit Auto ».
//  CORRECTION (ligne remplacée une pour une) :
//    <span>🚗 <b>{summe.einsaetze}</b> {tt(summe.einsaetze === 1 ? "Einsatz mit Auto" : "Einsätze mit Auto")}</span>
//  Banc de rendu : le vrai composant (rendu serveur) sur la semaine de démonstration
//  de la maison (src/lib/demoData.js), la même que le monde de banc.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MitAutoRecap from "../../modules/kraftstoff/components/MitAutoRecap.jsx";
import { demoData } from "../../lib/demoData.js";

const text = (el) => renderToStaticMarkup(el).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const zahl = (t) => Number((/🚗 (\d+) /.exec(t) || [])[1]);

// Une semaine réduite à UN Einsatz mit Auto, taillée dans la semaine de démonstration :
// un bloc, une personne, un jour (les autres jours vidés). Le banc le cherche, puis le vérifie.
const basis = demoData().weeks[0];
const startIso = new Date(basis.monday).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const rendu = (woche) => text(h(MitAutoRecap, { weeks: [woche], anfragen: [], startIso }));
function eineFahrt() {
  for (const b of basis.blocks || []) for (const p of b.pers || []) for (let d = 0; d < 7; d++) {
    const nur = (arr, leer) => Array.from({ length: 7 }, (_, i) => (i === d ? (arr || [])[i] : leer));
    const block = { ...b, pers: [{ ...p, perDay: nur(p.perDay, {}) }], days: nur(b.days, {}), titles: nur(b.titles, "") };
    const woche = { ...basis, blocks: [block] };
    if (zahl(rendu(woche)) === 1) return woche;
  }
  return null;
}

describe("PARCOURS 093 · F5 — « 1 Einsatz mit Auto »", () => {
  const woche = eineFahrt();
  it("contrôle : une semaine à UN Einsatz mit Auto existe et la semaine entière en compte plusieurs", () => {
    expect(woche).not.toBeNull();
    expect(rendu(basis)).toMatch(/🚗 [2-9]\d* Einsätze mit Auto/);
  });
  it("un seul Einsatz → « 1 Einsatz mit Auto »", () => {
    const t = rendu(woche);
    expect(t).not.toMatch(/🚗 1 Einsätze/);
    expect(t).toMatch(/🚗 1 Einsatz mit Auto/);
  });
});
