// V2 · C2-RELECTURE (F29, 19.12.2026) — v2/kanal/einmal.js = zwillingZustand/assistenten.js `ereignisEinmal` (+ laden.js
// `ereignisMelden`), MÊME SORTIE : sur des suites d'événements tirées au hasard (graine fixe), avec refus, erreurs,
// clé AN/AUS et doublons, les deux portes rendent les mêmes valeurs et font les mêmes appels, dans le même ordre.
// Et chatEreignis.js n'atteint plus la paie (le banc keine-paie le contrôle aussi). UTC ET Europe/Berlin.
import { describe, it, expect, beforeEach } from "vitest";
import { ereignisEinmal as original, _bruckeZuruecksetzen } from "../../../zwillingZustand/assistenten.js";
import { ereignisEinmal as kopie, _einmalZuruecksetzen } from "../einmal.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { resolve } from "node:path";

const PAIE = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*)\.(m?jsx?)$|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView\.jsx$|\/woche\.js$|vertretungQuelle\.js$/;

function zufall(seed) { let x = seed >>> 0; return () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 2 ** 32; }; }

async function lauf(porte, seed) {
  const r = zufall(seed);
  const appels = [], werte = [];
  let an = true;
  const rpc = async (name, args) => {
    appels.push([name, args]);
    const w = r();
    if (w < 0.15) throw Object.assign(new Error("x"), { code: w < 0.07 ? "42501" : "" });
    if (w < 0.25) return null;
    if (w < 0.32) return { fehler: true, code: "P0001" };
    return { id: `ereignis:${args.p_art}:${args.p_objekt_art}:${args.p_objekt_ref}` };
  };
  for (let i = 0; i < 300; i++) {
    if (r() < 0.1) an = !an;
    const k = Math.floor(r() * 40);
    const e = r() < 0.05 ? null : { art: k % 3 === 0 ? "" : ["chat_problem", "planaenderung"][k % 2], objektArt: "baustelle", objektRef: k === 5 ? "" : `ref${k}`, titel: "T", ...(r() < 0.5 ? { frist: "2026-12-14" } : {}) };
    werte.push(await porte(e, { rpc, an: () => an }));
  }
  return { appels, werte };
}

beforeEach(() => { _bruckeZuruecksetzen(); _einmalZuruecksetzen(); });

describe("C2-RELECTURE · einmal.js = ereignisEinmal (même sortie, mêmes appels)", () => {
  for (const seed of [1, 7, 42, 1219, 503600, 99991]) {
    it(`graine ${seed}`, async () => {
      const a = await lauf(original, seed);
      _bruckeZuruecksetzen(); _einmalZuruecksetzen();
      const b = await lauf(kopie, seed);
      expect(b).toEqual(a);
      expect(a.appels.length).toBeGreaterThan(3);
    });
  }
  it("sans porte réseau (ni rpc ni hôte) : null, rien n'est retenu", async () => {
    expect(await kopie({ art: "chat_problem", objektArt: "baustelle", objektRef: "r" }, { an: () => true })).toBeNull();
    const appels = [];
    await kopie({ art: "chat_problem", objektArt: "baustelle", objektRef: "r" }, { an: () => true, rpc: async (n, a) => { appels.push(a); return {}; } });
    expect(appels).toHaveLength(1);
  });
  it("chatEreignis.js et einmal.js n'atteignent pas la paie", () => {
    for (const f of ["../chatEreignis.js", "../einmal.js"]) expect(reinheit(resolve(__dirname, f)).dateien.filter((x) => PAIE.test(x))).toEqual([]);
  });
});
