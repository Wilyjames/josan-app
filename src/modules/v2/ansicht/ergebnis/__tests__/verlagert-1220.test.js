// 1.3 « amélioré ou seulement déplacé » — lot c3/v2-verlagert-1220. Clé concept:v2_verlagert_1220 AUS = rien (null). AN : le verdict.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { verlagertBild, verlagertAn, V2_VERLAGERT } from "../verlagert1220.js";
import { verbessertOderVerlagert } from "../../../versprechen/versprechen.js";

afterEach(() => schalterLeserSetzen(null));
const mit = (k) => schalterLeserSetzen(() => k);
const AN = { [V2_VERLAGERT]: "an" };
const P = (objekt, stunden) => ({ objekt, stunden });
const M = (wochen, ...probleme) => ({ wochen, probleme });
const BEH = ["b1"];

describe("AUS : rien", () => {
  it("clé absente, aus, AN en majuscules : null, même avec des bilans ; la fonction d'hier est inchangée", () => {
    for (const k of [{}, { [V2_VERLAGERT]: "aus" }, { [V2_VERLAGERT]: "AN" }]) {
      mit(k); expect(verlagertAn()).toBe(false);
      expect(verlagertBild({ vormonat: M(4, P("b1", 5)), folgemonat: M(4), behandelt: BEH })).toBeNull();
    }
    expect(verbessertOderVerlagert({ vorher: [{ objekt: "x" }], nachher: [], behandelt: ["x"], wochenVorher: 4, wochenNachher: 4 }).urteil).toBe("verbessert");
  });
});

describe("AN : amélioré, seulement déplacé, non comparable", () => {
  it("amélioré : baisse sur les objets traités, pas de hausse ailleurs", () => {
    mit(AN); const r = verlagertBild({ vormonat: M(4, P("b1", 6), P("b1", 4), P("z", 2)), folgemonat: M(4, P("b1", 3), P("z", 2)), behandelt: BEH });
    expect(r.urteil).toBe("verbessert"); expect(r.stunden).toEqual({ senkung: 7, anstieg: 0 });
    expect(r.zeilen[1]).toBe("In Std.: 7 Std. weniger an den behandelten Stellen, 0 Std. mehr an anderen");
  });
  it("seulement déplacé : ce qui baisse ici remonte ailleurs", () => {
    mit(AN); const r = verlagertBild({ vormonat: M(4, P("b1", 6), P("b1", 4), P("z", 1)), folgemonat: M(4, P("b1", 2), P("y", 5), P("z", 3), P("z", 1)), behandelt: BEH });
    expect(r.urteil).toBe("nur_verlagert"); expect(r.text).toBe("Nur verlagert: 1 weniger an den behandelten Stellen, 2 mehr an anderen");
    expect(r.stunden).toEqual({ senkung: 8, anstieg: 8 });
  });
  it("pas amélioré : rien ne baisse", () => {
    mit(AN); expect(verlagertBild({ vormonat: M(4, P("b1", 2)), folgemonat: M(4, P("b1", 2), P("q", 1)), behandelt: BEH }).urteil).toBe("nicht_verbessert");
  });
  it("mois de longueurs inégales, ou bilan absent : jamais un verdict", () => {
    mit(AN);
    const a = verlagertBild({ vormonat: M(4, P("b1", 6)), folgemonat: M(5), behandelt: BEH }); expect(a.urteil).toBe("nicht_vergleichbar"); expect(a.zahlen).toBeNull(); expect(a.stunden).toBeNull();
    const b = verlagertBild({ vormonat: null, folgemonat: M(4), behandelt: BEH }); expect(b.urteil).toBe("nicht_gemessen"); expect(b.text).toBe("nicht gemessen");
    expect(verlagertBild({}).urteil).toBe("nicht_gemessen");
  });
  it("une heure manquante : les nombres restent, les Std. disent « nicht gelesen », jamais 0", () => {
    mit(AN); const r = verlagertBild({ vormonat: M(4, P("b1", 6), { objekt: "b1" }), folgemonat: M(4, P("b1", 1)), behandelt: BEH });
    expect(r.stunden).toBeNull(); expect(r.zeilen[1]).toBe("Std. nicht für alle Problemstellen gelesen");
  });
});

describe("aucun nom, aucun montant ; module sans horloge ni écriture", () => {
  const filt = (s) => s.replace(/[0-9][0-9.,]*[\s]*(€|EUR|Std\.?|h)([^A-Za-z]|$)/g, "###$2");
  it("la sortie ne reprend aucun nom d'objet", () => {
    mit(AN); const r = verlagertBild({ vormonat: M(4, P("Baustelle-Nord", 6)), folgemonat: M(4, P("Baustelle-Sued", 6)), behandelt: ["Baustelle-Nord"] });
    const s = filt(JSON.stringify(r.zeilen)); expect(s).not.toMatch(/Nord|Sued|€|EUR|Lohn/i);
  });
  it("pur", () => {
    const src = readFileSync(new URL("../verlagert1220.js", import.meta.url), "utf8");
    expect(src).not.toMatch(/Date\.now|new Date\(|Math\.random|fetch\(|localStorage|supabase/);
  });
});
