// AUDIT A1 (30.11.2026) — SOUPÇON 5, mesuré : « Problem melden » (MaPlan.jsx `sendProblem`) ne lisait pas le
// verdict de `setMsgs` (App.jsx l.1965 : la promesse rend `false` quand state:msgs est refusé). La ligne du chat
// n'était pas écrite, et pourtant la cloche partait (vers une Meldung qui n'existe pas au serveur) et le toast
// disait « Problem gemeldet — Einsatzleitung & Cockpit sind informiert ».
// Harnais : un React minimal (useState/useRef en tableau d'emplacements) ; le geste réel, pris dans les props
// que MaPlan passe au Plan de la palette (MQ2.plan). Données inventées.
import { describe, it, expect, vi, beforeEach } from "vitest";

const H = { slots: [], i: 0 };
vi.mock("react", () => {
  const useState = (init) => { const i = H.i++; if (!(i in H.slots)) H.slots[i] = typeof init === "function" ? init() : init;
    return [H.slots[i], (v) => { H.slots[i] = typeof v === "function" ? v(H.slots[i]) : v; }]; };
  const useRef = (init) => { const i = H.i++; if (!(i in H.slots)) H.slots[i] = { current: init }; return H.slots[i]; };
  const noop = () => {};
  const R = { useState, useRef, useEffect: noop, useLayoutEffect: noop, useMemo: (f) => f(), useCallback: (f) => f, memo: (c) => c, createElement: () => null, Fragment: "f" };
  return { default: R, ...R };
});
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => ({ data: [] }) }));
vi.mock("../../../legacy/App.jsx", () => ({ Empty: () => null, MaBestZaehler: () => null, WeekPicker: () => null, Zeiterfassung: () => null,
  kvFarbe: () => "", maSichtbareKarten: () => [] }));
vi.mock("../../bestaetigung/hooks.js", () => ({ useBestaetigung: () => new Proxy({}, { get: (t, k) => (k === "then" ? undefined : () => ({})) }) }));
vi.mock("../../maDesign2/mq.js", () => ({ MQ2: { plan: true } }));
vi.mock("../../maDesign2/plan/Plan.jsx", () => ({ Plan: () => null }));
vi.mock("../../maDesign2/plan/lnDigitalAn.js", () => ({ useLnDigitalAn: () => false }));
vi.mock("../../ln/lnMonatSperre.js", async (orig) => ({ ...(await orig()), useGeschlosseneMonate: () => [] }));
vi.mock("../../maHeute/cablage.js", () => ({ SchichtFahrgemeinschaft: () => null }));
vi.mock("../../unterkunft/components/MaUnterkunftKommend.jsx", () => ({ SchichtUnterkunft: () => null }));
const glocken = [];
vi.mock("../../notifications/maMeldung.js", () => ({ maMeldungSenden: async (repo, art, m) => { glocken.push({ art, ...m }); return true; } }));

const { MaPlan } = await import("../MaPlan.jsx");

const NAME = "Erik Erfunden";
function welt() {
  const days = Array.from({ length: 7 }, () => ({})); days[2] = { uhrzeit: "07:00-15:00", kunde: "Kunde Erfunden" };
  const week = { tag: "30.11-06.12.26", monday: "2026-11-30T00:00:00.000Z",
    blocks: [{ titles: ["", "", "Baustelle Erfunden", "", "", "", ""], days,
      pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 2 ? { gemeldet: NAME, maId: "ma-e", funktion: "100 SI" } : {})) }] }] };
  return { week, data: { weeks: [week], stammdaten: { mitarbeiter: [{ id: "ma-e", name: NAME }], istToleranz: 15 } } };
}
let toasts, schreibVerdikt;
const render = () => { H.i = 0; const { week, data } = welt();
  const el = MaPlan({ data, name: NAME, wi: 0, setWi: () => {}, week, me: { id: "ma-e", name: NAME }, hinweise: {}, conf: {}, setConf: () => {},
    abs: null, toast: (...a) => toasts.push(a), setMsgs: () => Promise.resolve(schreibVerdikt), lnState: {}, setLnState: () => {},
    ist: {}, setIst: () => {}, psaq: {}, setPsaq: () => {}, anwesen: {}, mutiereAnwesen: () => {} });
  return el.props.k; };

beforeEach(() => { H.slots = []; toasts = []; glocken.length = 0; });

describe("AUDIT A1 · soupçon 5 — « Problem melden » lit le verdict de setMsgs", () => {
  it("témoin : l'écriture passe → la cloche part, « Problem gemeldet »", async () => {
    schreibVerdikt = true;
    let k = render(); k.setProb({ baustelle: "Baustelle Erfunden", tag: 2 }); k.setPtxt("Zugang gesperrt (erfunden)");
    k = render(); await k.sendProblem();
    expect(glocken).toHaveLength(1);
    expect(toasts.at(-1)[0]).toMatch(/^Problem gemeldet/);
  });
  it("l'écriture est refusée → ni cloche vers une Meldung absente, ni « Problem gemeldet » ; le texte reste", async () => {
    schreibVerdikt = false;
    let k = render(); k.setProb({ baustelle: "Baustelle Erfunden", tag: 2 }); k.setPtxt("Zugang gesperrt (erfunden)");
    k = render(); await k.sendProblem();
    expect(toasts.some((t) => /^Problem gemeldet/.test(t[0]))).toBe(false);   // ROUGE avant correctif
    expect(glocken).toHaveLength(0);                                            // ROUGE avant correctif
    expect(toasts).toEqual([]);   // G2 (vague 4) : le refus (false) est dit UNE fois, par l'écrivain d'App.jsx (spiegelSchreiben, l.1965) — plus de second toast ici (hier : toast « err » de MaPlan en plus)
    k = render(); expect(k.ptxt).toBe("Zugang gesperrt (erfunden)"); expect(k.prob).toBeTruthy();   // la feuille reste ouverte, le texte aussi
  });
});
