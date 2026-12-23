// T36 · MaPlan · E1 (12.11.2026, M2.u-app1-a) — MaPlan sort d'App.jsx À COMPORTEMENT ÉGAL, preuve 1/2 : le TEXTE.
// La fonction est octet pour octet celle d'App.jsx @81a1752953 (base : T36 Stammdaten @81cd443fc7 + m3t2), et chacun
// de ses noms libres se résout vers la MÊME source (même fichier, même export).
// Neutre avant le déplacement (lit App.jsx), il doit rester vert après (lit src/modules/ma/MaPlan.jsx).
// T36_FIXTURE=schreiben réécrit la fixture — à ne faire QUE sur la base, jamais après le déplacement.
import { describe, it, expect } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import process from "node:process";
import { analyse, APP_DATEI } from "./_analyse.js";
import { MA_TELEFON_MAPLAN_TEXT } from "./_ma-telefon-1223-maplan.js"; import { MA3_MAPLAN_TEXT } from "./_ma3-1223-maplan.js"; import { MA1_MAPLAN_TEXT } from "./_ma1-1223-maplan.js"; import { I157_MAPLAN_TEXT } from "./_i157-maplan.js"; import { G2_MAPLAN_TEXT } from "./_g2-maplan.js"; import { P18_MAPLAN_TEXT } from "./_p18-maplan.js"; import { J1_MAPLAN_TEXT } from "./_j1-maplan.js"; import { H1115_MAPLAN_TEXT } from "./_h1115-maplan.js"; import { NOMS1_MAPLAN_TEXT } from "./_noms1-maplan.js"; import { ZED1118_MAPLAN_TEXT } from "./_zed1118-maplan.js"; import { NUIT1121_MAPLAN_TEXT } from "./_nuit1121-maplan.js"; import { noms4Rueck } from "./_noms4-rueck.js"; import { N72_MAPLAN_TEXT } from "./_n72-maplan.js"; import { N97_MAPLAN_TEXT } from "./_n97-maplan.js"; import { N198_MAPLAN_TEXT } from "./_n198-maplan.js"; import { N148_MAPLAN_TEXT } from "./_n148-maplan.js"; import { P75_MAPLAN_TEXT } from "./_p75-maplan.js"; import { ICS1122_MAPLAN_TEXT } from "./_ics1122-maplan.js"; import { IST1130_MAPLAN_TEXT } from "./_ist1130-maplan.js"; import { AUDITA1_MAPLAN_TEXT } from "./_audita1-maplan.js"; import { DIGITAL1208_MAPLAN_TEXT, LOHN1208_MAPLAN_TEXT } from "./_1208-maplan.js"; import { ULTRA1214_MAPLAN_TEXT } from "./_ultra1214-maplan.js";   // M3.css 18.11 : ui:ze_team_desktop (import + attribut), delta nommé   // HOTFIX 15.11 : marque « corrigé » retirée, delta nommé (t36/_h1115-maplan.js) · J1 (t41) gardé — combinaison des deux côtés, ASM-41-42   // P18 (ordre M4 16:54Z) : les 4 lignes posées après le déplacement, ramenées à leur forme d'avant

const MODUL = "src/modules/ma/MaPlan.jsx";
const FIX = new URL("./fixtures/maplan-e1.json", import.meta.url);
const a = analyse("MaPlan", MODUL, [], [...MA3_MAPLAN_TEXT, ...MA1_MAPLAN_TEXT, ...MA_TELEFON_MAPLAN_TEXT, ...I157_MAPLAN_TEXT, ...ULTRA1214_MAPLAN_TEXT, ...DIGITAL1208_MAPLAN_TEXT, ...LOHN1208_MAPLAN_TEXT, ...G2_MAPLAN_TEXT, ...noms4Rueck(MODUL, "6e64e5631b2"), ...P18_MAPLAN_TEXT, ...J1_MAPLAN_TEXT, ...H1115_MAPLAN_TEXT, ...NOMS1_MAPLAN_TEXT, ...ZED1118_MAPLAN_TEXT, ...NUIT1121_MAPLAN_TEXT, ...N198_MAPLAN_TEXT, ...N97_MAPLAN_TEXT, ...N72_MAPLAN_TEXT, ...N148_MAPLAN_TEXT, ...P75_MAPLAN_TEXT, ...AUDITA1_MAPLAN_TEXT, ...ICS1122_MAPLAN_TEXT, ...IST1130_MAPLAN_TEXT]);   // P18 : fixture d'avant gardée, delta P18 nommé (t36/_p18-maplan.js) · MA-3 23.12 : les noms se lisent à la tête d'avant ma ligne (rev), ramenée d'abord par MA3_MAPLAN_TEXT
if (process.env.T36_FIXTURE === "schreiben") writeFileSync(FIX, JSON.stringify({ sha: a.sha, zeilen: a.text.split("\n").length, aufloesung: a.aufloesung }, null, 1) + "\n");
const soll = JSON.parse(readFileSync(FIX, "utf8"));

describe("T36 · E1 — MaPlan : même texte, mêmes sources", () => {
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
