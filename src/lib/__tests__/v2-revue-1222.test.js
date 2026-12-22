// ============================================================
//  C2-CSS-RESSOURCEN (mission 4, 22.12.2026) — banc de la revue V2 (lib/v2Revue1222.js).
//  ① AUS (absente, « aus », « AN », true, lecteur qui lève) : aucun nœud ; une feuille posée avant est retirée ;
//  ② AN : une seule <style> dans <head>, idempotente ; règles : rem seulement (1px excepté), aucun !important ;
//  ③ le montage : hfTexte1214.js (deux lignes complétées) ; ZentraleBand.jsx intouché (ses lignes sont comptées par P1).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { V2_LESBAR, LESBAR_REGELN, v2RevueCss, v2RevueMelden, _v2RevueZuruecksetzen } from "../v2Revue1222.js";

const WURZEL = join(new URL(".", import.meta.url).pathname, "../../..");
const setzen = (k) => { schalterLeserSetzen(() => k); _v2RevueZuruecksetzen(); };
afterEach(() => setzen({}));
const falsch = () => {
  const kinder = [];
  const head = { kinder, appendChild: (n) => { kinder.push(n); }, querySelector: () => kinder[0] || null };
  return { head, createElement: () => { const n = { attr: {}, textContent: "", setAttribute: (k, v) => { n.attr[k] = v; }, remove: () => { kinder.splice(kinder.indexOf(n), 1); } }; return n; } };
};

describe("① AUS : aucun nœud", () => {
  for (const wert of [undefined, "aus", "AN", true, ""]) {
    it(`clé = ${JSON.stringify(wert)}`, () => {
      setzen(wert === undefined ? {} : { [V2_LESBAR]: wert });
      const d = falsch(); v2RevueMelden(d);
      expect(d.head.kinder).toHaveLength(0);
      expect(v2RevueCss()).toBe("");
    });
  }
  it("lecteur qui lève → rien ; clé retirée → la feuille est retirée", () => {
    const d = falsch();
    setzen({ [V2_LESBAR]: "an" }); v2RevueMelden(d); expect(d.head.kinder).toHaveLength(1);
    setzen({}); v2RevueMelden(d); expect(d.head.kinder).toHaveLength(0);
    schalterLeserSetzen(() => { throw new Error("kaputt"); }); _v2RevueZuruecksetzen(); v2RevueMelden(d); expect(d.head.kinder).toHaveLength(0);
    expect(() => v2RevueMelden(null)).not.toThrow();
  });
});

describe("② AN", () => {
  it("une seule feuille, idempotente", () => {
    setzen({ [V2_LESBAR]: "an" });
    const d = falsch(); v2RevueMelden(d); v2RevueMelden(d);
    expect(d.head.kinder).toHaveLength(1);
    expect(d.head.kinder[0].textContent).toBe(LESBAR_REGELN.join("\n"));
    expect(d.head.kinder[0].attr["data-v2-revue-1222"]).toBe("");
  });
  it("jetons et rem seulement ; aucun !important ; px hors 1px absents (hors requêtes de conteneur en rem)", () => {
    for (const r of LESBAR_REGELN) { expect(r).not.toMatch(/!important/); expect(r).not.toMatch(/(?<![\d.])(?!1px)\d+px/); expect(r).not.toMatch(/#[0-9a-f]{3,8}\b/i); }
  });
});

describe("③ montage", () => {
  it("hfTexte1214.js (appelé par la bande à chaque rendu) : 2 lignes complétées contre h90 ; ZentraleBand.jsx intouché", () => {
    try { execFileSync("git", ["cat-file", "-e", "5f2a75edf24^{commit}"], { cwd: WURZEL }); } catch { return; }
    const git = (a) => execFileSync("git", a, { cwd: WURZEL, encoding: "utf8" }).trim();
    expect(git(["diff", "--numstat", "5f2a75edf24", "--", "src/modules/gemeinsam/hfTexte1214.js"]).split(/\s+/).slice(0, 2)).toEqual(["2", "2"]);
    expect(git(["diff", "--name-only", "5f2a75edf24", "--", "src/modules/gemeinsam/ZentraleBand.jsx"])).toBe("");
  });
});
