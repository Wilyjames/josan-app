// T36 · W1 (train 37, M3.app37) — SpeicherView sort d'App.jsx À COMPORTEMENT ÉGAL, preuve 1/2 : le TEXTE.
// La fonction est octet pour octet celle d'App.jsx @ee18deeb2c (l.14839–14976), et chacun de ses noms libres se résout
// vers la MÊME source (même fichier, même export). Neutre avant le déplacement (lit App.jsx), vert après (lit le module).
// T36_FIXTURE=schreiben réécrit la fixture — à ne faire QUE sur la base, jamais après le déplacement.
import { describe, it, expect } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import process from "node:process";
import { analyse, APP_DATEI } from "./_analyse.js";
import { MODB1208_SPEICHER_TEXT } from "./_1208-speicher.js";   // rot-n 11.12 : B06/B07 (1d17790896) ramenés à leur forme d'avant, delta nommé

const MODUL = "src/modules/dateien/SpeicherView.jsx";
const FIX = new URL("./fixtures/speicher-e1.json", import.meta.url);
const a = analyse("SpeicherView", MODUL, [], MODB1208_SPEICHER_TEXT);
if (process.env.T36_FIXTURE === "schreiben") writeFileSync(FIX, JSON.stringify({ sha: a.sha, zeilen: a.text.split("\n").length, aufloesung: a.aufloesung }, null, 1) + "\n");
const soll = JSON.parse(readFileSync(FIX, "utf8"));

describe("T36 · E1 — SpeicherView : même texte, mêmes sources", () => {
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
      const decl = new RegExp(`(^|[;}\\s])(export )?(async )?(function ${n}\\(|const ${n}=)`, "m");
      expect(decl.test(app), n).toBe(true);   // la déclaration reste dans App.jsx
      if (a.datei !== "src/legacy/App.jsx") expect(new RegExp(`export \\{[^}]*\\b${n}\\b[^}]*\\}`).test(app), n).toBe(true);   // et elle est exportée
    }
  });
});
