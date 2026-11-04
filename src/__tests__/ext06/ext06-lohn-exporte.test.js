import "../_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  EXT-06 · 28.10.2026 — LES FICHIERS DE PAIE, LUS OCTET PAR OCTET SUR LE
//  MONDE VT2609 (15 Mitarbeiter, novembre et décembre 2026).
//
//  Ce que ce banc tient :
//   ① Le DATEV du Lohn-Monat (`csvDatev`) : la somme des Lohnarten de chaque
//      homme (hors 2000 Abzüge et 2001 Rundung, qui ne sont pas du brut) est
//      son Lohn-Monat-Brutto au centime ; chaque ligne porte la Personalnummer
//      des Stammdaten ; en-tête et colonnes fixes. Tenu avant EXT-06 — banc
//      de garde.
//   ② BEFUND E06-1 · le DATEV-Lohn de la Statistik sortait la colonne
//      « Personalnummer » VIDE pour chaque homme : les lignes étaient bâties
//      avec le seul nom. Le Steuerberater range un homme sous sa Personal-
//      nummer — sans elle, il ne peut pas rapprocher ce fichier de l'autre.
//   ③ BEFUND E06-2 · `csvDownload` posait le BOM UTF-8 sur TOUT fichier, donc
//      aussi sur `DATEV_Lohn_*.csv` et `DATEV_Buchungen_*.csv` — contre la
//      règle du 27.10 (Koordinator, `brand.js#csvMitBom`) : « jamais pour un
//      fichier DATEV ». Le premier champ de l'en-tête EXTF devenait
//      « \uFEFFEXTF » et le Rentabilität-CSV, lui, doit garder son BOM.
// ============================================================
import { describe, it, expect, beforeAll, afterEach, vi } from "vitest";
import { mondeMitLohn, MONATE } from "../vt2609/welt/messung.js";
import { DATENSATZ } from "../vt2609/welt/welt.js";
import { csvDatev, datevZeilen } from "../../modules/lohn/logic.js";
import { csvDownload } from "../../lib/export/datev.js";
import { datevLohnZiel } from "../../modules/statistik/logic.js";
import { readFileSync } from "node:fs";

// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid) : le fichier écrit Dezimalkomma + CRLF — `cent` lit
// la virgule, la découpe accepte CRLF ; les zusicherungen ne changent pas.
const cent = (x) => Math.round((+String(x ?? 0).replace(",", ".") || 0) * 100);
let W;
beforeAll(async () => { W = await mondeMitLohn(); }, 300000);

describe("① DATEV Lohn-Monat — Summe je MA = Lohn-Monat-Brutto (VT2609)", () => {
  it("les deux mois portent les 15 hommes du cahier", () => {
    expect(MONATE).toEqual(["2026-11", "2026-12"]);
    for (const m of MONATE) expect(W.monat[m].rows).toHaveLength(15);
  });

  it("Σ Lohnarten (hors 2000/2001) = Brutto, au centime, pour chaque homme et chaque mois", () => {
    let geprueft = 0;
    for (const m of MONATE) {
      const res = W.monat[m];
      const je = {};
      for (const z of datevZeilen(res, W.sd))
        if (z.lohnart !== 2000 && z.lohnart !== 2001) je[z.name] = (je[z.name] || 0) + cent(z.betrag);
      for (const A of res.rows) { expect([m, A.name, je[A.name]]).toEqual([m, A.name, cent(A.brutto)]); geprueft++; }
    }
    expect(geprueft).toBe(30);
  });

  it("le TEXTE du fichier dit la même somme, et chaque ligne porte la Personalnummer des Stammdaten", () => {
    // 28.10.2026 · EXT-06b (Koordinator #23) — la colonne lit SEULEMENT `datevPersonalnr` (1–5
    // chiffres, aucun repli sur `personalnr`). Le monde VT2609 n'en porte pas : le banc pose un
    // numéro DATEV distinct par fiche et exige ce numéro-là, ligne par ligne.
    const sdD = { ...W.sd, mitarbeiter: W.sd.mitarbeiter.map((x, i) => ({ ...x, datevPersonalnr: String(2601 + i) })) };
    const pnr = new Map(DATENSATZ.mitarbeiter.map((m) => [sdD.mitarbeiter.find((x) => x.id === m.id).name,
      sdD.mitarbeiter.find((x) => x.id === m.id).datevPersonalnr]));
    for (const m of MONATE) {
      const [kopf, ...zeilen] = csvDatev(W.monat[m], sdD, null).trim().split(/\r?\n/);
      expect(kopf.split(";").slice(0, 8)).toEqual(["Personalnummer", "Name", "Steuerklasse", "Monat", "Lohnart", "Bezeichnung", "Stunden", "Betrag"]);
      const breite = kopf.split(";").length;
      const je = {};
      for (const z of zeilen) {
        const f = z.split(";");
        expect(f).toHaveLength(breite);
        expect(f[0]).toBe(pnr.get(f[1]));
        expect(f[3]).toBe(m);
        expect(f[4]).toMatch(/^\d{4}$/);
        if (f[4] !== "2000" && f[4] !== "2001") je[f[1]] = (je[f[1]] || 0) + cent(f[7]);
      }
      for (const A of W.monat[m].rows) expect([A.name, je[A.name]]).toEqual([A.name, cent(A.brutto)]);
    }
  });
});

