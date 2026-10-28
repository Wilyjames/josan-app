// ============================================================
//  EXT-04 · DIE LEERTASTE IM GRUNDFELD ÖFFNETE DIE MELDUNG (28.10.2026).
//
//  Weg (Nutzersicht): Glocke offen → Meldung „Schicht zugewiesen" → ins Feld
//  „Grund der Ablehnung (optional)" tippen: „kein Fahrzeug". Beim ersten
//  LEERZEICHEN schloss sich die Glocke, die Meldung galt als GELESEN
//  (markGelesen) und das Ziel-Schirm öffnete sich — der Grund war weg.
//
//  Ursache: Die Zeile (`.nc-item`, role="button") hört auf Enter/Leertaste,
//  und das Tastenereignis des Feldes (und der Knöpfe darin) steigt zu ihr
//  auf. Das Feld stoppte nur den KLICK. Dasselbe im Feld „Grund (Pflicht)"
//  von „↩ Entscheidung ändern", und Enter auf „✓ Bestätigen" löste den Knopf
//  UND das Öffnen der Zeile aus.
//
//  Kein DOM in dieser Suite (Hausbrauch, vgl. sim5-postfach-profile): React
//  wird auf seine Hooks reduziert, der Elementbaum von Hand abgestiegen, und
//  der ECHTE `onKeyDown` der Zeile wird mit einem Ereignis aufgerufen, dessen
//  Ziel das Feld ist.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const ZUKUNFT = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
const MELDUNG = { id: "sz-1", an: "ma:dorian-hellmann", typ: "schicht_zuweisung", prioritaet: "wichtig",
  titel: "Schicht zugewiesen", text: "", created_at: new Date().toISOString(),
  gelesen_am: null, bestaetigt_am: null, ziel: { tab: "schichten", datum: ZUKUNFT } };

async function zeile(n = MELDUNG) {
  vi.resetModules();
  vi.doMock("react", async (orig) => {
    const vrai = await orig();
    return { ...vrai, useState: (i) => [typeof i === "function" ? i() : i, () => {}] };
  });
  const { default: Center } = await import("../components/NotificationCenter.jsx");
  const geoeffnet = [];
  const baum = Center({ list: [n], laedt: false, onOeffnen: (x) => geoeffnet.push(x),
    onAktion: () => {}, onAlleGelesen: () => {}, onKorrigieren: () => {} });
  // Funktionskomponenten werden hier AUFGERUFEN (React täte es) — bis zur Zeile.
  const suche = (el) => {
    if (!el || typeof el !== "object") return null;
    if (Array.isArray(el)) { for (const k of el) { const t = suche(k); if (t) return t; } return null; }
    if (typeof el.type === "function") return suche(el.type(el.props));
    if (el.props && typeof el.props.className === "string" && el.props.className.startsWith("nc-item")) return el;
    return suche(el.props && el.props.children);
  };
  const z = suche(baum);
  expect(z, "die Zeile der Meldung ist nicht im Panel").toBeTruthy();
  return { z, geoeffnet };
}

const ereignis = (key, { vonInnen }) => {
  const zeileEl = { tag: "div" };
  return { key, currentTarget: zeileEl, target: vonInnen ? { tag: "input" } : zeileEl,
    preventDefault: vi.fn() };
};

afterEach(() => { vi.resetModules(); vi.doUnmock("react"); });

describe("EXT-04 · Tasten im Grundfeld gehören dem Feld", () => {
  it("Kontrolle: die Zeile selbst öffnet mit Enter und Leertaste (Tastaturbedienung bleibt)", async () => {
    const { z, geoeffnet } = await zeile();
    z.props.onKeyDown(ereignis("Enter", { vonInnen: false }));
    z.props.onKeyDown(ereignis(" ", { vonInnen: false }));
    expect(geoeffnet.length).toBe(2);
  });

  it("ein Leerzeichen im Feld „Grund der Ablehnung“ öffnet die Meldung NICHT", async () => {
    const { z, geoeffnet } = await zeile();
    const e = ereignis(" ", { vonInnen: true });
    z.props.onKeyDown(e);
    expect(geoeffnet, "das Leerzeichen hat die Meldung geöffnet (gelesen + Navigation)").toEqual([]);
    expect(e.preventDefault, "und das Leerzeichen wurde dem Feld weggenommen").not.toHaveBeenCalled();
  });

  it("Enter auf einem Knopf in der Zeile (✓ Bestätigen) öffnet die Meldung nicht zusätzlich", async () => {
    const { z, geoeffnet } = await zeile();
    z.props.onKeyDown(ereignis("Enter", { vonInnen: true }));
    expect(geoeffnet).toEqual([]);
  });
});
