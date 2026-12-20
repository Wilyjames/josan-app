// ============================================================
//  OF-1 « Offenbach » (M9, 03.12.2026) — src/modules/ln/lnNummerKern.js : le noyau pur du numéro de LN n'importe RIEN
//  (la fonction Deno d'OF-2 le charge tel quel) ; lnNummer.js en réexporte exactement les mêmes objets (API inchangée).
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import * as KERN from "../lnNummerKern.js";
import * as LN from "../lnNummer.js";
import { LN_MODUS_INFRAGO_BUERO } from "../projektBuero.js";

const QUELLE = readFileSync(new URL("../lnNummerKern.js", import.meta.url), "utf8");
const CODE = QUELLE.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").map((l) => l.replace(/^\s*\/\/.*$/, "")).join("\n");

describe("lnNummerKern.js : zéro import", () => {
  it("aucune instruction import (statique ou dynamique), aucun require, aucun export … from", () => {
    expect(/^\s*import[\s{*"']/m.test(CODE)).toBe(false);
    expect(/\bimport\s*\(/.test(CODE)).toBe(false);
    expect(/\brequire\s*\(/.test(CODE)).toBe(false);
    expect(/\bexport\s[^;]*\bfrom\s*["']/.test(CODE)).toBe(false);
  });
  it("LN_MODUS_BUERO recopié = LN_MODUS_INFRAGO_BUERO de projektBuero.js", () => {
    expect(KERN.LN_MODUS_BUERO).toBe(LN_MODUS_INFRAGO_BUERO);
  });
});

describe("lnNummer.js réexporte le noyau : API inchangée", () => {
  const NAMEN = ["LN_BUCHSTABE_FELD", "LN_NUMMER_FELD", "LN_PROJEKT_FELD", "LN_SCHICHT_FELD", "LN_NUMMER_RPC", "lnNummerFormat", "lnNummerParse", "buchstabeVorschlag",
    "buchstabeGueltig", "lnMailBetreff", "lnNummerNoetig", "lnNummerUebernehmen"];
  it("les mêmes objets, et lnNummerZuteilen / lnNummerZuordnen (journal, 04.12) en plus", () => {
    for (const n of NAMEN) expect(LN[n], n).toBe(KERN[n]);
    expect(typeof LN.lnNummerZuteilen).toBe("function");
    expect(typeof LN.lnNummerZuordnen).toBe("function");
    expect(Object.keys(LN).sort()).toEqual([...NAMEN, "lnNummerZuteilen", "lnNummerZuordnen", "LN_NUMMER_ZUORDNEN_RPC"].sort());
  });
  it("le noyau seul suffit à OF-2 : numéro → objet du mail", () => {
    expect(KERN.lnMailBetreff(KERN.lnNummerFormat("F", 2026, 1))).toBe("[LN F-2026-0001]");
  });
});
