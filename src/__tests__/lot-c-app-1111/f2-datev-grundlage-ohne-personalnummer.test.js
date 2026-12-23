// F2 (lot K) — la porte DATEV « Lohn-Grundlage » d'App.jsx laissait partir une ligne sans
// Personalnummer sans rien dire. Attendu : la même question qu'au Lohn-Monat et au Büro
// (« Datei trotzdem erstellen »), avec la liste des personnes ; « non » = aucun fichier.
import { describe, it, expect } from "vitest";
import { block, ausfuehren } from "./_app.js";
import { datevZeilenOhnePnr, datevOhnePnrFragen } from "../../modules/lohn/datevOhnePnr.js";
import { lohnKartePrueflinge } from "../../modules/lohn/lohnGruppeMaId.js";   // n°1029 : le bloc datev l'appelle (App.jsx l.16524) ; la vraie fonction, sous AUS = Object.keys(rows)

const code = block("const datev=async()=>{", 'downloadText(lohnDateiname("DATEV_Lohn","grundlage",mk)');

// monde inventé : deux lignes du fichier, l'une sans numéro
const MIT = { personalnr: "101", name: "Person Eins", lohnart: 1000, betrag: 900 };
const OHNE = { personalnr: "", name: "Person Zwei", lohnart: 1000, betrag: 450.5 };

async function datev({ zeilen, antwort }) {
  const fragen = []; const dateien = []; const toasts = [];
  const fn = ausfuehren(`${code}\nreturn datev;`, {
    darfExport: true, rows: { "Person Eins": {}, "Person Zwei": {} }, sd: {}, einheit: { res: { marke: "res" } }, mk: "2026-11",
    tt: (x) => x, toast: (t, a) => { toasts.push([t, a]); }, oeffneZiel: () => {},
    lohnKartePrueflinge, datevPnrPruefliste: () => [], datevPnrVerweigern: () => { throw new Error("Prüfliste vide : pas de refus"); },
    frage: async (f) => { fragen.push(f); return antwort; },
    grundlageFragen: async () => ({}),   // A6 23.12. : la question « noch nicht freigegeben » a son banc (a6-grundlage-freigabe-1223) ; ici, toutes freigegeben
    vermerkFuerExport: async () => "v", datevGrundlageZeilen: (res) => (res && res.marke === "res" ? zeilen : []),
    datevGrundlageCsv: () => "CSV", datevZeilenOhnePnr, datevOhnePnrFragen,
    downloadText: (name, text) => dateien.push([name, text]), lohnDateiname: (a, b, c) => `${a}_${b}_${c}.csv`,
  });
  await fn();
  return { fragen, dateien, toasts };
}

describe("LOT C · F2 — le DATEV « Lohn-Grundlage » nomme les lignes sans Personalnummer avant de partir", () => {
  it("une ligne sans numéro → la question, avec la personne ; « non » → aucun fichier", async () => {
    const { fragen, dateien } = await datev({ zeilen: [MIT, OHNE], antwort: false });
    expect(fragen).toHaveLength(1);
    expect(fragen[0].titel).toBe("DATEV-Export — Zeilen ohne Personalnummer");
    expect(fragen[0].okLabel).toBe("Datei trotzdem erstellen");
    expect(fragen[0].details).toBe("Person Zwei — 1 Zeile, 450,50 €");
    expect(dateien).toEqual([]);
  });
  it("« Datei trotzdem erstellen » → le fichier sort, inchangé", async () => {
    const { fragen, dateien, toasts } = await datev({ zeilen: [MIT, OHNE], antwort: true });
    expect(fragen).toHaveLength(1);
    expect(dateien).toEqual([["DATEV_Lohn_grundlage_2026-11.csv", "CSV"]]);
    expect(toasts).toEqual([["DATEV-Export erstellt", undefined]]);
  });
  it("toutes les lignes ont leur numéro → aucune question, le fichier sort (inchangé)", async () => {
    const { fragen, dateien } = await datev({ zeilen: [MIT], antwort: false });
    expect(fragen).toEqual([]);
    expect(dateien).toHaveLength(1);
  });
});