// 28.10.2026 · EXT-06b · E06-3 (Inhaber-Entscheid, Koordinator #23) — le bloc ② d'origine
// (E06-1 : la Personalnummer du DATEV-Lohn de la STATISTIK) tenait un fichier qui n'existe plus :
// la Statistik ne fabrique plus de DATEV-Lohn, elle ouvre le Lohn-Monat. Sa mesure — le Brutto
// de la Statistik valait le Lohn-Monat MOINS les absences payées — est justement ce qui a fondé
// la décision. Le bloc garde le même rôle : un seul DATEV-Lohn, et le bouton y mène.
describe("② E06-3 · un seul DATEV-Lohn : le bouton de la Statistik ouvre le Lohn-Monat", () => {
  it("période Monat : la cible est Lohn › Monat, sur le mois affiché", () => {
    expect(datevLohnZiel("monat", "2026-12-01")).toEqual({ view: "lohnauto", tab: "monat", monat: "2026-12" });
  });
  it("hors période Monat : aucun mois deviné", () => {
    for (const p of ["tag", "woche", "jahr"]) expect(datevLohnZiel(p, "2026-12-01"), p).toBeNull();
    expect(datevLohnZiel("monat", "")).toBeNull();
  });
  it("le bouton ne fabrique plus de fichier : il appelle goto, et il est gesperrt hors Monat", () => {
    const jsx = readFileSync(new URL("../../modules/statistik/components/StatistikBereich.jsx", import.meta.url), "utf8");
    const i = jsx.indexOf("const datevLohn = () => {");
    const body = jsx.slice(i, jsx.indexOf("const datevBuchungen = () => {"));
    expect(body).toMatch(/datevLohnZiel\(periode, periodeGrenzen\(\)\.von\)/);
    expect(body).toMatch(/goto\(ziel\.view, \{ tab: ziel\.tab, monat: ziel\.monat \}\)/);
    expect(body).not.toMatch(/csvDownload|datevLohnCsv|buildGeld/);
    expect(jsx).toMatch(/onClick=\{datevLohn\} disabled=\{periode !== "monat"\}/);
    expect(jsx).toContain('{tt("DATEV Lohn → Lohn-Monat")}');
    expect(jsx).toContain('{tt("DATEV Buchungsstapel (FiBu)")}');
  });
});

describe("③ E06-2 · csvDownload — pas de BOM sur un fichier DATEV, BOM sur les autres", () => {
  const blobs = [];
  const ecouter = () => {
    blobs.length = 0;
    vi.stubGlobal("document", { createElement: () => ({ click() {}, remove() {} }), body: { appendChild() {} } });
    vi.stubGlobal("URL", { createObjectURL: (b) => { blobs.push(b); return "blob:x"; }, revokeObjectURL() {} });
  };
  const ersteBytes = async (b) => [...new Uint8Array(await b.arrayBuffer())].slice(0, 4);
  afterEach(() => vi.unstubAllGlobals());

  it("DATEV_Lohn et DATEV_Buchungen partent sans EF BB BF", async () => {
    ecouter();
    csvDownload("Personalnummer;Name", "DATEV_Lohn_2026-11.csv");
    csvDownload("\"EXTF\";700", "DATEV_Buchungen_2026-11.csv");
    expect(blobs).toHaveLength(2);
    expect(await ersteBytes(blobs[0])).toEqual([0x50, 0x65, 0x72, 0x73]);   // « Pers »
    expect(await ersteBytes(blobs[1])).toEqual([0x22, 0x45, 0x58, 0x54]);   // « "EXT »
  });

  it("le Rentabilität-CSV garde son BOM (n°88, Excel)", async () => {
    ecouter();
    csvDownload("Baustelle;Erlös", "Josan_Rentabilitaet_2026-11.csv");
    expect(await ersteBytes(blobs[0])).toEqual([0xEF, 0xBB, 0xBF, 0x42]);
  });
});
