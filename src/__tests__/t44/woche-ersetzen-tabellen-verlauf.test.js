// ============================================================
//  T44 · eventlog (16.11.2026, décision M6 me9p) — woche-ersetzen-tabellen.mjs
//  écrivait sa trace dans le TEXTE de state:eventlog (lesen + eventlogAnhaengen
//  + schreiben). Avec read_from.verlauf = tables, cette trace n'existe pas pour
//  l'app (R6). La trace passe désormais par verlaufAnhaengen
//  (scripts/reparatur/_rahmen.mjs) : profil NOMMÉ (--akteur), essai à blanc
//  (verlaufProbe) AVANT toute écriture, trace posée APRÈS, sinon fichier de
//  secours et rc 1. Le fichier est classé LECTEUR dans eventlog-direkt-garde.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import process from "node:process";
//  La garde est lue comme TEXTE (l'importer rejouerait ses propres bancs ici).
const GARDE = readFileSync(join(process.cwd(), "src/__tests__/eventlog-direkt-garde.test.js"), "utf8");

const WURZEL = process.cwd();
const DATEI = "scripts/dispo/woche-ersetzen-tabellen.mjs";
const text = readFileSync(join(WURZEL, DATEI), "utf8");
//  Le code seul : les commentaires `//` retirés (une ligne qui EXPLIQUE l'ancien geste ne compte pas).
const code = text.split("\n").map((z) => z.replace(/(^|[^:])\/\/.*$/, "$1")).join("\n");

describe("T44 · woche-ersetzen-tabellen : la trace passe par verlaufAnhaengen, jamais par le texte de state:eventlog", () => {
  it("n'importe plus EVENTLOG_KEY ni eventlogAnhaengen, et n'écrit pas la clé du journal", () => {
    expect(code).not.toMatch(/\bEVENTLOG_KEY\b/);
    expect(code).not.toMatch(/\beventlogAnhaengen\b/);
    expect(code.toLowerCase()).not.toMatch(/state:eventlog/);
  });

  it("importe verlaufAnhaengen, verlaufPorte, verlaufProbe, akteurPruefen du cadre, et secoursSchreiben", () => {
    expect(code).toMatch(/import\s*\{[^}]*\bverlaufAnhaengen\b[^}]*\}\s*from\s*["']\.\.\/reparatur\/_rahmen\.mjs["']/);
    for (const n of ["verlaufPorte", "verlaufProbe", "akteurPruefen"]) expect(code).toMatch(new RegExp(`import\\s*\\{[^}]*\\b${n}\\b[^}]*\\}\\s*from\\s*["']\\.\\.\\/reparatur\\/_rahmen\\.mjs["']`));
    expect(code).toMatch(/import\s*\{[^}]*\bsecoursSchreiben\b[^}]*\}\s*from\s*["']\.\.\/lib\/verlaufSecours\.mjs["']/);
  });

  it("ordre : profil nommé, puis essai à blanc de la trace, AVANT la photo et la première écriture ; trace posée APRÈS l'écriture", () => {
    const i = (re) => { const m = code.search(re); expect(m, String(re)).toBeGreaterThan(-1); return m; };
    const akteur = i(/akteurPruefen\(/);
    const probe = i(/verlaufProbe\(/);
    const photo = i(/await anlegen\(welt, photoKey/);
    const rpcSchreiben = i(/await wocheSchreibenRpc\(welt, tag, kompakt/);   // l'écriture du remplacement (pas celle du retour --wiederherstellen)
    const anhaengen = i(/await verlaufAnhaengen\(/);
    expect(akteur).toBeLessThan(probe);
    expect(probe).toBeLessThan(photo);
    expect(photo).toBeLessThan(rpcSchreiben);
    expect(rpcSchreiben).toBeLessThan(anhaengen);
  });

  it("un échec de la trace écrit le fichier de secours et finit en rc 1 (plus de simple « ATTENTION »)", () => {
    expect(code).toMatch(/secoursSchreiben\(\{/);
    expect(code).not.toMatch(/ATTENTION : la trace a échoué/);
    expect(code).toMatch(/spurFehler[\s\S]{0,400}process\.exit\(1\)/);
  });

  it("la trace ne porte aucun nom de personne (B12 : un rôle)", () => {
    const spur = code.slice(code.search(/aktion: "plan_woche_ersetzt"/) - 200, code.search(/aktion: "plan_woche_ersetzt"/) + 900);
    expect(spur).not.toMatch(/Wilfrid/);
  });

  it("classé LECTEUR (avec sa raison) dans eventlog-direkt-garde, pas fermé", () => {
    const leser = GARDE.slice(GARDE.indexOf("export const LESER = {"), GARDE.indexOf("\n};", GARDE.indexOf("export const LESER = {")));
    const geschl = GARDE.slice(GARDE.indexOf("export const GESCHLOSSEN = ["), GARDE.indexOf("];", GARDE.indexOf("export const GESCHLOSSEN = [")));
    const m = leser.match(new RegExp(`"${DATEI.replace(/[.]/g, "\\.")}":\\s*"([^"]+)"`));
    expect(m, "absent de LESER").not.toBeNull();
    expect(m[1].length).toBeGreaterThan(10);
    expect(geschl).not.toContain(DATEI);
  });

  //  Environnement VIDÉ, réseau et sous-processus BLOQUÉS : --anwenden sans --akteur
  //  est refusé, nommé, rc 2, AVANT toute connexion (même avant la référence du .env).
  const HOME = mkdtempSync(join(tmpdir(), "t44-wet-"));
  const lancer = (args) => spawnSync(process.execPath, ["--import", join(WURZEL, "src/__tests__/fixtures/netz-sperre.mjs"), join(WURZEL, DATEI), ...args],
    { cwd: HOME, encoding: "utf8", timeout: 60000, env: { PATH: process.env.PATH, HOME } });
  it.each([
    [["--welt=staging", "--montag=26.10", "--klassor=x.xlsx", "--anwenden"]],
    [["--welt=prod", "--montag=26.10", "--klassor=x.xlsx", "--anwenden", "--akteur=premier-master"]],
  ])("--anwenden sans --akteur=<uuid> valable (%j) : REFUS nommé, rc 2, sans connexion", (args) => {
    const r = lancer(args);
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(2);
    expect(r.stderr).toMatch(/REFUS : --akteur=<uuid> est obligatoire/);
    expect(r.stderr).not.toMatch(/NETZ-SPERRE/);
    //  La porte SQL imprime sa ligne « argv : » au chargement ; rien d'autre ne sort.
    expect(r.stdout).not.toMatch(/Photo|écrite|trace|tables :/);
  });
});
