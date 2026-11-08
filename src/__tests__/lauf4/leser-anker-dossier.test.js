// LE DOSSIER DES PREUVES SE RÉÉCRIT DEPUIS LA MARCHE DE LA CHAÎNE (24.10.2026,
//  décision de la coordination). La chaîne n'appelle `leser-anker.mjs` qu'avec
//  `--tabelle` (LANCEMENT-CLOUD-LAUF-4.md, trois appels). Le mode table sortait
//  par `process.exit` AVANT d'atteindre l'écriture de `DATEIEN.preuves`, qui
//  n'existait que sous `--dossier` : les fichiers de preuves restaient gelés
//  au 14-15.10 sans qu'aucun banc ne le dise. Ce banc joue l'outil COMME LA
//  CHAÎNE (`--tabelle`) sur le petit lot `regression` et exige que les deux
//  sorties — table ET preuves — soient réécrites, avec le même code de sortie.
//  `--dossier` seul garde son comportement : preuves écrites, table intouchée.
//  Les artefacts touchés sont RESTAURÉS (git checkout --) après chaque cas.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { relative } from "node:path";
import { spawnSync, execFileSync } from "node:child_process";
import { RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { dateienFuer } from "../../../scripts/v10/lauf4/leser-anker.mjs";

const OUTIL = "scripts/v10/lauf4/leser-anker.mjs";
const LOTS = ["regression"];
const F = dateienFuer(LOTS);
const lire = (p) => JSON.parse(readFileSync(p, "utf8"));
const jouer = (...args) => spawnSync(process.execPath, [OUTIL, "--lots", LOTS.join(","), ...args], { cwd: RACINE, encoding: "utf8" });
const restaurer = () => execFileSync("git", ["checkout", "--", relative(RACINE, F.preuves), relative(RACINE, F.tabelle)], { cwd: RACINE });

describe("leser-anker.mjs — la marche --tabelle réécrit aussi le dossier des preuves", () => {
  afterEach(restaurer);

  it("--tabelle (la marche de la chaîne) écrit la table ET les preuves, code de sortie inchangé", () => {
    const avant = Date.now();
    const r = jouer("--tabelle");
    const fautes = r.stderr.split("\n").filter(Boolean).length;
    expect(r.status, r.stderr).toBe(fautes ? 1 : 0);
    const table = lire(F.tabelle), preuves = lire(F.preuves);
    expect(Date.parse(table.erzeugtAm)).toBeGreaterThanOrEqual(avant - 1000);
    expect(Date.parse(preuves.erzeugtAm), "le dossier des preuves n'a pas été réécrit par --tabelle").toBeGreaterThanOrEqual(avant - 1000);
    expect(preuves.lots).toEqual(LOTS);
    expect(Array.isArray(preuves.dossier)).toBe(true);
    expect(preuves.noms).toBe(preuves.dossier.length);
  }, 60000);

  it("--dossier seul : preuves écrites, table intouchée (comportement inchangé)", () => {
    const tableAvant = statSync(F.tabelle).mtimeMs, texteTable = readFileSync(F.tabelle, "utf8");
    const avant = Date.now();
    const r = jouer("--dossier");
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toMatch(/dossier écrit :/);
    expect(Date.parse(lire(F.preuves).erzeugtAm)).toBeGreaterThanOrEqual(avant - 1000);
    expect(statSync(F.tabelle).mtimeMs).toBe(tableAvant);
    expect(readFileSync(F.tabelle, "utf8")).toBe(texteTable);
  }, 60000);
});
