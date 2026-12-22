// COMPTE 4 · K6 — perf:planspiel_karte_ruhe_1222 : la place d'un point se lit sur un jumeau du tracé jamais posé ; mêmes valeurs, AUS = hier.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { KARTE_RUHE_SCHALTER, karteRuheAn } from "../karteRuhe1222.js";

const lies = (f) => fs.readFileSync(path.resolve(__dirname, "../../../../..", f), "utf8");
const QUELLE = "docs/planspiel-1215/plan/p3-karte.js", GEN = "src/modules/planspiel1215/host/planspiel.gen.js";
const stueck = (q, a, e) => { const i = q.indexOf(a), j = q.indexOf(e, i); expect(i, a).toBeGreaterThan(0); expect(j, e).toBeGreaterThan(i); return q.slice(i, j); };

/** Un faux tracé : il note s'il était posé dans la page au moment de la lecture. */
function welt(an, { misst = true } = {}) {
  const spur = [], gFx = { drin: true, k: [] };
  const el = (tag, at, parent) => { const n = { tag, at: { ...at }, style: {}, drin: !!(parent && parent.drin), setAttribute(k, v) { this.at[k] = v; }, getAttribute(k) { return this.at[k]; }, remove() {},
    getTotalLength() { spur.push(this.drin ? "posé" : "libre"); return this.drin || misst ? this.at.d.length * 10 : 0; }, getPointAtLength(l) { spur.push(this.drin ? "posé" : "libre"); return { x: l + 0.26, y: l * 2 }; } }; if (parent) parent.k.push(n); return n; };
  const q = lies(QUELLE), FX = [];
  const lauf = new Function("window", "el", "gFx", "fxDazu", "PL", `${stueck(q, "const messWeg1222 =", " const schnell1222 =")}; ${stueck(q, "  function lauf(d, bau, o) {", "  function fxSignal(")}; return lauf;`)(
    an == null ? {} : { PL_KARTE_RUHE_1222: () => an }, el, gFx, (f) => FX.push(f), { ruhig: () => false });
  lauf("M0 0L30 40", () => {}, { dauer: 1 }); const orte = [], deck = []; let inStyle = false; for (let i = 0; i < 14; i += 1) { FX.forEach((f) => f(0.1)); const g = gFx.k[1]; orte.push(g.at.transform); deck.push(g.at.opacity ?? g.style.opacity); inStyle = inStyle || "opacity" in g.style; }
  return { spur, orte, deck, inStyle, poses: gFx.k.length };
}

describe("perf:planspiel_karte_ruhe_1222", () => {
  it("la clé absente vaut AUS", () => { expect(KARTE_RUHE_SCHALTER).toBe("perf:planspiel_karte_ruhe_1222"); expect(karteRuheAn()).toBe(false); });
  it("un point qui roule : mêmes places dans les trois cas, le même dessin ; AN ne lit jamais dans la page, AUS comme hier", () => {
    const ohne = welt(null), aus = welt(false), an = welt(true);
    expect(aus).toEqual(ohne); expect(new Set(aus.spur)).toEqual(new Set(["posé"])); expect(new Set(an.spur)).toEqual(new Set(["libre"]));
    expect(an.orte).toEqual(aus.orte); expect(an.deck).toEqual(aus.deck); expect(new Set(an.deck).size).toBeGreaterThan(2); expect([aus.inStyle, an.inStyle]).toEqual([true, false]);   // l'opacité, mêmes valeurs, hors de « style »
    expect(new Set(an.orte).size).toBeGreaterThan(8); expect(an.poses).toBe(aus.poses);
  });
  it("un navigateur qui ne mesure pas hors de la page garde le tracé posé", () => { expect(welt(true, { misst: false }).orte).toEqual(welt(false).orte); });
  it("les voies, le tour du Regelkreis et les points passent tous par le jumeau ; la ville générée porte la même source", () => {
    const q = lies(QUELLE), b = lies(GEN); const roh = q.split("\n").filter((z) => /getPointAtLength/.test(z) && !/hit\.getPointAtLength/.test(z));
    for (const z of roh) expect(z, z.slice(0, 80)).toMatch(/mess\.getPointAtLength|__m1222|anfang1222/);
    for (const z of [...roh, ...q.split("\n").filter((x) => /messWeg1222/.test(x))]) expect(b.includes(z.replace(/\s*\/\/ .*$/, "").trim().slice(0, 200))).toBe(true);
  });
});
