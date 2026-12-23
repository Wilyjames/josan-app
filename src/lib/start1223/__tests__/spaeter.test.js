// Z4 · 23.12.2026 — `useSpaeter` (perf:app_start_spaeter_1223). AUS : `useMemo`, au même moment. AN : la même valeur, un peu après.
//  Pas de DOM dans ces bancs : un petit moteur de hooks joue le crochet VRAI, ses effets et son démontage.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const rt = vi.hoisted(() => ({ hooks: [], i: 0, effets: [], schmutzig: false }));
vi.mock("react", () => {
  const gleich = (a, b) => a && b && a.length === b.length && a.every((x, i) => Object.is(x, b[i]));
  const api = {
    useState(init) { const i = rt.i++; if (!(i in rt.hooks)) rt.hooks[i] = { v: init }; const h = rt.hooks[i]; return [h.v, (n) => { if (!Object.is(h.v, n)) { h.v = n; rt.schmutzig = true; } }]; },
    useMemo(fn, d) { const i = rt.i++, a = rt.hooks[i]; if (a && gleich(a.d, d)) return a.v; const v = fn(); rt.hooks[i] = { v, d }; return v; },
    useEffect(fn, d) { const i = rt.i++, a = rt.hooks[i]; if (a && gleich(a.d, d)) return; rt.effets.push(() => { if (a && a.ab) a.ab(); rt.hooks[i] = { d, ab: fn() }; }); },
  };
  return { ...api, default: api };
});
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { useSpaeter } from "../spaeter.js";
import { zuEnde, SPAETER_SCHALTER, TRANCHE_MS, NACHLAUF_MS, spaeterOffen } from "../schlange.js";
import { zustandBeobachten, zustandTorSetzen, _zustandZuruecksetzen } from "../../../modules/zwillingZustand/zustand.js";

const Haken = useSpaeter;   // le crochet vrai, joué par le petit moteur
let renders = 0;
const rendern = (...a) => { let v, n = 0; do { rt.i = 0; rt.schmutzig = false; v = Haken(...a); renders++; for (const f of rt.effets.splice(0)) f(); if (++n > 20) throw new Error("boucle"); } while (rt.schmutzig); return v; };
const ruhe = async () => { for (let i = 0; i < 30; i++) await new Promise((r) => setTimeout(r, 0)); };
const an = (x) => schalterLeserSetzen(() => ({ [SPAETER_SCHALTER]: x ? "an" : "aus" }));
beforeEach(() => { rt.hooks = []; rt.effets = []; renders = 0; }); afterEach(() => schalterLeserSetzen(null));
const summe = (l) => function* () { let s = 0; for (const x of l) { yield; s += x; } return s; };

describe("clé AUS : useMemo, rien d'autre", () => {
  it("la valeur est là au premier rendu, une fois par changement, générateur ou non", async () => {
    an(false); const f = vi.fn(summe([1, 2, 3])), d = {};
    expect(rendern(f, [d])).toBe(6); expect(rendern(f, [d])).toBe(6); expect(f).toHaveBeenCalledTimes(1); expect(renders).toBe(2);
    expect(rendern(() => "neu", [{}])).toBe("neu"); await ruhe(); expect(rt.schmutzig).toBe(false);
  });
  it("sans lecteur de clé : AUS", () => { schalterLeserSetzen(null); expect(rendern(() => 5, [])).toBe(5); });
});

