// HOTFIX iOS < 16.4 (18.12) — les motifs « maquette ≠ prod » de fiche.gen.json#verboten qui ont un lookbehind
// (« (?<!« )ohne Hebel… », « (?<!dem )(?<!laut )\b(?:Sakra|SAKRA) vor Ort\b ») : sur un vieux Safari, `new RegExp` jette ;
// avant, le motif était écarté (filtre inactif). Maintenant : repli lib/lookbehindErsatz.js, même sens. Banc d'égalité
// dans Node : motif d'origine (natif) contre repli, pour test ET replace global ; puis ficheSaeubern entier, avec un
// RegExp « vieux Safari » simulé, contre ficheSaeubern natif. fiche.gen.json n'est pas touché.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { lookbehindErsatz } from "../../lib/lookbehindErsatz.js";

const GEN = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "src/modules/planspiel1215/lesen/fiche.gen.json"), "utf8"));
const MIT_LB = GEN.verboten.filter((m) => /\(\?<[!=]/.test(m));
const ANDERE = ["(?<!a)b", "(?<!ab)(?<!c)x+", "(?<!« )ohne Hebel(?!\\s+wird kein Ziel gesetzt)"];

const TEXTE = ["ohne Hebel", "« ohne Hebel", "»ohne Hebel", "ganz ohne Hebel.", "ohne Hebel wird kein Ziel gesetzt", "ohne Hebel  wird kein Ziel gesetzt", "« ohne Hebel » und ohne Hebel",
  "ohne Hebelohne Hebel", "« ohne Hebelohne Hebel", "Ohne Hebel", "ohne  Hebel", "", "Sakra vor Ort", "dem Sakra vor Ort", "laut SAKRA vor Ort", "laut dem Sakra vor Ort",
  "dem  Sakra vor Ort", "Sakra vor Orten", "xSakra vor Ort", "Sakra vor Ort, Sakra vor Ort", "dem Sakra vor Ort und Sakra vor Ort", "Bericht laut Sakra vor Ort.", "SAKRA vor Ort SAKRA vor Ort",
  "b", "ab", "aab", "bb", "abb", "cx", "abx", "xxx", "abxx cxx x", "« « ohne Hebel", "\nohne Hebel", "«\u00a0ohne Hebel"];

describe("repli lookbehindErsatz : même résultat que le moteur", () => {
  it("fiche.gen.json porte bien les 2 motifs à lookbehind (et seulement eux)", () => {
    expect(MIT_LB).toHaveLength(2);
  });
  for (const m of [...MIT_LB, ...ANDERE]) it(`« ${m} » : test et replace global identiques`, () => {
    const nativ = new RegExp(m), nativG = new RegExp(m, "g"), e = lookbehindErsatz(m);
    expect(e).not.toBe(null);
    for (const t of TEXTE) {
      expect([t, e.test(t)]).toEqual([t, nativ.test(t)]);
      expect([t, e.ersetzen(t, "")]).toEqual([t, t.replace(nativG, "")]);
      expect([t, e.ersetzen(t, "#")]).toEqual([t, t.replace(nativG, "#")]);
    }
  });
  it("un motif sans lookbehind en tête, ou un lookbehind positif : null (écarté comme avant)", () => {
    expect(lookbehindErsatz("abc")).toBe(null);
    expect(lookbehindErsatz("(?<=a)b")).toBe(null);
    expect(lookbehindErsatz("x(?<!a)b")).toBe(null);
  });
});

describe("ficheSaeubern entier : vieux Safari simulé = navigateur récent", () => {
  const Echt = globalThis.RegExp;
  afterEach(() => { globalThis.RegExp = Echt; vi.resetModules(); });
  const lauf = async (alt) => {
    vi.resetModules();
    if (alt) globalThis.RegExp = new Proxy(Echt, { construct(T, args) { if (/\(\?<[!=]/.test(String(args[0] instanceof Echt ? args[0].source : args[0]))) throw new SyntaxError("Invalid regular expression: invalid group specifier name"); return Reflect.construct(T, args); } });
    const F = await import("../../modules/planspiel1215/lesen/hilfe/ficheSaeubern.js");
    F.verbotenSetzen(GEN.verboten);
    const r = TEXTE.map((t) => [F.istVerboten(t), F.nameSaeubern(t), F.satzSaeubern(t), F.faktSaeubern(["Stand", t])]);
    globalThis.RegExp = Echt;
    return r;
  };
  it("mêmes sorties (istVerboten, nameSaeubern, satzSaeubern, faktSaeubern)", async () => {
    const neu = await lauf(false), alt = await lauf(true);
    expect(alt).toEqual(neu);
    expect(neu.some(([v]) => v)).toBe(true);
    expect(neu.some(([v]) => !v)).toBe(true);
  });
  it("le banc voit la différence : sans ces 2 motifs, « ohne Hebel » et « Sakra vor Ort » passeraient ; avec le repli, non", async () => {
    vi.resetModules();
    const F = await import("../../modules/planspiel1215/lesen/hilfe/ficheSaeubern.js");
    F.verbotenSetzen(GEN.verboten.filter((m) => !MIT_LB.includes(m)));
    expect([F.istVerboten("ganz ohne Hebel"), F.istVerboten("Sakra vor Ort")]).toEqual([false, false]);
    const alt = await lauf(true);
    expect([alt[TEXTE.indexOf("ohne Hebel")][0], alt[TEXTE.indexOf("Sakra vor Ort")][0]]).toEqual([true, true]);
  });
});
