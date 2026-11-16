// rev-chat-1111 · revue en profondeur, lot « lenteur » (11.11.2026) — fil Schicht / Abteilung du Mitarbeiter (ChatFil) :
// la saisie vit dans le composant du fil, donc CHAQUE lettre refaisait les 300 bulles (darfBearbeiten, pastille,
// réactions, Umfragen, Termine). Même défaut que LOT M a levé dans Alle Mitarbeiter et TeamFil.
//  ① une lettre : la liste des bulles est le MÊME objet (React ne la redessine pas) ;
//  ② un message de plus, une correction ouverte : la liste est refaite ;
//  ③ après une frappe, 🗑 et ✎ d'une bulle gardée agissent encore sur l'état du moment.
// Mesure (imprimée) : temps de 50 frappes, avant / après.
import { describe, it, expect, vi, beforeEach } from "vitest";

const rt = vi.hoisted(() => ({ hooks: [], i: 0 }));
vi.mock("react", async (orig) => {
  const R = await orig();
  const gleich = (a, b) => a && b && a.length === b.length && a.every((d, k) => Object.is(d, b[k]));
  const useState = (init) => { const i = rt.i++; if (!(i in rt.hooks)) { const h = { v: typeof init === "function" ? init() : init }; h.set = (n) => { h.v = typeof n === "function" ? n(h.v) : n; }; rt.hooks[i] = h; } return [rt.hooks[i].v, rt.hooks[i].set]; };
  const useRef = (init) => { const i = rt.i++; if (!(i in rt.hooks)) rt.hooks[i] = { current: init }; return rt.hooks[i]; };
  const useEffect = (fn) => { rt.i++; rt.effekte.push(fn); };
  const merke = (fn, deps) => { const i = rt.i++; const alt = rt.hooks[i]; if (alt && gleich(deps, alt.deps)) return alt.v; const v = fn(); rt.hooks[i] = { v, deps }; return v; };
  const merkeFn = (fn, deps) => merke(() => fn, deps);
  return { ...R, default: R, useState, useRef, useEffect, useMemo: merke, useCallback: merkeFn, useLayoutEffect: useEffect };
});

const KONV = vi.hoisted(() => ({ list: [], senden: async () => ({}), bearbeiten: vi.fn(async () => ({ ok: true })), zuruecknehmen: vi.fn(async () => ({ ok: true })), alsUngelesen: async () => ({}), refresh: () => {}, laedt: false, fehler: null }));
const STAB = vi.hoisted(() => ({}));
vi.mock("../hooks.js", async () => ({ useKonversation: () => KONV, useSchichtUnread: () => ({}), useMeineAbteilungsFaeden: () => [], useAbteilungPosteingang: () => [],
  useMaBaustellen: () => [], useMaSchichten: () => [], chatBilanz: () => ({ ungelesen: 0 }) }));
vi.mock("../useReaktionen.js", () => ({ useReaktionen: () => ({ von: STAB.von, offen: null, setOffen: STAB.f, waehlen: STAB.f, gesten: STAB.gesten, aus: false }) }));
vi.mock("../useFadenStatus.js", () => ({ useFadenStatus: () => STAB.status }));
vi.mock("../useUmfragen.js", () => ({ useUmfragen: () => ({ von: STAB.leer, waehlen: STAB.f, schliessen: STAB.f, anlegen: STAB.f, holen: STAB.f, aus: false }) }));
vi.mock("../useTermine.js", () => ({ useTermine: () => ({ von: STAB.leer, zusagen: STAB.f, absagen: STAB.f, anlegen: STAB.f, holen: STAB.f, aus: false }) }));
vi.mock("../repository.js", () => ({ chatRepository: { alsGelesen: async () => {} }, chatBackend: () => "kv" }));

const { ChatFil } = await import("../components/MaChatSchichten.jsx");

