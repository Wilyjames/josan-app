// HOTFIX PROD K-BESTAND-NULL (compte 3, 19.12.2026, base prod eaab7a5d4b) — un stock inconnu reste inconnu, jamais 0, jamais « bereit ».
// ① clé AUS (absente, « aus », « ja », carte cassée) : materialPruefen et materialAusApp rendent EXACTEMENT ce que rendent les fichiers de
//    la PROD (copies chargées à côté) sur des quantités nulles, vides, texte, 0, 2 ; sources = prod + lignes complétées (0 ligne ajoutée) ;
// ② contre-épreuve AN : « Bestand nicht gelesen », zu bestätigen, aucun « fehlen » inventé ; 0 LU reste 0 ; stock lu inchangé.
// Données INVENTÉES. TZ=UTC et TZ=Europe/Berlin, sous surveillant. Aucun PGlite.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { materialPruefen } from "../../material.js";
import { materialAusApp } from "../../lesen/materialLesen.js";
import { lagerZahl, gelesenZahl, ungelesenAn, V2_BESTAND_UNGELESEN_1219 } from "../ungelesen.js";
import { schichtSegment } from "../../../kern/index.js";
import { basisOrdner } from "../../../../../__tests__/_basisDatei.js";   // C2-ROUGES-URGENT (21.12) : les copies d'avant hors de src/ (course ENOENT des parcours de src/)

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const git = (ref, p) => execFileSync("git", ["show", `${ref}:${p}`], { cwd: WURZEL, encoding: "utf8" });
const PROD = "eaab7a5d4b";
const KOPIEN = [
  ["src/modules/v2/ressourcen/material.js", "src/modules/v2/ressourcen/_basis_hf_material_tmp.js"],
  ["src/modules/v2/ressourcen/lesen/materialLesen.js", "src/modules/v2/ressourcen/lesen/_basis_hf_lesen_tmp.js"],
];
const B = {};
const KOPIEN_ORDNER = basisOrdner(WURZEL);
beforeAll(async () => {
  const real = KOPIEN.map(([q, k]) => KOPIEN_ORDNER.datei(k, git(PROD, q)));
  B.material = (await import(/* @vite-ignore */ real[0])).materialPruefen;
  B.lesen = (await import(/* @vite-ignore */ real[1])).materialAusApp;
});
afterAll(() => KOPIEN_ORDNER.weg());
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const J = (x) => JSON.parse(JSON.stringify(x));

const NACHT = schichtSegment("2026-12-15", "22:00", "06:00");
const zeile = (zeilenId, menge, name = "Funkgerät", artikelId = "a-funk") => ({ zeilenId, artikelId, name, menge });
const MENGEN = [null, undefined, "", "abc", 0, "0", 2, "2,5", true];
const welten = () => MENGEN.map((m) => ({
  bedarfe: [{ engagementId: "e1", baustelle: "Nord", segment: NACHT, posten: [zeile("t|0|0", 2), zeile("t|0|1", 2)] },
    { engagementId: "e2", baustelle: "Süd", segment: NACHT, posten: [zeile("s", 1), zeile("x", 1, "Leiter", "a-leiter")] }],
  artikel: [{ id: "a-funk", name: "Funkgerät", imLager: m, jeBaustelle: {} }, { id: "a-leiter", name: "Leiter", imLager: 3, jeBaustelle: { Ost: 1 } }],
  reservierungen: [],
}));
const inventar = () => MENGEN.map((m, i) => ({ id: `a${i}`, name: `Artikel ${i}`, bestand: m }));

describe("① clé AUS : les sorties de la PROD, à l'identique", () => {
  for (const [name, k] of [["absente", null], ["aus", { [V2_BESTAND_UNGELESEN_1219]: "aus" }], ["ja", { [V2_BESTAND_UNGELESEN_1219]: "ja" }], ["carte cassée", "kaputt"]]) {
    it(`clé ${name} : materialPruefen et materialAusApp = prod`, () => {
      if (k === "kaputt") schalterLeserSetzen(() => { throw new Error("Karte kaputt"); }); else if (k) karte(k);
      expect(ungelesenAn()).toBe(false);
      for (const w of welten()) expect(J(materialPruefen(w))).toEqual(J(B.material(w)));
      expect(J(materialAusApp({ inventar: inventar() }))).toEqual(J(B.lesen({ inventar: inventar() })));
      expect(materialAusApp({ inventar: inventar() }).artikel.map((a) => a.imLager)).toEqual([0, 0, 0, 0, 0, 0, 2, 2.5, 0]);   // le défaut constaté en prod
    });
  }
  it("sources : la prod + lignes complétées (aucune ligne ajoutée) ; la clé est fix:, pas concept:", () => {
    for (const [q] of KOPIEN) expect(lies(q).split("\n"), q).toHaveLength(git(PROD, q).split("\n").length);
    expect(V2_BESTAND_UNGELESEN_1219).toBe("fix:bestand_ungelesen_1219");
  });
  it("lagerZahl AUS = Number(v) || 0 sur toutes les entrées", () => {
    for (const m of MENGEN) expect(lagerZahl(m, false)).toBe(Number(m) || 0);
  });
});

