// V2 · K-BESTAND-NULL (compte 3, 19.12.2026) — un stock inconnu reste inconnu, jamais 0 (concept §6.2 l.394, §7.3 l.498, R48).
// ① clé AUS (absente, « aus », « ja », carte cassée) : materialPruefen, materialAusApp et bestandGemeinsam rendent EXACTEMENT ce que
//    rendent les fichiers de base (copies chargées à côté) sur des entrées avec quantités nulles, vides, texte, 0, 2 ; sources = base +
//    lignes complétées (aucune ligne ajoutée) ;
// ② contre-épreuve AN : « Bestand nicht gelesen », jamais 0, jamais « bereit » ; 0 LU reste 0 ; R48 inchangé sur un stock lu ;
// ③ carte : « nicht gelesen », jamais « Bestand 0 ». Données INVENTÉES. TZ=UTC et TZ=Europe/Berlin, sous surveillant.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { materialPruefen } from "../../material.js";
import { materialAusApp } from "../../lesen/materialLesen.js";
import { bestandGemeinsam } from "../bestandGemeinsam.js";
import { lagerZahl, gelesenZahl, ungelesenAn, V2_BESTAND_UNGELESEN_1219 } from "../ungelesen.js";
import { BestandKarte } from "../../../anschluss/BestandGemeinsam.jsx";
import { schichtSegment } from "../../../kern/index.js";
import { basisOrdner } from "../../../../../__tests__/_basisDatei.js";   // C2-ROUGES-URGENT (21.12) : les copies d'avant hors de src/ (course ENOENT des parcours de src/)

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const git = (ref, p) => execFileSync("git", ["show", `${ref}:${p}`], { cwd: WURZEL, encoding: "utf8" });
const ESSAI = "897a8647e2";   // tête de reprise/pose-1218-n-essai au départ du lot
const R48 = "cb0bc87c6d";     // c3/r48-bestand-1219 fusionnée
const KOPIEN = [
  ["src/modules/v2/ressourcen/material.js", ESSAI, "src/modules/v2/ressourcen/_basis_bn_material_tmp.js"],
  ["src/modules/v2/ressourcen/lesen/materialLesen.js", ESSAI, "src/modules/v2/ressourcen/lesen/_basis_bn_lesen_tmp.js"],
  ["src/modules/v2/ressourcen/bestand1219/bestandGemeinsam.js", R48, "src/modules/v2/ressourcen/bestand1219/_basis_bn_gemeinsam_tmp.js"],
];
const B = {};
const KOPIEN_ORDNER = basisOrdner(WURZEL);
beforeAll(async () => {
  const real = KOPIEN.map(([q, ref, k]) => KOPIEN_ORDNER.datei(k, git(ref, q)));
  B.material = (await import(/* @vite-ignore */ real[0])).materialPruefen;
  B.lesen = (await import(/* @vite-ignore */ real[1])).materialAusApp;
  B.gemeinsam = (await import(/* @vite-ignore */ real[2])).bestandGemeinsam;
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

describe("① clé AUS : les sorties de la base, à l'identique", () => {
  for (const [name, k] of [["absente", null], ["aus", { [V2_BESTAND_UNGELESEN_1219]: "aus" }], ["ja", { [V2_BESTAND_UNGELESEN_1219]: "ja" }], ["carte cassée", "kaputt"]]) {
    it(`clé ${name} : materialPruefen, materialAusApp, bestandGemeinsam = base`, () => {
      if (k === "kaputt") schalterLeserSetzen(() => { throw new Error("Karte kaputt"); }); else if (k) karte(k);
      expect(ungelesenAn()).toBe(false);
      for (const w of welten()) {
        expect(J(materialPruefen(w))).toEqual(J(B.material(w)));
        expect(J(bestandGemeinsam(w))).toEqual(J(B.gemeinsam(w)));
      }
      expect(J(materialAusApp({ inventar: inventar() }))).toEqual(J(B.lesen({ inventar: inventar() })));
      expect(materialAusApp({ inventar: inventar() }).artikel.map((a) => a.imLager)).toEqual([0, 0, 0, 0, 0, 0, 2, 2.5, 0]);   // le défaut d'avant, constaté
    });
  }
  it("sources : la base + lignes complétées (aucune ligne ajoutée)", () => {
    for (const [q, ref] of KOPIEN) expect(lies(q).split("\n"), q).toHaveLength(git(ref, q).split("\n").length);
  });
  it("lagerZahl AUS = Number(v) || 0 sur toutes les entrées", () => {
    for (const m of MENGEN) expect(lagerZahl(m, false)).toBe(Number(m) || 0);
  });
});

describe("② contre-épreuve AN : inconnu ≠ 0", () => {
  const AN = { [V2_BESTAND_UNGELESEN_1219]: "an" };
  it("lecteur : quantité absente / vide / texte / booléen → null ; 0 LU reste 0 ; « 2,5 » → 2.5", () => {
    karte(AN);
    expect(materialAusApp({ inventar: inventar() }).artikel.map((a) => a.imLager)).toEqual([null, null, null, null, 0, 0, 2, 2.5, null]);
    expect(gelesenZahl(" 3 ")).toBe(3);
  });
  it("materialPruefen : stock inconnu → « Funkgerät: Bestand nicht gelesen », zu bestätigen, jamais bereit ; l'autre article jugé normalement", () => {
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
    expect(B.material(w).verdikte.find((v) => v.engagementId === "e1").gruende.map((g) => g.code)).toContain("MAT_FEHLT");   // la base : « 4 fehlen » inventé
  });
  it("vue commune : « Bestand nicht gelesen — Fehlmenge unbekannt », bestand null, zu bestätigen", () => {
    karte(AN);
    const d = bestandGemeinsam(welten()[0]);
    const f = d.artikel.find((a) => a.name === "Funkgerät");
    expect(f).toMatchObject({ bestand: null, bedarfMax: 5, fehltMax: 0, ungelesen: true });
    expect(f.satz).toBe("Funkgerät: Bedarf aller Baustellen 5, Bestand nicht gelesen — Fehlmenge unbekannt");
    expect(d.zustand).toBe("zu_bestaetigen");
    expect(JSON.stringify(d)).not.toMatch(/Bestand 0/);
  });
  it("R48 inchangé sur un stock LU (clé AN) : 2+2, stock 2 → 2 fehlen ; retransmission → reicht", () => {
    karte(AN);
    const w = welten()[6];   // imLager 2
    const f = bestandGemeinsam(w).artikel.find((a) => a.name === "Funkgerät");
    expect(f).toMatchObject({ bestand: 2, fehltMax: 3 });   // Nord 4 + Süd 1, stock 2
    const r48 = bestandGemeinsam({ bedarfe: [{ engagementId: "e1", baustelle: "Nord", segment: NACHT, posten: [zeile("a", 2), zeile("b", 2)] }], artikel: [{ id: "a-funk", name: "Funkgerät", imLager: 2, jeBaustelle: {} }] });
    expect(r48.artikel[0].satz).toBe("Funkgerät: Bedarf aller Baustellen 4, Bestand 2 — 2 fehlen");
    const mp = materialPruefen({ bedarfe: [{ engagementId: "e1", baustelle: "Nord", segment: NACHT, posten: [zeile("a", 2), zeile("a", 2)] }], artikel: [{ id: "a-funk", name: "Funkgerät", imLager: 2, jeBaustelle: {} }] });
    expect(mp.verdikte[0].zustand).toBe("bereit");
    const null0 = materialPruefen({ bedarfe: [{ engagementId: "e1", baustelle: "Nord", segment: NACHT, posten: [zeile("a", 1)] }], artikel: [{ id: "a-funk", name: "Funkgerät", imLager: 0, jeBaustelle: {} }] });
    expect(null0.verdikte[0].zustand).toBe("nicht_moeglich");   // 0 LU : un vrai manque
  });
});

describe("③ carte et règles", () => {
  it("la carte dit « nicht gelesen », jamais « Bestand 0 »", () => {
    karte({ [V2_BESTAND_UNGELESEN_1219]: "an" });
    const html = r(h(BestandKarte, { d: bestandGemeinsam(welten()[0]) }));
    expect(html).toContain("Bestand nicht gelesen");
    expect(html).not.toMatch(/Bestand 0/);
    expect(html).toContain('data-zustand="zu_bestaetigen"');
  });
  it("fiche ; aucun lookbehind ; aucune importation de paie", () => {
    const f = lies("docs/schalter/fix-bestand-ungelesen-1219.md");
    expect(f.startsWith(`# ${V2_BESTAND_UNGELESEN_1219} `)).toBe(true);
    for (const x of ["**Profil**", "Empfehlung: an", "## Rückweg", "## Standardwerte", "Lohn/Projekte : manuell, auf Wunsch des Chefs"]) expect(f).toContain(x);
    for (const [q] of [...KOPIEN, ["src/modules/v2/ressourcen/bestand1219/ungelesen.js"], ["src/modules/v2/ressourcen/bestand1219/ungelesenArtikel.js"]]) {
      expect(lies(q)).not.toMatch(/\(\?<[!=]/);
      expect(lies(q)).not.toMatch(/from\s+"[^"]*lohn/i);
    }
  });
});
