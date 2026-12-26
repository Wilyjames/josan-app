// ============================================================
//  LOT M (11.11.2026) — FIL « ALLE MITARBEITER » (palette) : TAPER NE REDESSINE PAS LES BULLES.
//  Même défaut que TeamFil et DispoFaden : la saisie vit dans le composant du fil, chaque lettre refaisait la
//  liste (citations mêlées, texte habillé). Le banc joue le VRAI AlleMitarbeiterKanal (petit moteur de hooks,
//  pas de DOM) : si la liste des bulles est LE MÊME objet d'un rendu à l'autre, React ne la redessine pas.
//   ① une lettre : la même liste, la saisie porte la lettre ;
//   ② une bulle touchée, un message de plus, la langue : une liste neuve ;
//   ③ après une frappe, « Antworten » d'une bulle gardée pose la citation, le brouillon reste ;
//   ④ pas membre, hors palette : rien (comme avant) ; l'écran classique rend toujours ses bulles.
//  Rouge avant : la liste était refaite à chaque rendu.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import NachrichtFeld from "../../maTeamB1/NachrichtFeld.jsx";   // 26.12 : das Schreibfeld der Fäden

const rt = { hooks: [], i: 0 };
vi.mock("react", async (orig) => {
  const R = await orig();
  const gleich = (a, b) => a && b && a.length === b.length && a.every((d, k) => Object.is(d, b[k]));
  const useState = (init) => { const i = rt.i++; if (!(i in rt.hooks)) { const h = { v: typeof init === "function" ? init() : init }; h.set = (n) => { h.v = typeof n === "function" ? n(h.v) : n; }; rt.hooks[i] = h; } return [rt.hooks[i].v, rt.hooks[i].set]; };
  const useRef = (init) => { const i = rt.i++; if (!(i in rt.hooks)) rt.hooks[i] = { current: init }; return rt.hooks[i]; };
  const useEffect = () => { rt.i++; };
  const useMemo = (fn, deps) => { const i = rt.i++; const alt = rt.hooks[i]; if (alt && gleich(deps, alt.deps)) return alt.v; const v = fn(); rt.hooks[i] = { v, deps }; return v; };
  const merke = useMemo; const useCallback = (fn, deps) => merke(() => fn, deps);
  return { ...R, default: R, useState, useRef, useEffect, useMemo, useCallback };
});
const WELT = { sprache: "de-DE" };
vi.mock("../../../i18n.js", async (orig) => ({ ...(await orig()), activeLocale: () => WELT.sprache }));
const { default: AlleMitarbeiterKanal } = await import("../components/AlleMitarbeiterKanal.jsx");

const tt = (x) => x;
const server = { alleLesen: async () => null, alleGelesen: () => {}, alleSenden: async () => ({}), alleZitatSenden: async () => ({}), alleZitate: async () => null, alleZurueckziehen: async () => {} };
let antwort;
function elemente(k, aus = []) {
  if (Array.isArray(k)) { for (const x of k) elemente(x, aus); return aus; }
  if (!k || typeof k !== "object" || !k.props) return aus;
  aus.push(k); elemente(k.props.children, aus); return aus;
}
const roh = (palette = true) => { rt.i = 0; return AlleMitarbeiterKanal({ server, tt, anfang: antwort, palette }); };
const rendern = (palette) => elemente(roh(palette));
const liste = (baum) => baum.find((e) => e.props.className === "mx-msgs").props.children[0];
const feld = (baum) => baum.find((e) => e.type === NachrichtFeld && e.props["data-anker"] === "alle-text");

beforeEach(() => {
  rt.hooks = []; rt.i = 0; WELT.sprache = "de-DE";
  antwort = { zaehler: { mitglieder: 40 }, nachrichten: Array.from({ length: 200 }, (_, i) => ({ id: "a" + i, wer: "Kollege " + (i % 6), mein: i % 5 === 0, text: "Hinweis *" + i + "*", am: "2026-11-09T08:00:00Z", gelesen: true })) };
});

describe("Alle Mitarbeiter (palette) : une frappe ne redessine pas les bulles", () => {
  it("① une lettre : la liste des bulles est le même objet", () => {
    const a = rendern(); const vor = liste(a);
    expect(vor.length).toBe(200);
    feld(a).props.onChange({ target: { value: "H" } });
    const b = rendern();
    expect(feld(b).props.value).toBe("H");
    expect(liste(b)).toBe(vor);
  });
  it("② une bulle touchée ou la langue : la liste est refaite", () => {
    let vor = liste(rendern());
    elemente(vor).find((e) => e.props.className === "mx-bb" && e.props.onClick).props.onClick();
    let nach = liste(rendern()); expect(nach).not.toBe(vor);
    vor = nach; WELT.sprache = "pl-PL";
    expect(liste(rendern())).not.toBe(vor);
  });
  it("③ après une frappe, « Antworten » d'une bulle gardée pose la citation", () => {
    const a = rendern();
    feld(a).props.onChange({ target: { value: "Hallo" } });
    const antw = elemente(liste(rendern())).find((e) => e.props["data-anker"] === "alle-antworten");
    expect(antw).toBeTruthy();
    antw.props.onClick({ stopPropagation() {} });
    const c = rendern();
    expect(c.some((e) => e.props["data-anker"] === "alle-zitat-band")).toBe(true);
    expect(feld(c).props.value).toBe("Hallo");
  });
  it("④ pas membre, écran classique : rien (comme avant) ; écran classique membre : ses bulles", () => {
    const voll = antwort;
    antwort = null; rt.hooks = [];
    expect(roh(false)).toBeNull();
    antwort = voll; rt.hooks = [];
    const k = rendern(false);
    expect(k.filter((e) => e.props["data-anker"] === "alle-nachricht").length).toBe(200);
    expect(k.some((e) => e.props.className === "mx-msgs")).toBe(false);
  });
});
