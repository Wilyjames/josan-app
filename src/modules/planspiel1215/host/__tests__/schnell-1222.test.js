// ============================================================
//  C2-VITESSE 1222 — perf:planspiel_schnell_1222 : lectures parties d'avance, une seule prise, relue si tombée ;
//  une lecture en vol attendue par deux demandeurs ; takt() lit tout puis écrit. AUS : l'ordre d'hier.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { ohneSchnell1222 } from "./_komplemente-schnell-1222.js";
import { PLANSPIEL_SCHNELL_SCHALTER, schnellSetzen, schnellAn, vorabStarten, vorabNehmen, leitstandVorziehen, teilen } from "../schnell1222.js";

const ruhe = () => new Promise((ok) => setTimeout(ok, 0));
const spaeter = () => { let ok, nein; const p = new Promise((a, b) => { ok = a; nein = b; }); return { p, ok, nein }; };
afterEach(() => schnellSetzen(null));

describe("perf:planspiel_schnell_1222", () => {
  it("la clé absente vaut AUS", () => { expect(PLANSPIEL_SCHNELL_SCHALTER).toBe("perf:planspiel_schnell_1222"); expect(schnellAn()).toBe(false); });

  it("AUS : rien ne part d'avance, chaque demandeur lit lui-même", async () => {
    schnellSetzen(false);
    const f = vi.fn(async () => 1);
    expect(vorabStarten({ a: f })).toBeNull(); expect(leitstandVorziehen({ a: f })).toBeNull(); await ruhe();
    expect(f).not.toHaveBeenCalled();
    expect(await vorabNehmen(null, "a", f)).toBe(1);
    await Promise.all([teilen("x", "k", f), teilen("x", "k", f)]);
    expect(f).toHaveBeenCalledTimes(3);
  });

  it("AN : toutes partent ensemble, sans attendre ; false et null ne sont pas lus", async () => {
    schnellSetzen(true);
    const los = []; const v = vorabStarten({ a: () => { los.push("a"); return new Promise(() => {}); }, b: () => { los.push("b"); return 2; }, c: false, d: null });
    await ruhe(); expect(los).toEqual(["a", "b"]); expect([...v.keys()]).toEqual(["a", "b"]);
  });

  it("AN : prise une seule fois ; la suivante relit", async () => {
    schnellSetzen(true);
    let n = 0; const f = async () => { n += 1; return n; };
    const v = vorabStarten({ a: f });
    expect(await vorabNehmen(v, "a", f)).toBe(1); expect(n).toBe(1);
    expect(await vorabNehmen(v, "a", f)).toBe(2);
    expect(await vorabNehmen(v, "inconnu", async () => "lu")).toBe("lu");
  });

  it("AN : une lecture d'avance tombée est relue à sa place ; une réponse « refusée » est prise telle quelle, comme hier ; une 2e panne arrive au demandeur", async () => {
    schnellSetzen(true);
    const v = vorabStarten({ a: async () => { throw new Error("weg"); }, b: async () => { throw new Error("weg"); }, c: async () => ({ fehler: true }) });
    await ruhe();
    expect(await vorabNehmen(v, "a", async () => "neu")).toBe("neu");
    await expect(vorabNehmen(v, "b", async () => { throw new Error("immer noch"); })).rejects.toThrow("immer noch");
    const c2 = vi.fn(); expect(await vorabNehmen(v, "c", c2)).toEqual({ fehler: true }); expect(c2).not.toHaveBeenCalled();
  });

  it("AN : une lecture en vol sert deux demandeurs du même compte, chacun sa copie ; finie, elle est relue", async () => {
    schnellSetzen(true);
    const s = spaeter(); const f = vi.fn(() => s.p);
    const a = teilen("v", "k1", f), b = teilen("v", "k1", f); await ruhe(); expect(f).toHaveBeenCalledTimes(1);
    s.ok({ stufen: [1] }); const [x, y] = await Promise.all([a, b]);
    expect(y).toEqual(x); expect(y).not.toBe(x); y.stufen.push(2); expect(x.stufen).toEqual([1]);
    await teilen("v", "k1", async () => null); const g = vi.fn(async () => 7); expect(await teilen("v", "k1", g)).toBe(7); expect(g).toHaveBeenCalledTimes(1);
  });

  it("AN : jamais entre deux comptes ; une panne n'est pas partagée", async () => {
    schnellSetzen(true);
    const s = spaeter(); const a = teilen("w", "k1", () => s.p); const g = vi.fn(async () => "k2");
    expect(await teilen("w", "k2", g)).toBe("k2"); expect(g).toHaveBeenCalledTimes(1); s.ok("k1"); expect(await a).toBe("k1");
    const t = spaeter(); const c = teilen("z", "k1", () => t.p); const h = vi.fn(async () => "relu"); const d = teilen("z", "k1", h);
    t.nein(new Error("weg")); await expect(c).rejects.toThrow("weg"); expect(await d).toBe("relu");
  });
});

