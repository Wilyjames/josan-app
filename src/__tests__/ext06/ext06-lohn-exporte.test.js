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
import { csvDatev, datevZeilen, mindestAusGeld } from "../../modules/lohn/logic.js";
import { datevLohnCsv, csvDownload } from "../../lib/export/datev.js";
import { datevLohnZeilenAusGeld } from "../../modules/statistik/logic.js";
import { monthKey } from "../../lib/dates.js";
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
    const pnr = new Map(DATENSATZ.mitarbeiter.map((m) => [W.sd.mitarbeiter.find((x) => x.id === m.id).name,
      W.sd.mitarbeiter.find((x) => x.id === m.id).personalnr]));
    for (const m of MONATE) {
      const [kopf, ...zeilen] = csvDatev(W.monat[m], W.sd, null).trim().split(/\r?\n/);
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

describe("② E06-1 · DATEV-Lohn de la Statistik — la Personalnummer n'est plus vide", () => {
  for (const m of ["2026-11", "2026-12"]) {
    it(`${m} : une ligne par homme, Personalnummer = celle du Lohn-Monat, montants en virgule`, () => {
      const imZeitraum = (d) => !!d && monthKey(d) === m;
      const mindest = mindestAusGeld(W.geld, { imZeitraum }).jeName;
      const rows = datevLohnZeilenAusGeld(W.geld, W.sd, { imZeitraum, mindest });
      expect(rows).toHaveLength(15);
      const lohnPnr = new Map(datevZeilen(W.monat[m], W.sd).map((z) => [z.name, z.personalnr]));
      for (const r of rows) {
        expect(r.personalnummer).toBeTruthy();
        expect([r.name, r.personalnummer]).toEqual([r.name, lohnPnr.get(r.name)]);
      }
      const [kopf, ...zeilen] = datevLohnCsv(rows, { von: `${m}-01`, bis: `${m}-28` }).split("\r\n");
      expect(kopf).toBe("Personalnummer;Name;Zeitraum von;Zeitraum bis;Stunden;Bruttolohn");
      for (const z of zeilen) {
        const f = z.split(";");
        expect(f).toHaveLength(6);
        expect(f[0]).toMatch(/^P-VT2609-M\d\d$/);
        expect(f[4]).toMatch(/^\d+,\d\d$/);
        expect(f[5]).toMatch(/^\d+,\d\d$/);
      }
    });
  }

  it("le bouton « DATEV-Lohn » de la Statistik passe par cette porte, plus par des lignes bâties en ligne", () => {
    const jsx = readFileSync(new URL("../../modules/statistik/components/StatistikBereich.jsx", import.meta.url), "utf8");
    expect(jsx).toMatch(/const rows = datevLohnZeilenAusGeld\(G,/);
    expect(jsx).not.toMatch(/perName\[n\] = \{ name: n, stunden: 0, brutto: 0 \}/);
  });

  it("le Brutto de la Statistik = Grundlohn + Zuschläge + Aufstockung du Lohn-Monat (la part que le moteur d'argent connaît)", () => {
    // Mesure qui fonde la FRAGE E06-3 : l'écart restant est EXACTEMENT
    // l'argent des absences payées (`katBetrag`), que ce fichier ignore.
    for (const m of MONATE) {
      const imZeitraum = (d) => !!d && monthKey(d) === m;
      const rows = datevLohnZeilenAusGeld(W.geld, W.sd, { imZeitraum, mindest: mindestAusGeld(W.geld, { imZeitraum }).jeName });
      const je = new Map(rows.map((r) => [r.name, cent(r.brutto)]));
      for (const A of W.monat[m].rows) expect([m, A.name, je.get(A.name)]).toEqual([m, A.name, cent(A.brutto) - cent(A.katBetrag)]);
    }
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