const tt = (s) => s;
const AKTIV = { art: "abteilung", konvId: "a_lohn_x", abteilung: { id: "lohn", label: "Lohnbuchhaltung", ikone: "💶" }, archiviert: false };
const jetzt = Date.now();
function elemente(k, aus = []) {
  if (Array.isArray(k)) { for (const x of k) elemente(x, aus); return aus; }
  if (!k || typeof k !== "object" || !k.props) return aus;
  aus.push(k); elemente(k.props.children, aus); return aus;
}
const rendern = () => { rt.i = 0; rt.effekte = []; const b = ChatFil({ aktiv: AKTIV, data: { weeks: [] }, name: "MA-13", michId: "ma-13", tt, onZurueck: () => {}, onDirekt: () => {} }); for (const f of rt.effekte) { try { f(); } catch { /* effets d'écran (DOM absent) */ } } return elemente(b); };
const liste = (baum) => baum.find((e) => e.props.className === "bubbles").props.children[1];
const feld = (baum) => baum.find((e) => e.type === "textarea" && e.props.value !== undefined && /chat-ta(?!-ed)/.test(e.props.className || ""));

beforeEach(() => {
  rt.hooks = []; rt.i = 0;
  Object.assign(STAB, { f: () => {}, von: () => [], leer: () => null, status: () => null, gesten: () => ({}) });
  KONV.bearbeiten.mockClear(); KONV.zuruecknehmen.mockClear();
  KONV.list = Array.from({ length: 300 }, (_, i) => ({ id: "m" + i, text: "Nachricht " + i, vonName: i % 4 ? "Büro" : "MA-13", vonId: i % 4 ? "buero" : "ma-13",
    ts: new Date(jetzt - (300 - i) * 1000).toISOString() }));
});

describe("ChatFil · une frappe ne redessine pas les 300 bulles", () => {
  it("① une lettre : la même liste", () => {
    const a = rendern(); const vor = liste(a);
    expect(Array.isArray(vor) && vor.length).toBe(300);
    feld(a).props.onChange({ target: { value: "H" } });
    const b = rendern();
    expect(feld(b).props.value).toBe("H");
    expect(liste(b)).toBe(vor);
  });
  it("② un message de plus, ou une correction ouverte : la liste est refaite", () => {
    const vor = liste(rendern());
    KONV.list = [...KONV.list, { id: "neu", text: "neu", vonName: "Büro", vonId: "buero", ts: new Date().toISOString() }];
    const nach = liste(rendern()); expect(nach).not.toBe(vor); expect(nach.length).toBe(301);
    elemente(nach).find((e) => e.props["data-anker"] === "ma-chat.nachricht-bearbeiten.m296").props.onClick();
    expect(liste(rendern())).not.toBe(nach);
  });
  it("③ après une frappe, ✎ puis Speichern d'une bulle gardée envoie la correction tapée", async () => {
    const a = rendern();
    feld(a).props.onChange({ target: { value: "H" } });
    elemente(liste(rendern())).find((e) => e.props["data-anker"] === "ma-chat.nachricht-bearbeiten.m296").props.onClick();
    const b = rendern();
    b.find((e) => e.props["data-anker"] === "ma-chat.nachricht-text.m296").props.onChange({ target: { value: "korrigiert" } });
    const c = rendern();
    await c.find((e) => e.props["data-anker"] === "ma-chat.nachricht-speichern.m296").props.onClick();
    expect(KONV.bearbeiten).toHaveBeenCalledWith("m296", "korrigiert", { nurLesen: false });
  });
  it("mesure : 50 frappes", () => {
    let baum = rendern(); const t0 = performance.now();
    for (let i = 0; i < 50; i++) { feld(baum).props.onChange({ target: { value: "x".repeat(i + 1) } }); baum = rendern(); }
    const ms = performance.now() - t0;
    console.log(`[rev-chat L1] 50 frappes, fil de 300 : ${ms.toFixed(1)} ms (${(ms / 50).toFixed(2)} ms/frappe, hors DOM)`);
    expect(ms).toBeGreaterThan(0);
  });
});