describe("② contre-épreuve AN : inconnu ≠ 0, jamais « bereit »", () => {
  const AN = { [V2_BESTAND_UNGELESEN_1219]: "an" };
  it("lecteur : absente / vide / texte / booléen → null ; 0 LU reste 0 ; « 2,5 » → 2.5", () => {
    karte(AN);
    expect(materialAusApp({ inventar: inventar() }).artikel.map((a) => a.imLager)).toEqual([null, null, null, null, 0, 0, 2, 2.5, null]);
    expect(gelesenZahl(" 3 ")).toBe(3);
  });
  it("materialPruefen : « Funkgerät: Bestand nicht gelesen », zu bestätigen, aucun « fehlen » ; l'autre article jugé normalement ; la prod invente un manque", () => {
    karte(AN);
    const w = welten()[0];
    const r = materialPruefen(w);
    const nord = r.verdikte.find((v) => v.engagementId === "e1");
    expect(nord.zustand).toBe("zu_bestaetigen");
    expect(nord.gruende.map((g) => g.text)).toContain("Funkgerät: Bestand nicht gelesen");
    expect(nord.gruende.map((g) => g.code)).not.toContain("MAT_FEHLT");
    expect(nord.positionen[0].status).toBe("nicht_gelesen");
    const sued = r.verdikte.find((v) => v.engagementId === "e2");
    expect(sued.zustand).not.toBe("bereit");
    expect(sued.positionen.find((p) => p.name === "Leiter").status).toBe("reicht");
    expect(r.zuteilungen.some((z) => z.ressourceId === "artikel:a-funk")).toBe(false);
    expect(B.material(w).verdikte.find((v) => v.engagementId === "e1").gruende.map((g) => g.code)).toContain("MAT_FEHLT");
  });
  it("seul article au stock inconnu → jamais « bereit » ; stock LU : comme la prod (2+2 retransmis → bereit ; 0 lu → nicht_moeglich)", () => {
    karte(AN);
    const allein = materialPruefen({ bedarfe: [{ engagementId: "e1", baustelle: "Nord", segment: NACHT, posten: [zeile("a", 1)] }], artikel: [{ id: "a-funk", name: "Funkgerät", imLager: null, jeBaustelle: { Nord: 5 } }] });
    expect(allein.verdikte[0].zustand).toBe("zu_bestaetigen");
    const mp = materialPruefen({ bedarfe: [{ engagementId: "e1", baustelle: "Nord", segment: NACHT, posten: [zeile("a", 2), zeile("a", 2)] }], artikel: [{ id: "a-funk", name: "Funkgerät", imLager: 2, jeBaustelle: {} }] });
    expect(mp.verdikte[0].zustand).toBe("bereit");
    const null0 = materialPruefen({ bedarfe: [{ engagementId: "e1", baustelle: "Nord", segment: NACHT, posten: [zeile("a", 1)] }], artikel: [{ id: "a-funk", name: "Funkgerät", imLager: 0, jeBaustelle: {} }] });
    expect(null0.verdikte[0].zustand).toBe("nicht_moeglich");
    const nichtGelesen = materialPruefen({ bedarfe: [{ engagementId: "e1", baustelle: "Nord", segment: NACHT, posten: [zeile("a", 1)] }], artikel: null });
    expect(nichtGelesen.verdikte[0].zustand).toBe("zu_bestaetigen");
  });
});

