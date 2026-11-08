// ============================================================
//  GATE SWEEP · W0 — un SEMIS n'est pas un appelant « code ».
//  Lot gate-sweep-w0 (décidé C bq72), 08.11.2026.
//
//  La tolérance W0 d'une porte déclarée sans garde (`ohneWache`) exige un
//  appelant de CODE. Un semis (`saat`, `demoData`, `demoWeltRest`, `global`)
//  n'en est pas un. Le filtre était sensible à la casse : les fichiers
//  `*.demodata.js` passaient pour du code et ouvraient W0 à tort.
//
//  Ce banc prouve, sur un arbre témoin passé par le VRAI balayage :
//   · un appel depuis `*.demodata.js` n'ouvre pas W0 (semis reconnu) ;
//   · un appel depuis un fichier de code ordinaire ouvre W0 (appelant code).
//   · un appel par ALIAS d'import (`import { dokumentAblage as ablage }`,
//     ajout C h3g9) est vu : l'appelant compte pour la porte importée.
//  Mutants : filtre redevenu sensible à la casse → ROUGE ; filtre trop large
//  qui avale un fichier code → ROUGE ; alias d'import ignoré → ROUGE.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { balayen, istSaatDatei, SAAT_SUFFIXE, importAliasVon } from "../../scripts/v10/gardes/gate-sweep.mjs";

const REPO = [
  'import { sSet, seriellesRepository } from "../../lib/storage.js";',
  'import { torWache } from "../../lib/torwache.js";',
  "const _w0Roh = {",
  "  async vomSemisGerufen(a) {",
  '    await sSet("w0:semis", a);',
  "    return a;",
  "  },",
  "  async vomCodeGerufen(a) {",
  '    await sSet("w0:code", a);',
  "    return a;",
  "  },",
  "  async vomAliasGerufen(a) {",
  '    await sSet("w0:alias", a);',
  "    return a;",
  "  },",
  "};",
  'export const w0Repository = seriellesRepository("w0", _w0Roh,',
  '  { wache: torWache("w0", { ohneWache: ["vomSemisGerufen", "vomCodeGerufen", "vomAliasGerufen"] }) });',
  "const _ablageRoh = {",
  "  async unterschreiben(a) {",
  '    await sSet("w0:ablage", a);',
  "    return a;",
  "  },",
  "};",
  'export const w0Ablage = seriellesRepository("w0ablage", _ablageRoh,',
  '  { wache: torWache("w0", { ohneWache: ["unterschreiben"] }) });',
].join("\n");

// Deux appels, chacun SEULEMENT sous un alias d'import : sans lecture de
// l'alias, ces deux portes n'ont aucun appelant code.
const ALIAS = [
  'import {',
  '  w0Repository as W,',
  '  w0Ablage as ablage,',
  '} from "./repository.js";',
  "export async function perAlias() { await W.vomAliasGerufen({ id: 3 }); await ablage.unterschreiben({ id: 4 }); }",
].join("\n");

const SEMIS = [
  'import { w0Repository } from "../../modules/w0/repository.js";',
  "export async function saeen() { await w0Repository.vomSemisGerufen({ id: 1 }); }",
].join("\n");

const CODE = [
  'import { w0Repository } from "./repository.js";',
  "export async function anlegen() { await w0Repository.vomCodeGerufen({ id: 2 }); }",
].join("\n");

let WURZEL;
let TORE;
const wrongActor = (porte) => (TORE.find((t) => t.porte === porte)?.kontrollen || {})["WRONG ACTOR"];

beforeAll(() => {
  WURZEL = mkdtempSync(join(tmpdir(), "w0-saat-"));
  mkdirSync(join(WURZEL, "modules", "w0"), { recursive: true });
  mkdirSync(join(WURZEL, "lib", "demo"), { recursive: true });
  writeFileSync(join(WURZEL, "modules", "w0", "repository.js"), REPO);
  writeFileSync(join(WURZEL, "modules", "w0", "service.js"), CODE);
  writeFileSync(join(WURZEL, "modules", "w0", "alias.js"), ALIAS);
  writeFileSync(join(WURZEL, "lib", "demo", "temoin.demodata.js"), SEMIS);
  TORE = balayen(WURZEL);
});
afterAll(() => { if (WURZEL) rmSync(WURZEL, { recursive: true, force: true }); });

