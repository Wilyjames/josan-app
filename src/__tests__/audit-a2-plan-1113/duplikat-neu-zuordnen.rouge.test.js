// FAUTE-A2-plan-14 (audit 2, 13.11) — « anders » : la copie est écrite, mais pas
// à la place annoncée, et rien ne suivait. Rouge sur la base du 38 (a/train37-1113
// @b003a4f881) : `kopieStelle`, `duplikatNeuZuordnen` et le champ `stelle`
// n'existent pas. Vert après : la copie est retrouvée, et les magasins avancent
// à partir de sa place réelle, comme pour une duplication normale.
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";

vi.mock("../../data/repositories/planung.js", () => ({
  planungRepository: { writeWeekZusammengefuehrt: async () => null, readWeek: async () => null },
  planGeschriebenAbonnieren: () => () => {},
}));
const DF = await import("../../lib/duplikationFrisch.js");
const NZ = await import("../../lib/duplikatNeuZuordnen.js");

const kasten = (id) => ({ titles: [id], days: Array(7).fill(null).map((_, d) => ({ sid: `${id}-${d}` })) });
const W = "KW50-2026";

describe("FAUTE-A2-plan-14 · la copie se retrouve", () => {
  it("kopieStelle : une seule place, pas en tête ; sinon null", () => {
    const w = { blocks: [kasten("A"), kasten("X"), kasten("K"), kasten("B")] };
    const kenn = (id) => DF.kastenKennungen({ blocks: [kasten(id)] })[0];
    expect(DF.kopieStelle(w, kenn("K"))).toBe(2);
    expect(DF.kopieStelle(w, kenn("Z")), "absente").toBe(null);
    expect(DF.kopieStelle({ blocks: [kasten("K"), kasten("A")] }, kenn("K")), "en tête").toBe(null);
    expect(DF.kopieStelle({ blocks: [kasten("A"), kasten("K"), kasten("K")] }, kenn("K")), "en double").toBe(null);
  });

  it("duplikatAnlegen « anders » dit OÙ la copie est vraiment", async () => {
    const week = { tag: W, blocks: [kasten("A"), kasten("B")] };
    // Un autre poste a inséré X en tête entre la relecture et l'écriture : la
    // copie de A (annoncée en 1) est en 2.
    const kopieBauen = () => kasten("K");
    const schreiben = async (_tag, _w, { ausServer }) => (ausServer(null), { woche: { tag: W, blocks: [kasten("X"), kasten("A"), kasten("K"), kasten("B")] } });
    const r = await DF.duplikatAnlegen(week, 0, 1, kopieBauen, { schreiben });
    expect(r.ok).toBe(false);
    expect(r.grund).toBe("anders");
    expect(r.stelle).toBe(2);
  });
});

describe("FAUTE-A2-plan-14 · les magasins suivent la place réelle", () => {
  it("LN, Durchführung, chat et conf2 avancent à partir de la copie, rien avant", async () => {
    const speicher = {
      "state:ln": { [`${W}|1|0`]: { status: "angenommen" }, [`${W}|2|0`]: { status: "offen" } },
      "state:durchfuehrung": { [`${W}_x`]: { schichten: { "b1:t0": { ok: 1 }, "b2:t0": { ok: 2 } } } },
    };
    const geschrieben = {};
    const chat = { bloeckeVerschieben: vi.fn(async () => {}) };
    const conf2 = { bloeckeVerschieben: vi.fn(async () => {}) };
    const r = await NZ.duplikatNeuZuordnen({ weekTag: W, wi: 3, stelle: 2,
      sGet: async (k, d) => (k in speicher ? speicher[k] : d), chat, conf2,
      schreiben: async (paare) => { for (const [k, v] of paare) geschrieben[k] = v; return paare.map(() => ({ status: "fulfilled" })); } });
    expect(r.ok).toBe(true);
    expect(chat.bloeckeVerschieben).toHaveBeenCalledWith(W, 2);
    expect(conf2.bloeckeVerschieben).toHaveBeenCalledWith(W, 2);
    // Le Kasten 1 (avant la copie) garde son LN ; le Kasten 2 (B, après) passe en 3.
    expect(geschrieben["state:ln"]).toEqual({ [`${W}|1|0`]: { status: "angenommen" }, [`${W}|3|0`]: { status: "offen" } });
    expect(Object.keys(geschrieben["state:durchfuehrung"][`${W}_x`].schichten).sort()).toEqual(["b1:t0", "b3:t0"]);
    expect(geschrieben["state:conf2"], "conf2 passe par bloeckeVerschieben, jamais deux fois").toBeUndefined();
  });

  it("une écriture refusée se dit (ok:false, le magasin nommé)", async () => {
    const r = await NZ.duplikatNeuZuordnen({ weekTag: W, stelle: 1, sGet: async (_k, d) => d,
      chat: { bloeckeVerschieben: async () => {} }, conf2: { bloeckeVerschieben: async () => { throw new Error("x"); } },
      schreiben: async (paare) => paare.map(([k]) => ({ status: k === "state:ln" ? "rejected" : "fulfilled" })) });
    expect(r.ok).toBe(false);
    expect(r.gefallen).toEqual(expect.arrayContaining(["state:ln", "state:conf2"]));
  });

  it("une place invalide ne touche à rien", async () => {
    const sGet = vi.fn();
    expect((await NZ.duplikatNeuZuordnen({ weekTag: W, stelle: 0, sGet })).ok).toBe(false);
    expect(sGet).not.toHaveBeenCalled();
  });
});

describe("FAUTE-A2-plan-14 · câblage (AUS)", () => {
  const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
  it("la même liste de magasins qu'App.jsx", () => {
    expect(APP).toContain('const namen=["state:hinweise",...DUPLIKATION_PIPE_SPEICHER,\n        ...DUPLIKATION_SCHICHT_SPEICHER.filter(k=>k!=="state:conf2"),...ZEILE_EINSATZ_SPEICHER];');
    expect([...NZ.NACHZIEH_SPEICHER].slice(0, 1)).toEqual(["state:hinweise"]);
  });
  it("derrière l'interrupteur et une question, avant le toast d'aujourd'hui", () => {
    expect(DF.DUPLIKAT_NEU_ZUORDNEN).toBe("planung:duplikat_neu_zuordnen");
    const i = APP.indexOf("stammSchalterAn(DUPLIKAT_NEU_ZUORDNEN)&&await frage(");
    expect(i).toBeGreaterThan(APP.indexOf("await duplikatAnlegen("));
    expect(i).toBeLessThan(APP.indexOf("if(!dupErg.ok){toast(tt(dupErg.text)"));
    expect(APP).toContain("duplikatNeuZuordnen({weekTag:week.tag,wi,stelle:dupErg.stelle,sGet,schreiben:duplikationSchreiben,chat:chatRepository,conf2:bestaetigungRepository})");
  });
});
