// ============================================================
//  MOD-COMPONENTS 15 (11.11.2026) — DER LESER NIMMT DEN FOKUS UND GIBT IHN ZURÜCK.
//  TRANCHÉ selon la recommandation (délégation de le propriétaire du 10.11).
//  Der Leser nennt sich `role="dialog" aria-modal="true"`, der Fokus blieb aber
//  auf dem Knopf HINTER dem Schleier : Tab lief im verdeckten Schirm weiter.
//  Vorsichtig : Fokus auf den Schleier beim Öffnen, zurück beim Schließen ;
//  NIE mit Pad (Namensfeld und Telefontastatur gehen vor) ; keine Tab-Falle.
// ============================================================
import { it, expect, vi, beforeEach } from "vitest";
import { leserFokusNehmen, LESER_ANKER } from "../../components/leserFokus.js";
import { hakenLauf, alle } from "./hakenLauf.js";

const lauf = { jetzt: null };
vi.mock("react", async (orig) => {
  const R = await orig();
  const durch = (n) => (...a) => lauf.jetzt.haken[n](...a);
  return { ...R, useState: durch("useState"), useRef: durch("useRef"), useCallback: durch("useCallback"), useEffect: () => {}, useLayoutEffect: () => {} };
});
beforeEach(() => { lauf.jetzt = hakenLauf(); });

function dokument({ innen = false, ohneVoile = false } = {}) {
  const knopf = { name: "knopf", focus: vi.fn(function () { doc.activeElement = knopf; }) };
  const feld = { name: "feld-im-leser", focus: vi.fn() };
  const voile = { name: "voile", focus: vi.fn(function () { doc.activeElement = voile; }), contains: (e) => e === feld || e === voile };
  const doc = { body: { name: "body" }, activeElement: innen ? feld : knopf, da: new Set([knopf, feld, voile]),
    querySelector: (s) => (s === LESER_ANKER && !ohneVoile ? voile : null), contains: (e) => doc.da.has(e) };
  return { doc, knopf, voile, feld };
}

it("öffnen : der Schleier bekommt den Fokus ; schließen : der Knopf von vorher bekommt ihn zurück", () => {
  const { doc, knopf, voile } = dokument();
  const zurueck = leserFokusNehmen(doc);
  expect(voile.focus).toHaveBeenCalledTimes(1);
  expect(voile.focus).toHaveBeenCalledWith({ preventScroll: true });
  expect(doc.activeElement).toBe(voile);
  zurueck();
  expect(knopf.focus).toHaveBeenCalledTimes(1);
  expect(doc.activeElement).toBe(knopf);
});

it("mit Pad : nichts wird angefasst (Namensfeld und Tastatur gehen vor)", () => {
  const { doc, knopf, voile } = dokument();
  const zurueck = leserFokusNehmen(doc, { mitPad: true });
  zurueck();
  expect(voile.focus).not.toHaveBeenCalled();
  expect(knopf.focus).not.toHaveBeenCalled();
});

it("der Fokus ist schon im Leser : er bleibt, wo er ist", () => {
  const { doc, voile, feld } = dokument({ innen: true });
  leserFokusNehmen(doc)();
  expect(voile.focus).not.toHaveBeenCalled();
  expect(feld.focus).not.toHaveBeenCalled();
});

it("der Knopf von vorher ist verschwunden, oder es gab keinen : nichts wirft", () => {
  const a = dokument();
  const zurueck = leserFokusNehmen(a.doc);
  a.doc.da.delete(a.knopf);
  expect(() => zurueck()).not.toThrow();
  expect(a.knopf.focus).not.toHaveBeenCalled();
  expect(() => leserFokusNehmen(null)()).not.toThrow();
  expect(() => leserFokusNehmen(dokument({ ohneVoile: true }).doc)()).not.toThrow();
  const b = dokument(); b.voile.focus = () => { throw new Error("kein Fokus"); };
  expect(() => leserFokusNehmen(b.doc)()).not.toThrow();
});

it("der Schleier des Lesers ist fokussierbar (tabIndex -1), leer wie mit Seiten", async () => {
  const { default: DokumentLeser } = await import("../../components/DokumentLeser.jsx");
  const SEITE = { nr: 1, bild: "data:image/png;base64,AAAA", pdfBreite: 595, pdfHoehe: 842 };
  for (const seiten of [[], [SEITE]]) {
    lauf.jetzt = hakenLauf();
    const b = lauf.jetzt.rendern(DokumentLeser, { seiten, onSchliessen: () => {}, t: (x) => x });
    const voiles = alle(b, (e) => e.props && e.props["data-anker"] === "dokument.leser");
    expect(voiles).toHaveLength(1);
    expect(voiles[0].props.tabIndex).toBe(-1);
    expect(voiles[0].props.role).toBe("dialog");
  }
});
