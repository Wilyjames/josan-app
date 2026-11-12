// ============================================================
//  c-stat 05 (11.11.2026) — P038-4 (parcours 038, routé par M1.r16a) : UN DOUBLE
//  TAP SUR « Speichern » AU KOSTENMODELL DISAIT « Kosten erfasst » DEUX FOIS.
//
//  `KostenTab.speichern` (StatistikBereich.jsx) n'avait aucune garde d'envoi :
//  le second tap, pendant que le premier écrit encore, repartait. La DONNÉE
//  était déjà protégée (D-IDEM : même `clientRequestId`, la porte rend la ligne
//  déjà écrite), mais l'écran disait deux fois « Kosten erfasst » et vidait le
//  formulaire deux fois. Un second tap pendant l'envoi ne fait plus rien ; une
//  fois l'envoi fini (réussi ou refusé), le bouton reprend.
//  Sans DOM : le composant est joué comme une fonction, le bouton est cherché
//  par son `data-anker` dans l'arbre rendu, et son `onClick` est appelé.
// ============================================================
import { describe, it, expect, vi } from "vitest";

vi.mock("react", async () => {
  const echt = await vi.importActual("react");
  const useMemo = (fn) => fn();
  const useState = (init) => [typeof init === "function" ? init() : init, () => {}];
  const useRef = (v) => ({ current: v });
  const useEffect = () => {};
  return { ...echt, default: { ...echt.default, useMemo, useState, useRef, useEffect }, useMemo, useState, useRef, useEffect };
});
vi.mock("@tanstack/react-query", async () => ({ ...(await vi.importActual("@tanstack/react-query")), useQuery: () => ({ data: undefined, isLoading: false }) }));
vi.mock("../logic.js", async () => ({ ...(await vi.importActual("../logic.js")), eigeneKostenFehler: () => null }));

const { KostenTab } = await import("../components/StatistikBereich.jsx");

function finde(knoten, anker) {
  if (!knoten || typeof knoten !== "object") return null;
  if (Array.isArray(knoten)) { for (const k of knoten) { const r = finde(k, anker); if (r) return r; } return null; }
  const p = knoten.props || {};
  if (p["data-anker"] === anker) return knoten;
  for (const v of Object.values(p)) { const r = finde(v, anker); if (r) return r; }
  return null;
}
const stVon = (speichern) => ({ zuordnungen: {}, eigeneKosten: [], papierkorb: [], alleKosten: [], verwaltungKosten: [], fuhrparkKosten: [], abgeleiteteKosten: [], herkunftsBilanz: [], echterKraftstoff: new Set(), lagerwert: 0, einstellungen: { kostenmodell: {} }, eigeneKostenSpeichern: speichern,
  eigeneKostenLoeschen: async () => {}, eigeneKostenWiederherstellen: async () => {}, kostenmodellSetzen: async () => {}, kostenmodellZuruecksetzen: async () => {}, refresh: () => {} });
const knopf = (st, toast) => {
  const baum = KostenTab({ st, data: { weeks: [] }, toast, drole: "master" });
  const b = finde(baum, "statistiker-eigene-kosten-erfassen");
  expect(b, "le bouton « Speichern » des Eigene Kosten").toBeTruthy();
  return b.props.onClick;
};

describe("c-stat 05 · « Speichern » au Kostenmodell : un double tap, un envoi, un toast", () => {
  it("① deux taps pendant que l'écriture est en vol : un seul envoi, un seul « Kosten erfasst »", async () => {
    let los; const halt = new Promise((r) => { los = r; });
    const aufrufe = []; const toasts = [];
    const klick = knopf(stVon(async (a) => { aufrufe.push(a); await halt; return { id: "x" }; }), (t, art) => toasts.push([t, art || "ok"]));
    const p1 = klick(); const p2 = klick();
    los(); await Promise.all([p1, p2]);
    expect(aufrufe).toHaveLength(1);
    expect(toasts.filter(([t]) => t === "Kosten erfasst")).toHaveLength(1);
  });
  it("② après la fin de l'envoi, un nouveau tap repart (la garde ne reste pas fermée)", async () => {
    const aufrufe = [];
    const klick = knopf(stVon(async (a) => { aufrufe.push(a); return { id: "x" }; }), () => {});
    await klick(); await klick();
    expect(aufrufe).toHaveLength(2);
  });
  it("③ un refus de la porte rouvre aussi le bouton, et se dit une fois", async () => {
    const toasts = []; let n = 0;
    const klick = knopf(stVon(async () => { n++; throw new Error("Monat 2026-10 ist abgeschlossen"); }), (t, art) => toasts.push([t, art]));
    await Promise.all([klick(), klick()]);
    await klick();
    expect(n).toBe(2);
    expect(toasts.filter(([, art]) => art === "err")).toHaveLength(2);
  });
});
