// C2 (19.12.2026, BESOIN lookbehind-gen 01) — banc « même sortie » : fiche.gen.json#verboten (sans lookbehind, préfixe
// en groupe nommé « (?<vor>…) ») passé à ficheSaeubern rend EXACTEMENT ce que rendent les motifs d'origine à lookbehind
// (docs/planspiel-1215/audit/verboten-1215.json, Node moderne) : istVerboten, nameSaeubern, satzSaeubern, faktSaeubern.
// Avant ce correctif, la réécriture consommait le caractère d'avant (« ganz ohne Hebel. » → « gan. »).
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { vorErsatz } from "../../lib/vorErsatz.js";

const W = process.cwd();
const GEN = JSON.parse(fs.readFileSync(path.join(W, "src/modules/planspiel1215/lesen/fiche.gen.json"), "utf8")).verboten;
const QUELLE = JSON.parse(fs.readFileSync(path.join(W, "docs/planspiel-1215/audit/verboten-1215.json"), "utf8")).eintraege.map((e) => e.muster);
const LB = /\(\?<[!=]/;
const KORPUS = ["ganz ohne Hebel.", "x ohne Hebel y", "ohne Hebel", "ohne Hebel.", "Start: ohne Hebel", "« ohne Hebel", "»ohne Hebel«", "(ohne Hebel)",
  "ohne Hebel wird kein Ziel gesetzt", "ohne Hebelohne Hebel", "ohne Hebel ohne Hebel", "« ohne Hebel » und ohne Hebel", "Größe ohne Hebel, Übung", "äöü ohne Hebel ß",
  "Sakra vor Ort", "Sakra vor Ort.", "x Sakra vor Ort y", "dem Sakra vor Ort", "laut SAKRA vor Ort", "Bericht laut Sakra vor Ort.", "adem Sakra vor Ort", "Xlaut Sakra vor Ort",
  "Sakra vor Ort, Sakra vor Ort", "SAKRA vor OrtSAKRA vor Ort", "Prüfung: Sakra vor Ort!", "Müller (Sakra vor Ort)", "Sakra vor Orten", "", " ", "nichts verboten hier", "ganz ohne Hebel. Und Sakra vor Ort."];

afterEach(() => { globalThis.RegExp = ECHT; vi.resetModules(); });
const ECHT = globalThis.RegExp;
async function lauf(muster, { vieux = false } = {}) {
  vi.resetModules();
  if (vieux) globalThis.RegExp = new Proxy(ECHT, { construct(T, a) { if (LB.test(String(a[0] instanceof ECHT ? a[0].source : a[0]))) throw new SyntaxError("Invalid regular expression: invalid group specifier name"); return Reflect.construct(T, a); } });
  const F = await import("../../modules/planspiel1215/lesen/hilfe/ficheSaeubern.js");
  F.verbotenSetzen(muster);
  const r = KORPUS.map((t) => [t, F.istVerboten(t), F.nameSaeubern(t), F.satzSaeubern(t), F.faktSaeubern(["Stand", t])]);
  globalThis.RegExp = ECHT;
  return r;
}

describe("lookbehind-gen-gleich-1219 · gen sans lookbehind = motifs d'origine", () => {
  it("0 lookbehind dans le gen ; les 2 motifs réécrits portent le groupe nommé « vor »", () => {
    expect(GEN.filter((m) => LB.test(m))).toEqual([]);
    expect(GEN.filter((m) => m.startsWith("(?<vor>")).length).toBe(2);
    expect(QUELLE.filter((m) => LB.test(m)).length).toBe(2);
  });
  it("même sortie : istVerboten, nameSaeubern, satzSaeubern, faktSaeubern (Node moderne)", async () => {
    expect(await lauf(GEN)).toEqual(await lauf(QUELLE));
  });
  it("cas nommés : « ganz ohne Hebel. » → « ganz . » ; « x ohne Hebel y » → « x y »", async () => {
    const r = await lauf(GEN);
    const name = (t) => r.find((z) => z[0] === t)[2];
    expect([name("ganz ohne Hebel."), name("x ohne Hebel y"), name("dem Sakra vor Ort")]).toEqual(["ganz .", "x y", "dem Sakra vor Ort"]);
  });
  it("vieux Safari simulé (lookbehind refusé) : le gen rend la même sortie", async () => {
    expect(await lauf(GEN, { vieux: true })).toEqual(await lauf(QUELLE));
  });
  it("vorErsatz : test et remplacement global = motif d'origine, sur le corpus", () => {
    const paare = QUELLE.map((q, i) => [q, GEN[i]]).filter(([q]) => LB.test(q));
    for (const [q, g] of paare) {
      const e = vorErsatz(g), a = new RegExp(q), ag = new RegExp(q, "g");
      for (const t of KORPUS) { expect([t, e.test(t)]).toEqual([t, a.test(t)]); expect([t, e.ersetzen(t, "#")]).toEqual([t, t.replace(ag, "#")]); }
    }
    expect(vorErsatz("abc")).toBe(null);
    expect(vorErsatz("(?<vor>(?:^|[^a])b")).toBe(null);
  });
});
