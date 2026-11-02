// ============================================================
//  V10 · PIECE B4 — LA SENTINELLE, SOUS BANC (concept 6.3).
//
//  Le temoin, jamais l'acteur : trois postes de garde (l'ecriture nee
//  du chargement, le reglage qui prive tout le monde, la paie au
//  centime), un journal borne et dedoublonne, et la discipline du
//  temoin — jamais une exception qui remonte, jamais un blocage.
//  KETTE : le storage appelle le crochet, l'autorite du planning porte
//  S2, l'export DATEV porte S3, le point d'entree arme la garde.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { setDemo, MEM, sSet, setzeSchreibBeobachter } from "../storage.js";
import {
  istLadeSchreiben, pruefePlanbarkeit, pruefeLohnCent, konstatiere,
  liesKonstate, meldePlanbarkeit, meldeLohnDivergenz, bewaffneLadewache,
  beobachteSchreiben, SENTINELLE_KEY, LADEFENSTER_MS,
} from "../sentinelle.js";

const SRC = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

beforeEach(() => {
  setDemo(true);
  delete MEM[SENTINELLE_KEY.replace("state:", "demo:state:")];
  Object.keys(MEM).filter((k) => k.includes("sentinelle")).forEach((k) => delete MEM[k]);
});

describe("v10 · Sentinelle UNIT — les decisions pures", () => {
  it("① la fenetre de chargement : le premier geste la ferme, huit secondes aussi, soi-meme jamais", () => {
    const t0 = 1000;
    expect(istLadeSchreiben({ key: "state:app", gestartetUm: t0, jetzt: t0 + 500, ersteGeste: false })).toBe(true);
    expect(istLadeSchreiben({ key: "state:app", gestartetUm: t0, jetzt: t0 + 500, ersteGeste: true })).toBe(false);
    expect(istLadeSchreiben({ key: "state:app", gestartetUm: t0, jetzt: t0 + LADEFENSTER_MS, ersteGeste: false })).toBe(false);
    expect(istLadeSchreiben({ key: SENTINELLE_KEY, gestartetUm: t0, jetzt: t0 + 500, ersteGeste: false })).toBe(false);
  });

  it("② S2 : le fait grave est TOUS bloques (>= 5 hommes), jamais « beaucoup »", () => {
    expect(pruefePlanbarkeit({ gesperrt: 69, gesamt: 69 })).toBe(true);
    expect(pruefePlanbarkeit({ gesperrt: 68, gesamt: 69 })).toBe(false);
    expect(pruefePlanbarkeit({ gesperrt: 3, gesamt: 3 })).toBe(false);
    expect(pruefePlanbarkeit({ gesperrt: 0, gesamt: 0 })).toBe(false);
  });

  it("③ S3 : le centime est la frontiere exacte", () => {
    expect(pruefeLohnCent({ brutto: 189.85, summeZeilen: 189.84 })).toBe(true);
    expect(pruefeLohnCent({ brutto: 189.85, summeZeilen: 189.85 })).toBe(false);
    expect(pruefeLohnCent({ brutto: 81.02, summeZeilen: 81.022 })).toBe(false);
  });
});

describe("v10 · Sentinelle UNIT — le journal du temoin", () => {
  it("④ un constat s'ecrit, le meme fait ne re-sonne pas dans la session", async () => {
    const a = await konstatiere("banc_art", "fait-1", { was: "premier" });
    expect(a).toBeTruthy();
    const b = await konstatiere("banc_art", "fait-1", { was: "doublon" });
    expect(b, "§39 : pas de bruit").toBeNull();
    const alle = (await liesKonstate()).filter((k) => k.art === "banc_art");
    expect(alle).toHaveLength(1);
  });

  it("⑤ meldePlanbarkeit et meldeLohnDivergenz n'ecrivent QUE le fait grave", async () => {
    meldePlanbarkeit({ gesperrt: 68, gesamt: 69, quelle: "banc" });
    meldeLohnDivergenz({ name: "Banc Mann", monat: "2026-08", brutto: 100, summeZeilen: 100, quelle: "banc" });
    await new Promise((r) => setTimeout(r, 20));
    const alle = await liesKonstate();
    expect(alle.filter((k) => k.art === "alle_gesperrt")).toHaveLength(0);
    expect(alle.filter((k) => k.art === "lohn_cent")).toHaveLength(0);
    meldePlanbarkeit({ gesperrt: 7, gesamt: 7, quelle: "banc" });
    meldeLohnDivergenz({ name: "Banc Mann", monat: "2026-08", brutto: 100, summeZeilen: 99.5, quelle: "banc" });
    await new Promise((r) => setTimeout(r, 20));
    const apres = await liesKonstate();
    expect(apres.some((k) => k.art === "alle_gesperrt")).toBe(true);
    const cent = apres.find((k) => k.art === "lohn_cent");
    expect(cent.diff).toBe(0.5);
  });

  it("⑥ le temoin ne casse jamais : sans DOM, sans storage sain, il se tait", () => {
    expect(() => bewaffneLadewache(null)).not.toThrow();
    expect(() => beobachteSchreiben(undefined)).not.toThrow();
    expect(() => meldePlanbarkeit({})).not.toThrow();
    expect(() => meldeLohnDivergenz({})).not.toThrow();
  });
});

describe("v10 · Sentinelle KETTE — les postes sont reellement cables", () => {
  it("⑦ le storage appelle le crochet a CHAQUE ecriture, et un crochet casse n'empeche rien", async () => {
    const vus = [];
    setzeSchreibBeobachter((k) => vus.push(k));
    await sSet("state:banc-sentinelle", { x: 1 });
    expect(vus).toContain("state:banc-sentinelle");
    setzeSchreibBeobachter(() => { throw new Error("temoin casse"); });
    await expect(sSet("state:banc-sentinelle", { x: 2 })).resolves.not.toThrow();
    setzeSchreibBeobachter(null);
  });

  it("⑧ S2 vit dans l'autorite unique du planning, S3 a l'export DATEV, la garde au point d'entree", () => {
    expect(SRC("../planungsAssistent.js")).toContain("meldePlanbarkeit({ gesperrt: lage.abgewiesen.length");
    expect(SRC("../../modules/lohn/components/LohnBereich.jsx")).toContain("meldeLohnDivergenz({ name: A.name");
    const main = SRC("../../main.jsx");
    expect(main).toContain("bewaffneLadewache()");
    expect(main).toContain("setzeSchreibBeobachter(beobachteSchreiben)");
  });
});