describe("liste fermée des fragments d'appDaten.jsx", () => {
  const q = fs.readFileSync(path.resolve(__dirname, "../appDaten.jsx"), "utf8");
  it("ramenés : plus aucune trace ; contre-épreuve : un fragment perdu, doublé ou étranger se voit", () => {
    const alt = ohneSchnell1222(q); expect(alt).not.toMatch(/vorab|schnell1222|torDirekt/);
    expect(() => ohneSchnell1222(alt)).toThrow(); expect(() => ohneSchnell1222(q.replace("await vorabNehmen(vorab, \"fil\"", "await vorabNehmen(vorab, \"fil2\""))).toThrow(/0 fois/);
    expect(() => ohneSchnell1222(`${q}\ntor("autopilot_stufen_lesen", {}, (n, a) => vorabNehmen(vorab, "autopilot", () => torDirekt(n, a)))`)).toThrow(/2 fois/);
    expect(ohneSchnell1222(`${q}// fremd`)).toBe(`${alt}// fremd`);
  });
});

describe("takt() de la ville : lire tout, puis écrire", () => {
  const WURZEL = path.resolve(__dirname, "../../../../..");
  const lies = (f) => fs.readFileSync(path.join(WURZEL, f), "utf8");
  const block = (q) => { const a = q.indexOf("      const lese1222 ="), e = q.indexOf("// perf:planspiel_schnell_1222 : lire tout", a); expect(a).toBeGreaterThan(0); expect(e).toBeGreaterThan(a); return q.slice(a, e).replace(/\}\s*$/, ""); };   // sans l'accolade du if (dekor …)
  const lauf = (an) => {
    const spur = [];
    const linie = (n) => ({ getTotalLength: () => 100, getPointAtLength: (x) => { spur.push("L" + n); return { x: x + n, y: x * 2 + n }; } });
    const punkt = (n) => ({ a: {}, setAttribute(k, v) { spur.push("S" + n); this.a[k] = v; } });
    const LICHTER = [0, 1, 2].map((n) => ({ seg: "s" + n, t: n / 5, v: 0.3, wartet: n === 1, c: punkt(n) })); LICHTER.push({ seg: "fehlt", t: 0, v: 1, c: punkt(9) });
    const kreisG = punkt("k");
    new Function("window", "LICHTER", "SEGP", "dt", "zeit", "kreisP", "kreisL", "kreisG", block(lies("docs/planspiel-1215/plan/p3-karte.js")))(
      { PL_SCHNELL_1222: an == null ? undefined : () => an }, LICHTER, { s0: linie(0), s1: linie(1), s2: linie(2) }, 0.05, 3, linie(7), 100, kreisG);
    return { spur, werte: [...LICHTER.map((l) => [l.t, l.c.a]), kreisG.a] };
  };
  it("mêmes positions dans les trois cas ; AUS lit et écrit point par point, AN lit d'abord", () => {
    const ohne = lauf(null), aus = lauf(false), an = lauf(true);
    expect(aus).toEqual(ohne); expect(an.werte).toEqual(aus.werte);
    expect(aus.spur.join(" ")).toBe("L0 S0 S0 L1 S1 S1 L2 S2 S2 L7 Sk");
    expect(an.spur.join(" ")).toBe("L0 L1 L2 L7 Sk S0 S0 S1 S1 S2 S2");
  });
  it("planspiel.gen.js porte la même ligne que sa source", () => { expect(block(lies("src/modules/planspiel1215/host/planspiel.gen.js"))).toBe(block(lies("docs/planspiel-1215/plan/p3-karte.js"))); });
});
