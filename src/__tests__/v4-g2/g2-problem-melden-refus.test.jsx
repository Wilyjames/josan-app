// VAGUE 4 · G2 ① (30.11.2026) — « PROBLEM MELDEN » REFUSÉ : L'ENTRÉE LOCALE SE RETIRE, LE REFUS SE DIT UNE FOIS.
// Constat (base m3/train56 @359a3b112b) : `setMsgs` (App.jsx l.1965) pose la liste à l'écran AVANT d'écrire ; au refus
// final de state:msgs, l'entrée restait affichée (un nouvel essai en posait une seconde) ; `spiegelSchreiben` disait le
// refus ET MaPlan le redisait (deux toasts). Correctif : couche G2MSGS (docs/tagesbericht/G2MSGS-APP-PATCH.md) — la
// valeur d'avant revient au refus ; MaPlan ne toaste plus un `false` (seulement une promesse rejetée, que rien n'a dit).
// « Meinen Standort senden » (MaPlan) lit le verdict comme maDesign2 (planGesten.js `standortSenden`).
// Harnais : la VRAIE ligne `const setMsgs=` exécutée ; MaPlan rendu avec un React minimal. DONNÉES INVENTÉES.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { zeile, ausfuehren } from "../u-app1-1111/_app.js";
import { frischerWert } from "../../lib/bugs947/frischerWert.js";

const H = { slots: [], i: 0, baum: null };
vi.mock("react", () => {
  const useState = (init) => { const i = H.i++; if (!(i in H.slots)) H.slots[i] = typeof init === "function" ? init() : init;
    return [H.slots[i], (v) => { H.slots[i] = typeof v === "function" ? v(H.slots[i]) : v; }]; };
  const useRef = (init) => { const i = H.i++; if (!(i in H.slots)) H.slots[i] = { current: init }; return H.slots[i]; };
  const noop = () => {};
  const R = { useState, useRef, useEffect: noop, useLayoutEffect: noop, useMemo: (f) => f(), useCallback: (f) => f, memo: (c) => c,
    createElement: (type, props, ...children) => ({ type, props: { ...(props || {}), children } }), Fragment: "f" };
  return { default: R, ...R };
});
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => ({ data: [] }) }));
vi.mock("../../legacy/App.jsx", () => ({ Empty: () => null, MaBestZaehler: () => null, WeekPicker: () => null, Zeiterfassung: () => null,
  kvFarbe: () => "", maSichtbareKarten: () => [] }));
vi.mock("../../modules/bestaetigung/hooks.js", () => ({ useBestaetigung: () => new Proxy({}, { get: (t, k) => (k === "then" ? undefined : () => ({})) }) }));
vi.mock("../../modules/maDesign2/mq.js", () => ({ MQ2: { plan: true } }));
vi.mock("../../modules/maDesign2/plan/Plan.jsx", () => ({ Plan: () => null }));
vi.mock("../../modules/maDesign2/plan/lnDigitalAn.js", () => ({ useLnDigitalAn: () => false }));
vi.mock("../../modules/ln/lnMonatSperre.js", async (orig) => ({ ...(await orig()), useGeschlosseneMonate: () => [] }));
vi.mock("../../modules/maHeute/cablage.js", () => ({ SchichtFahrgemeinschaft: () => null }));
vi.mock("../../modules/unterkunft/components/MaUnterkunftKommend.jsx", () => ({ SchichtUnterkunft: () => null }));
const glocken = [];
vi.mock("../../modules/notifications/maMeldung.js", () => ({ maMeldungSenden: async (repo, art, m) => { glocken.push({ art, ...m }); return true; } }));

const { MaPlan } = await import("../../modules/ma/MaPlan.jsx");

/** La vraie ligne `setMsgs` d'App.jsx sur un magasin simulé ; `refus` : l'écriture échoue (non collision). */
function app({ refus = false, start = [] } = {}) {
  const w = { store: [...start], anzeige: [...start], toasts: [], frisch: { current: { msgs: start } }, schreibungen: 0 };
  const sSet = async (_k, v) => { w.schreibungen += 1; await null; if (refus) throw new Error("Serverfehler (erfunden)"); w.store = v; };
  const spiegelSchreiben = (k, v) => Promise.resolve(sSet(k, v)).then(() => true, () => { w.toasts.push(["„Nachrichten“: NICHT gespeichert", "err"]); return false; });
  w.setMsgs = ausfuehren(`${zeile("const setMsgs=(v)=>")}\nreturn setMsgs;`, {
    frisch: w.frisch, frischerWert, setMsgsS: (v) => { w.anzeige = v; w.frisch.current.msgs = v; }, spiegelSchreiben,
    sSet, sGet: async () => w.store, istKollision: (e) => !!(e && e.kollision), schreibMarkeVergessen: () => {},
  });
  return w;
}