describe("clé AN : la même valeur, après l'écran", () => {
  beforeEach(() => an(true));
  it("d'abord `leer` (nicht gemessen), puis exactement ce que donne le calcul d'un trait ; pas de boucle", async () => {
    const d = [1], f = vi.fn(summe([4, 5]));
    expect(rendern(f, d, { leer: null })).toBe(null); expect(f).not.toHaveBeenCalled(); await ruhe(); expect(rt.schmutzig).toBe(true);
    expect(rendern(f, d, { leer: null })).toBe(zuEnde(summe([4, 5]))); await ruhe(); expect(rt.schmutzig).toBe(false); expect(f).toHaveBeenCalledTimes(1);
  });
  it("une donnée change : la valeur d'avant reste jusqu'à la neuve, un calcul dépassé ne revient jamais", async () => {
    rendern(() => "a", [1]); await ruhe(); expect(rendern(() => "a", [1])).toBe("a");
    const alt = vi.fn(() => "b"); expect(rendern(alt, [2])).toBe("a"); expect(rendern(() => "c", [3])).toBe("a"); await ruhe();
    expect(rendern(() => "c", [3])).toBe("c"); expect(alt).not.toHaveBeenCalled();
  });
  it("autre profil (`wer`) : jamais la valeur du précédent", async () => {
    rendern(() => "GF", [1], { wer: "chefin" }); await ruhe(); expect(rendern(() => "GF", [1], { wer: "chefin" })).toBe("GF");
    expect(rendern(() => "Lohn", [1], { wer: "lohn" })).toBe(undefined); await ruhe(); expect(rendern(() => "Lohn", [1], { wer: "lohn" })).toBe("Lohn");
  });
  it("une lecture manque (`bereit` faux) : la réponse d'hier tout de suite, et la valeur gardée est oubliée", async () => {
    rendern(() => 7, [1], { leer: null, bereit: true }); await ruhe(); expect(rendern(() => 7, [1], { leer: null, bereit: true })).toBe(7);
    expect(rendern(() => null, [2], { leer: null, bereit: false })).toBe(null);
    expect(rendern(() => 8, [3], { leer: null, bereit: true })).toBe(null); await ruhe(); expect(rendern(() => 8, [3], { leer: null, bereit: true })).toBe(8);
  });
  it("une erreur du calcul se voit, comme avec useMemo", async () => {
    const f = () => { throw new Error("kaputt"); }; rendern(f, [1]); await ruhe(); expect(() => rendern(f, [1])).toThrow("kaputt");
  });
  it("un long calcul rend la main entre deux morceaux", async () => {
    let dazwischen = 0, fertig = false; const t = setInterval(() => { if (!fertig) dazwischen++; }, 0);
    const lang = function* () { for (let i = 0; i < 6; i++) { yield; const bis = performance.now() + TRANCHE_MS; while (performance.now() < bis); } fertig = true; return "ok"; };
    rendern(lang, [1]); for (let i = 0; i < 400 && !fertig; i++) await new Promise((r) => setTimeout(r, 2)); await ruhe(); clearInterval(t);
    expect(dazwischen).toBeGreaterThan(2); expect(rendern(lang, [1])).toBe("ok");
  });
});

describe("la file publiée au serveur attend les calculs rangés", () => {
  const M = (regel) => ({ gemessen: [regel], fakten: [] }), warte = (ms) => new Promise((r) => setTimeout(r, ms));
  beforeEach(async () => { await warte(NACHLAUF_MS + 20); _zustandZuruecksetzen(); }); afterEach(() => _zustandZuruecksetzen());
  it("AN : part une fois, avec la mesure d'après le calcul, jamais avec celle d'avant", async () => {
    an(true); const fort = []; zustandTorSetzen(async (n, a) => { fort.push(a.p_herkunft); });
    zustandBeobachten(M("vorher")); let fertig = false;
    rendern(function* () { for (let i = 0; i < 5; i++) { yield; const bis = performance.now() + 90; while (performance.now() < bis); } fertig = true; return 1; }, [1]);
    while (!fertig) { expect(fort).toEqual([]); await warte(5); }
    expect(spaeterOffen()).toBe(true); zustandBeobachten(M("nachher")); await warte(900); expect(fort).toEqual([["nachher"]]);
  });
  it("AUS : tout de suite, comme hier", async () => {
    an(false); const fort = []; zustandTorSetzen(async (n, a) => { fort.push(a.p_herkunft); }); expect(spaeterOffen()).toBe(false);
    zustandBeobachten(M("vorher")); await warte(15); expect(fort).toEqual([["vorher"]]);
  });
});