describe("GATE SWEEP · W0 · le filtre des semis", () => {
  it("un fichier *.demodata.js est reconnu comme semis : il n'ouvre pas W0", () => {
    const k = wrongActor("w0Repository.vomSemisGerufen");
    expect(k, "la porte témoin doit être balayée").toBeTruthy();
    expect(k.grund, "un semis en minuscules compté comme appelant code").not.toBe("W0");
    expect(k.stand).toBe("rot");
  });

  it("un fichier de code ordinaire reste compté comme appelant code : W0", () => {
    const k = wrongActor("w0Repository.vomCodeGerufen");
    expect(k, "la porte témoin doit être balayée").toBeTruthy();
    expect(k.grund, "un appelant code avalé par le filtre des semis").toBe("W0");
  });

  it("un appel par alias d'import d'une porte en …Repository est vu : W0", () => {
    const k = wrongActor("w0Repository.vomAliasGerufen");
    expect(k, "la porte témoin doit être balayée").toBeTruthy();
    expect(k.grund, "l'appelant sous alias `W` n'a pas été vu").toBe("W0");
  });

  it("un appel par alias d'import d'un magasin nommé (type dokumentAblage) est vu : W0", () => {
    const k = wrongActor("w0Ablage.unterschreiben");
    expect(k, "la porte témoin doit être balayée").toBeTruthy();
    expect(k.grund, "l'appelant sous alias `ablage` n'a pas été vu").toBe("W0");
  });

  it("l'alias d'une fonction ordinaire ne fabrique aucun appelant", () => {
    const text = 'import { uid as zufallsId, dokumentAblage as ablage } from "x";\nimport { aRepository as A } from "y";';
    expect([...importAliasVon(text, new Set(["dokumentAblage"]))])
      .toEqual([["ablage", "dokumentAblage"], ["A", "aRepository"]]);
  });

  it("la liste des semis est FERMÉE : quatre suffixes nommés, sans joker", () => {
    expect([...SAAT_SUFFIXE]).toEqual(["saat", "demoData", "demoWeltRest", "global"]);
    for (const s of SAAT_SUFFIXE) expect(s).toMatch(/^[A-Za-z]+$/);
  });

  it("variantes de casse reconnues, code ordinaire refusé", () => {
    for (const f of ["src/lib/demoData.js", "src/lib/demo/qualitaet.demodata.js",
      "src/lib/DEMODATA.js", "src/modules/einsatzsteuerung/saat.js", "src/modules/demo/global.js",
      "src/lib/demoWeltRest.js", "src/lib/demoweltrest.js"]) expect(istSaatDatei(f), f).toBe(true);
    for (const f of ["src/modules/w0/service.js", "src/modules/todo/repository.js",
      "src/lib/demo/index.js", "src/lib/demoData.jsx", "src/lib/demoDataHelfer.js",
      "src/modules/saat/repository.js"]) expect(istSaatDatei(f), f).toBe(false);
  });

  it("dans l'arbre réel, les semis reconnus sont EXACTEMENT ceux d'avant plus leurs variantes de casse", () => {
    const src = fileURLToPath(new URL("..", import.meta.url));
    const alle = [];
    const lauf = (d) => { for (const n of readdirSync(d)) {
      if (n === "node_modules") continue;
      const p = join(d, n);
      if (statSync(p).isDirectory()) lauf(p); else if (n.endsWith(".js")) alle.push(relative(src, p).split(sep).join("/"));
    } };
    lauf(src);
    const alt = /(saat|demoData|demoWeltRest|global)\.js$/;
    const faltung = new RegExp("(" + SAAT_SUFFIXE.map((s) => s.toLowerCase()).join("|") + ")\\.js$");
    const erkannt = alle.filter(istSaatDatei);
    // Tout fichier reconnu l'était avant, ou ne diffère d'un nom d'avant que par la casse.
    for (const f of erkannt) expect(alt.test(f) || faltung.test(f.toLowerCase()), f).toBe(true);
    // Tout fichier reconnu avant l'est encore.
    for (const f of alle.filter((x) => alt.test(x))) expect(istSaatDatei(f), f).toBe(true);
    // Les semis de démonstration en minuscules sont bien là, et reconnus.
    expect(erkannt.filter((f) => f.endsWith(".demodata.js")).length).toBeGreaterThan(0);
    // Aucun fichier de porte (repository/tor) n'est avalé.
    expect(erkannt.filter((f) => /(repository|Repository|Tor|tor)\.js$/.test(f))).toEqual([]);
  });
});
