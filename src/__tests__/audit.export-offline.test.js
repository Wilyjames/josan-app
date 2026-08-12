// ============================================================
//  AUDIT — EXPORTS premium (gabarit unique) et MODE HORS-LIGNE (PWA).
//
//  Wortlaut : « tous les export de l'app doivent être retravaillés de façon
//  très premium … un gabarit premium unique (logo, typographie, en-têtes/pieds
//  de page) réutilisé partout = cohérence totale » · « mode hors-ligne (PWA) —
//  les chantiers ferroviaires sont souvent en zone blanche ; consulter le
//  planning et préparer les Anfragen sans réseau ».
//
//  Ce qui compte ici :
//   · un export qui part chez le Steuerberater doit être LISIBLE par sa
//     machine — un séparateur ou une virgule décimale de travers, et le
//     fichier est refusé sans qu'on sache pourquoi ;
//   · hors ligne, l'app doit montrer le DERNIER état connu plutôt qu'un écran
//     vide : sur un chantier en zone blanche, un planning vide se lit comme
//     « je n'ai rien à faire aujourd'hui ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../lib/storage.js";
import {
  exEuro, exZahl, exStundenDez, exStundenHM, exDatum, dateiName, rgb,
} from "../lib/export/brand.js";
import { datevDatum, datevBetrag, csvFeld } from "../lib/export/datev.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ============================================================
//  A) LE GABARIT — mêmes règles de format dans TOUS les exports
// ============================================================
describe("A) gabarit d'export : un seul jeu de règles", () => {
  it("① les montants suivent la convention allemande, partout pareil", () => {
    expect(exEuro(1234.5)).toMatch(/1\.234,50/);
    expect(exEuro(0)).toMatch(/0,00/);
    expect(exEuro(-12.3)).toMatch(/12,30/);
  });

  it("② une valeur absente ne devient jamais « NaN » dans un document", () => {
    for (const v of [null, undefined, "", "abc", NaN]) {
      expect(String(exEuro(v)), `exEuro(${String(v)})`).not.toMatch(/NaN/);
      expect(String(exZahl(v)), `exZahl(${String(v)})`).not.toMatch(/NaN/);
    }
  });

  it("③ les heures s'écrivent des DEUX façons — décimale pour calculer, h:min pour lire", () => {
    expect(exStundenDez(450)).toMatch(/7,50/);   // 7,5 h
    expect(exStundenHM(450)).toBe("7:30");
    expect(exStundenHM(0)).toBe("0:00");
    expect(exStundenHM(65)).toBe("1:05");
  });

  it("④ une date illisible ne casse pas le document", () => {
    expect(exDatum(new Date("2026-07-24"))).toMatch(/24\.07\.2026|24\.07\.26/);
    expect(String(exDatum("bidon"))).not.toMatch(/Invalid/);
    expect(String(exDatum(null))).not.toMatch(/Invalid/);
  });

  it("⑤ le nom de fichier identifie le domaine, la date et l'extension", () => {
    const n = dateiName("Lohn", "csv");
    expect(n).toMatch(/\.csv$/);
    expect(n.toLowerCase()).toContain("lohn");
    expect(n, "kein Leerzeichen — sonst Ärger beim Mailversand").not.toMatch(/\s/);
    expect(dateiName("Lohn", "pdf", "2026-07")).toContain("2026-07");
  });

  it("⑥ une couleur illisible ne produit jamais de NaN dans un PDF", () => {
    expect(rgb("#31598A")).toEqual([49, 89, 138]);
    expect(rgb("31598A"), "mit oder ohne # — dasselbe").toEqual([49, 89, 138]);
    // Sans garde-fou : [NaN, NaN, NaN] → Dokument kaputt, genau beim Versand.
    for (const falsch of ["quatsch", "", null, undefined, "#12"]) {
      const c = rgb(falsch);
      expect(c.every((x) => Number.isFinite(x)), `rgb(${String(falsch)})`).toBe(true);
    }
  });
});

