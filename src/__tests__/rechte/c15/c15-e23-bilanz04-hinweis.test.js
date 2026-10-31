// ============================================================================
//  B-07 · K1E-03 · C15 · TÜR E23 (Befund 38-11) — Wochenbilanz-Block 04 sagt
//  „Keine Berechtigung", statt leer zu bleiben. Schalter read_from["c15:e23"],
//  Standard AUS.
// ============================================================================
//  ① AUS (Standard): für jedes Profil, mit und ohne Rechte-Tabelle, zeigt
//    Block 04 die Tabelle wie heute ; App.jsx rendert FuelSec unverändert ;
//  ② EIN: ein Profil mit Block 04, dem das Lese-Recht genommen wurde, liest den
//    Hinweis ; mit Recht (oder ohne geladene Tabelle: Saat) die Tabelle ;
//    ein Profil ohne Block 04 bleibt unberührt ;
//  ③ der Schalter kommt aus read_from (app_config), Standard AUS.
// ============================================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { DROLE_ORDER, bilanzAbschnitte } from "../../../lib/roles.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "../../../lib/rechteSpeicher.js";
import * as K from "../../../lib/bilanzKraftstoff.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

const APP = fs.readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
const PROFILE = ["master", ...DROLE_ORDER];
const MIT_04 = PROFILE.filter((d) => bilanzAbschnitte(d).includes("04"));

afterEach(() => { try { setRechteZeilen(null); } catch { /* ohne Tabelle */ } _readFromFuerBank(null); });

/** Eine Rechte-Tabelle wie die Saat, nur `ohne` verliert die Kraftstoff-Lesung. */
const tabelleOhne = (ohne, nurDiesesRecht = null) => {
  const zeilen = [];
  for (const d of PROFILE) {
    const rolle = DROLE_ZU_ROLLE[d];
    for (const nr of bilanzAbschnitte(d)) zeilen.push({ rolle, permission: "lesen.bilanz." + nr });
    if (d !== ohne) zeilen.push({ rolle, permission: "kraftstoff.daten_lesen" });
    else if (nurDiesesRecht) zeilen.push({ rolle, permission: nurDiesesRecht });
  }
  return zeilen;
};

describe("C15 · E23 · Voraussetzungen", () => {
  it("Block 04 haben mindestens Statistiker und Fuhrpark (C6 a) — sonst prüft die Bank nichts", () => {
    expect(MIT_04).toEqual(expect.arrayContaining(["statistiker", "fuhrpark"]));
  });
});

describe("C15 · E23 · ① Schalter AUS = heute", () => {
  it("ohne Rechte-Tabelle: kein Profil bekommt den Hinweis", () => {
    for (const d of PROFILE) expect(K.bilanz04OhneBerechtigung(d, false), d).toBe(false);
  });
  it("auch wenn einem Profil das Recht genommen ist: AUS zeigt die Tabelle wie heute", () => {
    setRechteZeilen(tabelleOhne("statistiker"));
    expect(K.bilanz04OhneBerechtigung("statistiker", false)).toBe(false);
  });
  it("Standard ist AUS: ohne app_config (kein read_from) gilt der Schalter als aus", () => {
    expect(K.C15_E23_SCHALTER).toBe("c15:e23");
    setRechteZeilen(tabelleOhne("statistiker"));
    expect(K.bilanz04OhneBerechtigung("statistiker")).toBe(false);
  });
  it("App.jsx: bei AUS rendert Block 04 dieselbe FuelSec wie vorher (Aufruf wörtlich)", () => {
    expect(APP).toContain('showSec("04")&&(bilanz04OhneBerechtigung(drole)?');
    expect(APP).toContain(':<FuelSec week={week} sd={sd} anfragen={anfragen}/>)}');
  });
});

describe("C15 · E23 · ② Schalter EIN", () => {
  it("Statistiker ohne Kraftstoff-Lesung: der Hinweis ; die anderen mit Block 04: die Tabelle", () => {
    setRechteZeilen(tabelleOhne("statistiker"));
    expect(K.bilanz04OhneBerechtigung("statistiker", true)).toBe(true);
    for (const d of MIT_04.filter((x) => x !== "statistiker")) expect(K.bilanz04OhneBerechtigung(d, true), d).toBe(false);
  });
  it("ohne geladene Rechte-Tabelle gilt die Saat (alle Dispo-Profile lesen): kein Hinweis", () => {
    for (const d of MIT_04) expect(K.bilanz04OhneBerechtigung(d, true), d).toBe(false);
  });
  it("ein Profil ohne Block 04 bleibt unberührt, auch ohne Recht", () => {
    const ohne04 = PROFILE.find((d) => !bilanzAbschnitte(d).includes("04"));
    expect(ohne04).toBeTruthy();
    setRechteZeilen(tabelleOhne(ohne04));
    expect(K.bilanz04OhneBerechtigung(ohne04, true)).toBe(false);
  });
  it("App.jsx: der Hinweis steht im selben Abschnitt 04 („AUTO · KRAFTSTOFF“), mit vorhandenen Bausteinen", () => {
    expect(APP).toContain('<Sec n="04" t="AUTO · KRAFTSTOFF"><Empty>{tt(BILANZ04_HINWEIS)}</Empty></Sec>');
    expect(K.BILANZ04_HINWEIS).toMatch(/^Keine Berechtigung/);
  });
});

describe("C15 · E23 · ③ der Schalter (read_from, app_config)", () => {
  it("read_from[\"c15:e23\"] = \"an\" schaltet EIN ; fehlt der Wert oder steht etwas anderes, ist er AUS", () => {
    setRechteZeilen(tabelleOhne("statistiker"));
    _readFromFuerBank({ "c15:e23": "an" });
    expect(K.bilanz04OhneBerechtigung("statistiker")).toBe(true);
    _readFromFuerBank({ "c15:e23": "aus" });
    expect(K.bilanz04OhneBerechtigung("statistiker")).toBe(false);
    _readFromFuerBank({ "c15:e23": true });
    expect(K.bilanz04OhneBerechtigung("statistiker")).toBe(false);
    _readFromFuerBank(null);
    expect(K.bilanz04OhneBerechtigung("statistiker")).toBe(false);
  });
  it("jedes der drei Server-Leserechte genügt: mit kraftstoff.bearbeiten oder lohn.betraege_lesen kein Hinweis", () => {
    for (const r of ["kraftstoff.bearbeiten", "lohn.betraege_lesen"]) {
      setRechteZeilen(tabelleOhne("statistiker", r));
      expect(K.bilanz04OhneBerechtigung("statistiker", true), r).toBe(false);
    }
  });
  it("kein versteckter Zwang im Modul (globalThis-Hintertür, fester Rollenname)", () => {
    const quelle = fs.readFileSync(path.join(process.cwd(), "src", "lib", "bilanzKraftstoff.js"), "utf8");
    expect(quelle).not.toMatch(/globalThis/);
    expect(quelle).not.toMatch(/["'](statistiker|fuhrpark)["']/);
  });
});
