// ============================================================
//  11.11.2026 · mod-verlauf — LE CSV DU JOURNAL N'EXÉCUTE RIEN.
//
//  Le motif d'une entrée est un texte libre (le motif d'un Antrag vient du
//  Mitarbeiter) ; le fichier est ouvert par l'Administrator dans un tableur.
//  Une cellule qui commence par « = », « + », « - » ou « @ » y est une
//  FORMULE, guillemets ou pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { verlaufCsvText, formelStumm, VERLAUF_CSV_KOPF, verlaufCsvDatei } from "../../modules/verlauf/csv.js";
import { csvMitBom } from "../../lib/export/brand.js";

const neun = (e) => [e.ts, e.domaene, e.aktion, e.akteur, "", e.vorher, e.nachher, e.grund, e.bezug || ""];
const zeile = (extra) => ({ id: "e1", ts: "2026-11-10T08:00:00.000Z", domaene: "antraege", aktion: "antrag_gestellt",
  akteur: "Max Erfunden", vorher: "—", nachher: "offen", grund: "", ...extra });
const zellen = (csv, n) => csv.split("\n")[n].split(";");

describe("① une cellule dangereuse sort en texte", () => {
  const BOESE = ['=HYPERLINK("http://boese.example","Klick")', "=cmd|' /C calc'!A0", "+49 170 0000000", "-2,5", "@SUM(A1:A9)", "  =1+1", "\t=1+1"];
  for (const b of BOESE) {
    it(JSON.stringify(b), () => {
      const csv = verlaufCsvText([zeile({ grund: b, vorher: b, akteur: b, bezug: b })], neun);
      const z = zellen(csv, 1);
      for (const i of [3, 5, 7, 8]) expect(z[i].startsWith(`"'`), `colonne ${i} : ${z[i]}`).toBe(true);
      expect(formelStumm(b)).toBe("'" + b);
    });
  }
  it("le texte reste entier derrière l'apostrophe, guillemets doublés", () => {
    const csv = verlaufCsvText([zeile({ grund: '=A1&"x"' })], neun);
    expect(zellen(csv, 1)[7]).toBe(`"'=A1&""x"""`);
  });
});

describe("② les valeurs ordinaires du journal sortent à l'octet près comme avant", () => {
  const GUT = ["—", "06:00-16:00", "13:00–23:40", "5,5", "akzeptiert", "Müller = Mueller", "a+b", "x@josan.example", "", "2026-11-10", "(-3)"];
  for (const g of GUT) {
    it(JSON.stringify(g), () => {
      expect(formelStumm(g)).toBe(g);
      const csv = verlaufCsvText([zeile({ grund: g })], neun);
      expect(zellen(csv, 1)[7]).toBe(`"${g}"`);
    });
  }
  it("l'en-tête et la mention « teilweise » ne bougent pas", () => {
    const csv = verlaufCsvText([zeile({})], neun, 120);
    expect(csv.split("\n")[0]).toBe('"teilweise — 1 von 120 Einträgen"');
    expect(csv.split("\n")[1]).toBe(VERLAUF_CSV_KOPF.map((k) => `"${k}"`).join(";"));
  });
  it("`null`, nombre et objet ne font pas tomber l'export", () => {
    expect(formelStumm(null)).toBe("");
    expect(formelStumm(-3)).toBe("'-3");
    expect(() => verlaufCsvText([zeile({ grund: { a: 1 }, vorher: null, nachher: 0 })], neun)).not.toThrow();
  });
});

describe("③ le téléchargement porte le BOM — Excel ne lit l'UTF-8 qu'avec lui (R34)", () => {
  it("la règle de la maison le pose sur ce nom de fichier", () => {
    const t = csvMitBom("Verlauf.csv", verlaufCsvText([zeile({ grund: "Einträge geändert" })], neun));
    expect(t.charCodeAt(0)).toBe(0xFEFF);
    expect(t.slice(1).startsWith('"Zeitpunkt"')).toBe(true);
  });
  it("l'écran passe par elle, en text/csv", () => {
    const VUE = readFileSync(new URL("../../modules/verlauf/components/VerlaufView.jsx", import.meta.url), "utf8");
    const bloc = VUE.slice(VUE.indexOf("const csvExport"), VUE.indexOf("if (laedt)"));
    expect(bloc).toContain("const datei = verlaufCsvDatei(verlaufCsvDateiname(");   // P100-03 (rev-verlauf) : la même règle, sortie dans csv.js — aussi strict
    expect(bloc).toContain("downloadText(datei.name, datei.inhalt, datei.typ);");
    expect(verlaufCsvDatei("Verlauf_2026-11-11.csv", "x")).toEqual({ name: "Verlauf_2026-11-11.csv", inhalt: "\uFEFFx", typ: "text/csv;charset=utf-8" });
  });
});

describe("④ la colonne « Grund » se lit même quand le motif n'est pas un texte", () => {
  it("l'écran la remplit par personText, comme l'auteur, l'avant et l'après", () => {
    const VUE = readFileSync(new URL("../../modules/verlauf/components/VerlaufView.jsx", import.meta.url), "utf8");
    expect(VUE).toContain("personText(e.vorher), personText(e.nachher), personText(e.grund),");
  });
});