// REFUS A9 : en prod, sous echte_daten AN, QuellenBand dépose l'outil artikelStand (material/logic.js l.1012 :
// bestandRoh = mengeZahl(bestand) || 0) → `st` existe, imLager = 0 → MAT_FEHLT. logic.js importe la paie : l'outil est donc
// REPRODUIT ici avec la même règle (mengeZahl : premier nombre du texte, virgule = point ; absent → 0).
const mengeZahlWieLogic = (m) => { if (m == null || m === "") return null; const x = String(m).replace(/,/g, ".").match(/-?\d+(\.\d+)?/); return x ? parseFloat(x[0]) : null; };
const artikelStand = (a) => { const b = mengeZahlWieLogic(a && a.bestand) || 0; return { bestand: b, imLager: Math.round(Math.max(0, b) * 100) / 100, jeBaustelle: {}, defekt: 0 }; };
const W = { artikelStand };

describe("④ chemin réel : l'outil artikelStand injecté (comme QuellenBand en prod)", () => {
  it("AUS (absente, aus, ja, carte cassée) avec l'outil : materialAusApp = la prod à l'octet", () => {
    for (const k of [null, { [V2_BESTAND_UNGELESEN_1219]: "aus" }, { [V2_BESTAND_UNGELESEN_1219]: "ja" }, "kaputt"]) {
      if (k === "kaputt") schalterLeserSetzen(() => { throw new Error("Karte kaputt"); }); else if (k) karte(k); else schalterLeserSetzen(null);
      expect(J(materialAusApp({ inventar: inventar() }, W))).toEqual(J(B.lesen({ inventar: inventar() }, W)));
      expect(materialAusApp({ inventar: inventar() }, W).artikel.map((a) => a.imLager)).toEqual([0, 0, 0, 0, 0, 0, 2, 2.5, 0]);   // le défaut constaté en prod
    }
  });
  it("AN avec l'outil : bestand absent → imLager null → « Bestand nicht gelesen », zu bestätigen, jamais MAT_FEHLT ; 0 LU reste 0", () => {
    karte({ [V2_BESTAND_UNGELESEN_1219]: "an" });
    expect(materialAusApp({ inventar: inventar() }, W).artikel.map((a) => a.imLager)).toEqual([null, null, null, null, 0, 0, 2, 2.5, null]);
    const art = materialAusApp({ inventar: [{ id: "a-funk", name: "Funkgerät" }, { id: "a-leiter", name: "Leiter", bestand: 3 }] }, W).artikel;
    expect(art[0].imLager).toBe(null);
    const welt = { bedarfe: [{ engagementId: "e1", baustelle: "Nord", segment: NACHT, posten: [zeile("a", 1), zeile("b", 1, "Leiter", "a-leiter")] }], artikel: art, reservierungen: [] };
    const v = materialPruefen(welt).verdikte[0];
    expect(v.zustand).toBe("zu_bestaetigen");
    expect(v.gruende.map((g) => g.text)).toContain("Funkgerät: Bestand nicht gelesen");
    expect(v.gruende.map((g) => g.code)).not.toContain("MAT_FEHLT");
    expect(v.positionen.find((p) => p.name === "Leiter").status).toBe("reicht");
    // contre-épreuve : la prod, sur le même chemin, invente le manque
    schalterLeserSetzen(null);
    const prodArt = B.lesen({ inventar: [{ id: "a-funk", name: "Funkgerät" }, { id: "a-leiter", name: "Leiter", bestand: 3 }] }, W).artikel;
    expect(prodArt[0].imLager).toBe(0);
    expect(B.material({ ...welt, artikel: prodArt }).verdikte[0].gruende.map((g) => g.code)).toContain("MAT_FEHLT");
  });
});

describe("③ fiche et règles", () => {
  it("fiche fix- ; aucun lookbehind ; aucune importation de paie", () => {
    const f = lies("docs/schalter/fix-bestand-ungelesen-1219.md");
    expect(f.startsWith(`# ${V2_BESTAND_UNGELESEN_1219} `)).toBe(true);
    for (const x of ["**Profil**", "Empfehlung: an", "## Rückweg", "## Standardwerte", "Lohn/Projekte : manuell, auf Wunsch des Chefs"]) expect(f).toContain(x);
    for (const q of [...KOPIEN.map((k) => k[0]), "src/modules/v2/ressourcen/bestand1219/ungelesen.js"]) {
      expect(lies(q)).not.toMatch(/\(\?<[!=]/);
      expect(lies(q)).not.toMatch(/from\s+"[^"]*lohn/i);
    }
  });
});
