// ============================================================
//  05.11.2026 · lot L1 — UNE PORTE QUI ÉCRIT DERRIÈRE UNE FAÇADE ÉCRIT.
//
//  BANC DE SOURCE (il lit un témoin écrit ici, il n'ouvre aucun écran).
//
//  Constat S1 : 21 portes rangées « lecture » par le balayage écrivaient au
//  banc (231 cellules FAIL). Leur écriture vivait derrière une façade que la
//  mesure ne traversait pas :
//   · `backends[x()].m(…)` dont l'implémentation écrit par `this._aide(…)` ;
//   · `autreRepository.m(…)` d'un AUTRE fichier (koordinationRepository) ;
//   · le magasin de démonstration (`demoPush.set(…)`) d'un backend rangé ;
//   · une signature sur deux lignes, dont l'accolade de défaut fermait la
//     méthode après sa première ligne : le corps entier était invisible.
//
//  La règle mesurée : une porte (non déclarée `nurLesen`) dont le corps
//  PROPRE appelle une unité qui écrit — directement ou de proche en proche,
//  dans son fichier ou chez un autre magasin — ÉCRIT. Une vraie lecture qui
//  n'atteint aucune écriture reste une lecture.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { balayen } from "../../scripts/v10/gardes/gate-sweep.mjs";

const HAUPT = [
  'import { sSet, sGet, seriellesRepository } from "../../lib/storage.js";',
  'import { koordTemoinRepository } from "../koord/repository.js";',
  "let demoStore = [];",
  "let demoPush = new Map();",
  "export function wahl() { return \"kv\"; }",
  "const demo = {",
  "  async ablehnen(who, id) {",
  "    demoStore = demoStore.filter((n) => n.id !== id);",
  "  },",
  "  async pushSichern(sub) {",
  "    demoPush.set(sub.endpoint, sub);",
  "  },",
  "};",
  "const kv = {",
  "  async _setStatus(who, id, patch) {",
  "    await sSet(\"temoin:status\", { [id]: patch });",
  "  },",
  "  async ablehnen(who, id) {",
  "    await this._setStatus(who, id, { a: 1 });",
  "  },",
  "  async pushSichern(sub) {",
  "    return null;",
  "  },",
  "};",
  "const backends = { demo, kv };",
  "const _temoinRoh = {",
  "  async ablehnen(who, id) { return backends[wahl()].ablehnen(who, id); },",
  "  async pushSichern(sub) { return backends[wahl()].pushSichern(sub); },",
  "  async aufgabeSpeichern(a) { return koordTemoinRepository.speichern(a); },",
  "  async fahrerWechseln(id, { fahrerId = null, name = \"\" } = {},",
  "    grund) {",
  "    if (!grund) throw new Error(\"Grund ist Pflicht\");",
  "    await sSet(\"temoin:fahrer\", { id, fahrerId, name });",
  "  },",
  "  async zeileStatus(id) {",
  "    const alle = await this.alleLesen();",
  "    return alle.find((x) => x.id === id) || null;",
  "  },",
  "  async alleLesen() {",
  "    return (await sGet(\"temoin:alle\", null)) || [];",
  "  },",
  "};",
  'export const temoinRepository = seriellesRepository("temoin", _temoinRoh, { nurLesen: ["alleLesen"] });',
].join("\n");

const KOORD = [
  'import { sSet, seriellesRepository } from "../../lib/storage.js";',
  "const _koordRoh = {",
  "  async speichern(a) {",
  "    await sSet(\"temoin:koord\", a);",
  "    return a;",
  "  },",
  "};",
  'export const koordTemoinRepository = seriellesRepository("koord", _koordRoh, { nurLesen: [] });',
].join("\n");

let WURZEL;
let TORE;
const tor = (porte) => TORE.find((t) => t.porte === porte);

beforeAll(() => {
  WURZEL = mkdtempSync(join(tmpdir(), "schreibhuelle-"));
  mkdirSync(join(WURZEL, "modules", "temoin"), { recursive: true });
  mkdirSync(join(WURZEL, "modules", "koord"), { recursive: true });
  writeFileSync(join(WURZEL, "modules", "temoin", "repository.js"), HAUPT);
  writeFileSync(join(WURZEL, "modules", "koord", "repository.js"), KOORD);
  TORE = balayen(WURZEL);
});
afterAll(() => { if (WURZEL) rmSync(WURZEL, { recursive: true, force: true }); });

describe("GATE SWEEP · schreibend se mesure à travers les façades", () => {
  it("backends[…].m → kv.m → this._aide → sSet : la porte ÉCRIT", () => {
    expect(tor("temoinRepository.ablehnen")?.schreibend).toBe(true);
  });

  it("backends[…].m → demo.m → demoPush.set : la porte ÉCRIT (le magasin de démonstration est un magasin)", () => {
    expect(tor("temoinRepository.pushSichern")?.schreibend).toBe(true);
  });

  it("autreRepository.m d'un autre fichier, qui pose sSet : la porte ÉCRIT", () => {
    expect(tor("temoinRepository.aufgabeSpeichern")?.schreibend).toBe(true);
  });

  it("une signature sur deux lignes ne coupe plus le corps : la porte ÉCRIT", () => {
    const t = tor("temoinRepository.fahrerWechseln");
    expect(t?.schreibend).toBe(true);
  });

  it("une vraie lecture, même par un aide du même objet, reste une LECTURE", () => {
    expect(tor("temoinRepository.zeileStatus")?.schreibend).toBe(false);
    expect(tor("temoinRepository.alleLesen")?.schreibend).toBe(false);
  });
});