describe("G2 ① — App.jsx l.1965 : un refus de state:msgs retire l'entrée posée à l'écran", () => {
  it("refus final → false, l'écran revient à la valeur d'avant, un seul toast (celui de l'écrivain)", async () => {
    const w = app({ refus: true, start: [{ id: "x1" }] });
    const r = await w.setMsgs((p) => [...(p || []), { id: "m1" }]);
    expect(r).toBe(false);
    expect(w.anzeige.map((m) => m.id)).toEqual(["x1"]);   // ROUGE sur la base : ["x1", "m1"]
    expect(w.toasts).toHaveLength(1);
  });
  it("succès : inchangé (l'entrée reste, le magasin la porte)", async () => {
    const w = app({ start: [{ id: "x1" }] });
    expect(await w.setMsgs((p) => [...(p || []), { id: "m1" }])).toBe(true);
    expect(w.anzeige.map((m) => m.id)).toEqual(["x1", "m1"]);
    expect(w.store.map((m) => m.id)).toEqual(["x1", "m1"]);
    expect(w.toasts).toEqual([]);
  });
  it("l'écran a changé entre-temps (relecture, autre geste) : rien n'est repris", async () => {
    const w = app({ refus: true, start: [{ id: "x1" }] });
    const p = w.setMsgs((a) => [...(a || []), { id: "m1" }]);
    const fremd = [{ id: "x1" }, { id: "y9" }]; w.anzeige = fremd; w.frisch.current.msgs = fremd;   // la relecture est arrivée
    expect(await p).toBe(false);
    expect(w.anzeige).toBe(fremd);
  });
  it("une valeur directe (non fonction) : le chemin d'hier, intact", async () => {
    const w = app({ refus: true, start: [{ id: "x1" }] });
    expect(await w.setMsgs([{ id: "x1" }, { id: "m2" }])).toBe(false);
    expect(w.anzeige.map((m) => m.id)).toEqual(["x1", "m2"]);
  });
});

const NAME = "Erik Erfunden";
function welt() {
  const days = Array.from({ length: 7 }, () => ({})); days[2] = { uhrzeit: "07:00-15:00", kunde: "Kunde Erfunden" };
  const week = { tag: "30.11-06.12.26", monday: "2026-11-30T00:00:00.000Z",
    blocks: [{ titles: ["", "", "Baustelle Erfunden", "", "", "", ""], days,
      pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 2 ? { gemeldet: NAME, maId: "ma-e", funktion: "100 SI" } : {})) }] }] };
  return { week, data: { weeks: [week], stammdaten: { mitarbeiter: [{ id: "ma-e", name: NAME }], istToleranz: 15 } } };
}
let toasts;
const render = (setMsgs) => { H.i = 0; const { week, data } = welt();
  const el = MaPlan({ data, name: NAME, wi: 0, setWi: () => {}, week, me: { id: "ma-e", name: NAME }, hinweise: {}, conf: {}, setConf: () => {},
    abs: null, toast: (...a) => toasts.push(a), setMsgs, lnState: {}, setLnState: () => {},
    ist: {}, setIst: () => {}, psaq: {}, setPsaq: () => {}, anwesen: {}, mutiereAnwesen: () => {} });
  return el.props.k; };
const melden = async (setMsgs) => { let k = render(setMsgs); k.setProb({ baustelle: "Baustelle Erfunden", tag: 2 }); k.setPtxt("Zugang gesperrt (erfunden)");
  k = render(setMsgs); await k.sendProblem(); return render(setMsgs); };

beforeEach(() => { H.slots = []; toasts = []; glocken.length = 0; });

describe("G2 ① — « Problem melden » avec la vraie ligne setMsgs", () => {
  it("refusé : aucune Meldung à l'écran, aucune cloche, UN seul toast (l'écrivain) ; la feuille et le texte restent", async () => {
    const w = app({ refus: true });
    const k = await melden(w.setMsgs);
    expect(w.anzeige).toEqual([]);                    // ROUGE sur la base : la Meldung refusée restait affichée
    expect(glocken).toHaveLength(0);
    expect([...toasts, ...w.toasts]).toHaveLength(1); // ROUGE sur la base : « „Nachrichten“ … » + « Problem NICHT gemeldet »
    expect(k.ptxt).toBe("Zugang gesperrt (erfunden)"); expect(k.prob).toBeTruthy();
  });
  it("refusé puis renvoyé avec succès : UNE Meldung, une cloche", async () => {
    const w = app({ refus: true });
    let k = await melden(w.setMsgs);
    const ok = app(); ok.anzeige = w.anzeige; ok.frisch.current.msgs = w.anzeige;
    k = render(ok.setMsgs); await k.sendProblem();
    expect(ok.anzeige.filter((m) => m.topic === "problem")).toHaveLength(1);   // ROUGE sur la base : 2 entrées (la refusée + la bonne)
    expect(glocken).toHaveLength(1);
    expect(toasts.at(-1)[0]).toMatch(/^Problem gemeldet/);
  });
  it("une promesse REJETÉE (rien n'a été dit) : le toast d'ici, une fois", async () => {
    await melden(() => Promise.reject(new Error("x")));
    expect(toasts).toHaveLength(1);
    expect(toasts[0][1]).toBe("err");
    expect(glocken).toHaveLength(0);
  });
});
