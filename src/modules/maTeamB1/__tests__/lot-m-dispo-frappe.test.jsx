// ============================================================
//  LOT M (11.11.2026) — FIL « DISPOSITION » : TAPER NE REDESSINE PAS LES BULLES.
//  Même défaut que TeamFil : la saisie vit dans DispoFaden, chaque lettre refaisait le tri du fil et toutes ses
//  bulles. Le banc joue le VRAI DispoFaden (petit moteur de hooks, pas de DOM) et regarde ce que React reçoit :
//  si la liste des bulles est LE MÊME objet d'un rendu à l'autre, React ne la redessine pas.
//   ① une lettre, un autre Thema : la même liste ;
//   ② un message de plus, « Bearbeiten », une bulle touchée, la minute qui passe, la langue : une liste neuve ;
//   ③ après une frappe, « Antworten » d'une bulle gardée pose toujours la citation (aucun geste figé).
//  Rouge avant : la liste était refaite à chaque rendu.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import NachrichtFeld from "../NachrichtFeld.jsx";   // 26.12 : das Schreibfeld der Fäden

const rt = { hooks: [], i: 0 };
vi.mock("react", async (orig) => {
  const R = await orig();
  const useState = (init) => { const i = rt.i++; if (!(i in rt.hooks)) { const h = { v: typeof init === "function" ? init() : init }; h.set = (n) => { h.v = typeof n === "function" ? n(h.v) : n; }; rt.hooks[i] = h; } return [rt.hooks[i].v, rt.hooks[i].set]; };
  const useRef = (init) => { const i = rt.i++; if (!(i in rt.hooks)) rt.hooks[i] = { current: init }; return rt.hooks[i]; };
  const useEffect = () => { rt.i++; };
  const useMemo = (fn, deps) => { const i = rt.i++; const alt = rt.hooks[i];
    if (alt && deps && alt.deps && deps.length === alt.deps.length && deps.every((d, k) => Object.is(d, alt.deps[k]))) return alt.v;
    const v = fn(); rt.hooks[i] = { v, deps }; return v; };
  return { ...R, default: R, useState, useRef, useEffect, useMemo };
});
const WELT = { sprache: "de-DE" };
vi.mock("../../../i18n.js", async (orig) => ({ ...(await orig()), activeLocale: () => WELT.sprache }));
const { default: DispoFaden } = await import("../DispoFaden.jsx");

const ME = { id: "ma-13", name: "MA-13" };
const tt = (x) => x; const toast = () => {};
let msgs; const setMsgs = (f) => { msgs = typeof f === "function" ? f(msgs) : f; };
function elemente(k, aus = []) {
  if (Array.isArray(k)) { for (const x of k) elemente(x, aus); return aus; }
  if (!k || typeof k !== "object" || !k.props) return aus;
  aus.push(k); elemente(k.props.children, aus); return aus;
}
function rendern() { rt.i = 0; return elemente(DispoFaden({ me: ME, name: "MA-13", msgs, setMsgs, toast, tt })); }
const liste = (baum) => baum.find((e) => e.props.className === "mx-msgs").props.children;
const feld = (baum) => baum.find((e) => e.type === NachrichtFeld && e.props["aria-label"] === "Nachricht an die Disposition");

beforeEach(() => {
  rt.hooks = []; rt.i = 0; WELT.sprache = "de-DE";
  msgs = Array.from({ length: 200 }, (_, i) => ({ id: "d" + i, maId: i % 4 === 3 ? "ma-99" : "ma-13", from: i % 2 ? "dispo" : "ma", name: "MA-13", topic: "allgemein", text: "Schicht " + i, ts: new Date(Date.UTC(2026, 10, 1, 6, i)).toISOString(), gelesenMa: true }));
});

describe("Team MA · fil Disposition : une frappe ne redessine pas les bulles", () => {
  it("① une lettre, puis un autre Thema : la liste des bulles est le même objet", () => {
    const a = rendern(); const vor = liste(a);
    expect(vor.length).toBe(150);   // les 150 messages de CE Mitarbeiter, pas ceux d'un autre
    feld(a).props.onChange({ target: { value: "H" } });
    const b = rendern();
    expect(feld(b).props.value).toBe("H");
    expect(liste(b)).toBe(vor);
    b.find((e) => e.props.className === "mx-team-thema").props.onChange({ target: { value: "problem" } });
    expect(liste(rendern())).toBe(vor);
  });
  it("② ce qu'une bulle lit change : la liste est refaite", () => {
    let vor = liste(rendern());
    msgs = [...msgs, { id: "neu", maId: "ma-13", from: "dispo", topic: "allgemein", text: "Neu", ts: new Date(Date.UTC(2026, 10, 2)).toISOString() }];
    let nach = liste(rendern()); expect(nach).not.toBe(vor); expect(nach.length).toBe(151);

    vor = nach;
    const blase = elemente(vor).find((e) => e.props.className === "mx-bb");
    blase.props.onClick();   // une bulle touchée (gewaehlt)
    nach = liste(rendern()); expect(nach).not.toBe(vor);

    vor = nach; WELT.sprache = "pl-PL";
    expect(liste(rendern())).not.toBe(vor);
  });
  it("③ après une frappe, « Antworten » d'une bulle gardée pose la citation", () => {
    const a = rendern();
    feld(a).props.onChange({ target: { value: "Hallo" } });
    const b = rendern();
    const antw = elemente(liste(b)).find((e) => e.props["data-a"] === "w-dispo-antw");
    expect(antw).toBeTruthy();
    antw.props.onClick({ stopPropagation() {} });
    const c = rendern();
    expect(c.some((e) => e.props["data-anker"] === "ma-team-b1.dispo-zitat-band")).toBe(true);
    expect(feld(c).props.value).toBe("Hallo");   // le brouillon n'a pas bougé
  });
});