// ============================================================
//  B) DATEV — le fichier que lit la machine du Steuerberater
// ============================================================
describe("B) DATEV : lisible par la comptabilité, sans retouche", () => {
  it("⑦ la date est au format attendu, pas au format d'affichage", () => {
    expect(datevDatum(new Date("2026-07-24"))).toMatch(/^\d{4}$|^\d{6,8}$/);
  });

  it("⑧ le montant utilise la virgule décimale et aucun séparateur de milliers", () => {
    const b = datevBetrag(1234.5);
    expect(b, "ein Tausenderpunkt macht die Datei unlesbar").not.toMatch(/\./);
    expect(b).toMatch(/1234,50/);
  });

  it("⑨ un point-virgule ou un guillemet dans un nom ne casse pas la colonne", () => {
    expect(csvFeld('Muster;Anna')).toMatch(/"/);
    expect(csvFeld('Sie sagte "ja"')).toMatch(/""/);
    expect(csvFeld("Anna"), "ohne Sonderzeichen keine unnötigen Anführungszeichen").toBe("Anna");
  });

  it("⑩ un champ vide reste une colonne vide — jamais « undefined »", () => {
    for (const v of [null, undefined, ""])
      expect(String(csvFeld(v))).not.toMatch(/undefined|null/);
  });
});

// ============================================================
//  C) HORS LIGNE — le dernier état connu vaut mieux qu'un écran vide
// ============================================================
describe("C) hors ligne : l'app garde ce qu'elle a déjà vu", () => {
  const echterSpeicher = globalThis.localStorage;
  afterEach(() => {
    globalThis.localStorage = echterSpeicher;
    if (typeof window !== "undefined") delete window.storage;
    setDemo(true);
  });

  it("⑪ une lecture réussie laisse une copie locale", async () => {
    const laden = {};
    globalThis.localStorage = {
      getItem: (k) => (k in laden ? laden[k] : null),
      setItem: (k, v) => { laden[k] = v; },
      removeItem: (k) => { delete laden[k]; },
    };
    setDemo(false);
    globalThis.window = globalThis.window || {};
    window.storage = {
      get: async () => ({ value: JSON.stringify({ tage: 5 }) }),
      set: async () => {},
    };
    // réimport frais (n°98 : le mode d'équipe se redemande, il n'est plus figé)
    const { sGet: frischerGet } = await import("../lib/storage.js?spiegel1");
    const wert = await frischerGet("state:test", null);
    expect(wert).toEqual({ tage: 5 });
    expect(laden["spiegel:state:test"], "der zuletzt gesehene Stand muss lokal liegen").toBeTruthy();
  });

  it("⑫ réseau coupé → on relit la copie plutôt que d'afficher du vide", async () => {
    const laden = { "spiegel:state:test": JSON.stringify({ tage: 5 }) };
    globalThis.localStorage = {
      getItem: (k) => (k in laden ? laden[k] : null),
      setItem: (k, v) => { laden[k] = v; },
      removeItem: (k) => { delete laden[k]; },
    };
    setDemo(false);
    globalThis.window = globalThis.window || {};
    window.storage = {
      get: async () => { throw new Error("offline"); },
      set: async () => { throw new Error("offline"); },
    };
    const { sGet: frischerGet } = await import("../lib/storage.js?spiegel2");
    const wert = await frischerGet("state:test", null);
    expect(wert, "ein leerer Plan liest sich wie „heute nichts zu tun“").toEqual({ tage: 5 });
  });

  it("⑬ les pièces jointes ne remplissent PAS la copie locale (quota)", async () => {
    const laden = {};
    globalThis.localStorage = {
      getItem: (k) => (k in laden ? laden[k] : null),
      setItem: (k, v) => { laden[k] = v; },
      removeItem: (k) => { delete laden[k]; },
    };
    setDemo(false);
    globalThis.window = globalThis.window || {};
    window.storage = { get: async () => ({ value: JSON.stringify("x".repeat(50)) }), set: async () => {} };
    const { sGet: frischerGet } = await import("../lib/storage.js?spiegel3");
    await frischerGet("file:gross", null);
    await frischerGet("foto:gross", null);
    expect(laden["spiegel:file:gross"], "Binärdateien gehören nicht in den 5-MB-Spiegel").toBeUndefined();
    expect(laden["spiegel:foto:gross"]).toBeUndefined();
  });

  it("⑭ en mode démo, rien ne fuit dans le stockage local", async () => {
    let geschrieben = 0;
    globalThis.localStorage = {
      getItem: () => null, setItem: () => { geschrieben++; }, removeItem: () => {},
    };
    setDemo(true);
    await sSet("state:demo", { a: 1 });
    expect(await sGet("state:demo", null)).toEqual({ a: 1 });
    expect(geschrieben, "der Demo-Modus arbeitet ausschließlich im Speicher").toBe(0);
  });
});
