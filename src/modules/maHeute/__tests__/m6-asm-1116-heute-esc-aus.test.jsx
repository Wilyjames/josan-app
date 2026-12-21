// ============================================================
//  M6.ASM-41-42 (16.11.2026) — SOUS AUS, ÉCHAP FERME « ALLES ZUR SCHICHT ».
//  Défaut neuf du 42 (nommé par M4, 9nf4) : HeuteKarten.jsx l.109, le code
//  du chemin AUS (l'écoute d'Échap, mot pour mot celle de la prod 643d)
//  était avalé par le commentaire `//` du chemin EIN. Sous AUS, Échap ne
//  fermait plus la feuille.
//  Banc de COMPORTEMENT, pas de texte : la feuille est ouverte, on envoie
//  Échap aux écoutes du document, la feuille doit être fermée.
//  Rouge sur le gel ceaf46e696, vert avec le correctif.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { miniReact, rendern, finden, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";

vi.mock("react", async (orig) => { const m = miniReact(await orig()); const memo = (f) => f;
  return { ...m, memo, default: { ...m.default, memo } }; });
const R = await import("react");

const ecoutes = new Map();
function faitDocument() {
  ecoutes.clear();
  return {
    addEventListener: (t, f) => { if (!ecoutes.has(t)) ecoutes.set(t, new Set()); ecoutes.get(t).add(f); },
    removeEventListener: (t, f) => { ecoutes.get(t)?.delete(f); },
    activeElement: null,
  };
}
const touche = (key) => { for (const f of [...(ecoutes.get("keydown") || [])]) f({ key, preventDefault() {}, stopPropagation() {} }); };

const MS = {
  einsatz: { baustelle: "BS-014", kunde: "DB", anr: "A-2291", funktion: "150", treffpunkt: "Ladestraße" },
  kontakte: { liste: [{ name: "MA-2", label: "Einsatzleitung", telefon: "0170 1" }] },
  hinweise: { liste: [] },
  dokumente: { liste: [{ id: "d1", wort: "Betra", version: 2, fuerMich: [1], offen: 1 }] },
  material: { posten: [{ name: "Warnleuchte", menge: 2, einheit: "Stk" }] },
};

async function lade() {
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: () => null, length: 0,
  });
  vi.stubGlobal("document", faitDocument());
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank({});   // AUS : ui:barrierefrei non allumé
  return import("../components/HeuteKarten.jsx");
}

beforeEach(() => { zuruecksetzen(); });
afterEach(() => { vi.unstubAllGlobals(); });

describe("M6.ASM 1116 · « Alles zur Schicht » : Échap ferme la feuille sous AUS", () => {
  it("① AUS : la feuille ouverte écoute Échap, et Échap la ferme", async () => {
    const { AllesZurSchicht } = await lade();
    let b = await rendern(<AllesZurSchicht ms={MS} startOffen="kontakte" />, R);
    expect(finden(b, "role", "dialog").length, "la feuille est ouverte").toBeGreaterThan(0);
    expect(ecoutes.get("keydown")?.size || 0, "une écoute d'Échap est posée").toBeGreaterThan(0);
    touche("Escape");
    b = await rendern(<AllesZurSchicht ms={MS} startOffen="kontakte" />, R);
    expect(finden(b, "role", "dialog"), "Échap a fermé la feuille").toHaveLength(0);
    expect(ecoutes.get("keydown")?.size || 0, "l'écoute est retirée à la fermeture").toBe(0);
  });
  it("② AUS : une autre touche ne ferme pas", async () => {
    const { AllesZurSchicht } = await lade();
    await rendern(<AllesZurSchicht ms={MS} startOffen="kontakte" />, R);
    touche("a");
    const b = await rendern(<AllesZurSchicht ms={MS} startOffen="kontakte" />, R);
    expect(finden(b, "role", "dialog").length).toBeGreaterThan(0);
  });
});
