// A.u-app2 · wagon 3 (32b) · S-INDEX-08 — le filet de 120 s (`plan:index`)
// lit chaque vague par `wochenLesen(welle,{basis:false,werfen:true})` :
// une lecture qui échoue REMONTE et `indexStand` n'avance PAS (05-M3) ;
// le tour suivant relit la différence. Banc : la ligne d'App.jsx est
// extraite telle quelle et rejouée avec des doublures.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const src = readFileSync(resolve(__dirname, "../../legacy/App.jsx"), "utf8");
const zeile = src.split("\n").find((l) => l.includes("for(const welle of inBloecken(idx||[],6))"));
const kern = () => {
  const a = zeile.indexOf("for(const welle");
  const b = zeile.indexOf("indexStand.current=alle;") + "indexStand.current=alle;".length;
  // eslint-disable-next-line no-new-func
  return new Function("planungRepository", "wochenLesen", "inBloecken", "inTipparbeit", "planBasisUebernehmen", "idx", "alle", "indexStand", "weeks",
    "return (async()=>{" + zeile.slice(a, b) + "})();");
};
const inBloecken = (xs, n) => { const r = []; for (let i = 0; i < xs.length; i += n) r.push(xs.slice(i, i + n)); return r; };
const tags = ["a", "b", "c", "d", "e", "f", "g"];

describe("S-INDEX-08 · filet de 120 s : wochenLesen({ werfen })", () => {
  it("la ligne existe une fois et garde vagues de six, inTipparbeit, planBasisUebernehmen, 05-M3, W2 P03", () => {
    expect(src.split("\n").filter((l) => l.includes("for(const welle of inBloecken(idx||[],6))")).length).toBe(1);
    expect(zeile).toContain("wochenLesen(welle,{basis:false,werfen:true})");
    expect(zeile).not.toMatch(/readWeek/);
    for (const s of ["if(!inTipparbeit(tag))planBasisUebernehmen(tag,w)", "if(Array.isArray(alle))indexStand.current=alle;", "05-M3 : retenu APRÈS les lectures", "W2 P03 : par vagues de six"]) expect(zeile).toContain(s);
  });

  it("une semaine illisible : l'erreur remonte, indexStand n'avance pas", async () => {
    const indexStand = { current: ["vieux"] }; const weeks = [];
    const planungRepository = { readWeek: async (t) => (t === "c" ? null : { tag: t }) };   // l'échec avalé en null (ancien chemin)
    const wochenLesen = async (w, o) => { if (o && o.werfen && w.includes("c")) throw new Error("lecture c"); return w.map((t) => (t === "c" ? null : { tag: t })); };
    await expect(kern()(planungRepository, wochenLesen, inBloecken, () => false, () => {}, tags, tags, indexStand, weeks)).rejects.toThrow("lecture c");
    expect(indexStand.current).toEqual(["vieux"]);
  });

  it("tout se lit : une lecture groupée par vague, base reprise hors frappe, indexStand avance", async () => {
    const indexStand = { current: null }; const weeks = []; const appels = []; const base = [];
    const planungRepository = { readWeek: async () => { throw new Error("readWeek ne doit plus servir ici"); } };
    const wochenLesen = async (w, o) => { appels.push([w, o]); return w.map((t) => ({ tag: t })); };
    await kern()(planungRepository, wochenLesen, inBloecken, (t) => t === "b", (t) => base.push(t), tags, tags, indexStand, weeks);
    expect(appels).toEqual([[tags.slice(0, 6), { basis: false, werfen: true }], [["g"], { basis: false, werfen: true }]]);
    expect(weeks.map((w) => w.tag)).toEqual(tags);
    expect(base).toEqual(tags.filter((t) => t !== "b"));
    expect(indexStand.current).toBe(tags);
  });
});
