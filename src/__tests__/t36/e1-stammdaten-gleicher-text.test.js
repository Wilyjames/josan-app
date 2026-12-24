// T36 · E1 (12.11.2026, A.u-app1) — Stammdaten sort d'App.jsx À COMPORTEMENT ÉGAL, preuve 1/2 : le TEXTE.
// La fonction est octet pour octet celle d'App.jsx @d819f17877 (base T36 : 33a + perf-stamm + u-app3-b + zero-rouge
// + congés + m2/fix-conges), et chacun de ses noms libres se résout vers la MÊME source (même fichier, même export).
// Neutre avant le déplacement (lit App.jsx), il doit rester vert après (lit src/modules/stammdaten/StammdatenSchirm.jsx).
// T36_FIXTURE=schreiben réécrit la fixture — à ne faire QUE sur la base, jamais après le déplacement.
import { WAS_FEHLT_1223_STAMM_TEXT } from "./_1223-was-fehlt-stamm.js";   // C2-EINSTELLEN 8 (AUS)
import { describe, it, expect } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import process from "node:process";
import { MA3_STAMM } from "../_ma3-nicht-gelesen-1223.js"; import { analyse, APP_DATEI } from "./_analyse.js"; import { A3_1223_STAMM_TEXT } from "./_a3-1223-stamm.js"; import { C4_NULL_1223_STAMM_TEXT } from "./_c4-null-1223-stamm.js"; import { P6_MAIL_1223_STAMM_TEXT } from "./_1223-p6-mail-stamm.js"; import { DESIGN_STAMM_5_TEXT } from "./_design-stamm-5.js"; import { G2_STAMM_TEXT } from "./_g2-stamm.js"; import { noms4Rueck } from "./_noms4-rueck.js"; import { KONTO_GROS1_1208_STAMM_TEXT, nomsDerRueckgabe } from "./_1208-stamm.js"; import { KONTEN_HOTFIX_1213_STAMM_TEXT } from "./_1213-konten-stamm.js"; import { ROLLEN16_STAMM_TEXT } from "./_1223-rollen16-stamm.js"; import { MA_ANLAGE_1218_STAMM_TEXT } from "./_1218-ma-anlage-stamm.js";   /* 18.12 PRIORITÄT 1 : stammdaten:ma_anlage_1218 (AUS) */   /* Z1 HOTFIX 5 (13.12) */   // NOMS-4 : lignes du prénom ramenées par l'historique

import { ZUG25_STAMM_TEXT } from "./_zug25-stamm.js";
const MODUL = "src/modules/stammdaten/StammdatenSchirm.jsx";
const FIX = new URL("./fixtures/stammdaten-e1.json", import.meta.url);
// Décision A (12.11 09:54Z) : rechtUmschalten et rechteStandard restent dans App.jsx l.18485–18493 (le drehbuch les cite).
const ERSATZ = [{ aufruf: "  const {rechtUmschalten,rechteStandard}=rechteGesten(", von: 18485, bis: 18493 }];
const a = analyse("Stammdaten", MODUL, ERSATZ, [...ZUG25_STAMM_TEXT, ...MA3_STAMM, ...C4_NULL_1223_STAMM_TEXT, ...ROLLEN16_STAMM_TEXT, ...WAS_FEHLT_1223_STAMM_TEXT, ...A3_1223_STAMM_TEXT, ...P6_MAIL_1223_STAMM_TEXT, ...MA_ANLAGE_1218_STAMM_TEXT, ...KONTEN_HOTFIX_1213_STAMM_TEXT, ...KONTO_GROS1_1208_STAMM_TEXT, ...nomsDerRueckgabe(MODUL), ...G2_STAMM_TEXT, ...noms4Rueck(MODUL), ...DESIGN_STAMM_5_TEXT]);   // rot-j 10.12 : les correctifs du 08.12 (t36/_1208-stamm.js) défaits en premier   // design-stamm-5 : les 5 corrections voulues, ramenées à leur forme d'avant (t36/_design-stamm-5.js)
if (process.env.T36_FIXTURE === "schreiben") writeFileSync(FIX, JSON.stringify({ sha: a.sha, zeilen: a.text.split("\n").length, aufloesung: a.aufloesung }, null, 1) + "\n");
const soll = JSON.parse(readFileSync(FIX, "utf8"));

describe("T36 · E1 — Stammdaten : même texte, mêmes sources", () => {
  it("le texte de la fonction est identique, octet pour octet", () => {
    expect(a.text.split("\n").length).toBe(soll.zeilen);
    expect(a.sha).toBe(soll.sha);
  });
  it("chaque nom libre se résout vers la même source", () => {
    expect(a.aufloesung).toEqual(soll.aufloesung);
  });
  it("chaque nom tiré d'App.jsx y existe toujours au niveau du programme (exporté si l'écran n'y vit plus)", () => {
    const app = readFileSync(APP_DATEI, "utf8");
    const ausApp = Object.entries(a.aufloesung).filter(([, z]) => z.startsWith("src/legacy/App.jsx#")).map(([n]) => n);
    expect(ausApp.length).toBeGreaterThan(0);
    for (const n of ausApp) {
      const re = a.datei === "src/legacy/App.jsx"
        ? new RegExp(`(^|[;}\\s])(export )?(async )?(function ${n}\\(|const ${n}=)`, "m")
        : new RegExp(`export \\{[^}]*\\b${n}\\b[^}]*\\}`);   // après : exporté par la liste de la l.6933, déclaration intacte
      expect(re.test(app), n).toBe(true);
    }
  });
});
