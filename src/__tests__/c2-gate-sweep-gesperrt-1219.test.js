// I154l (compte 2, 19.12.2026) — le gate-sweep FIGÉ, sans paie.
// (a) le JSON versionné = la sortie du script, à l'octet (le script tourne dans un processus à part) ;
// (b) aucune entrée ne correspond à la regex de paie ; et sous espion, 0 chemin de paie atteint node:fs ;
// (c) contre-épreuve : une entrée de paie injectée fait rougir la vérification (b), un octet changé fait rougir (a).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const RACINE = join(__dirname, "..", "..");
const SCRIPT = join(RACINE, "scripts", "c2-gate-sweep", "gate-sweep-gesperrt.mjs");
const SPION = join(RACINE, "scripts", "c2-gate-sweep", "paie-spion.mjs");
const ZIEL = join(RACINE, "scripts", "c2-gate-sweep", "gate-sweep.gesperrt.json");
const PAIE = /lohn|paie|lohnsaetze|maLohnSicht|woche\.js|vertretungQuelle|lohnPruefung|AbwesenheitenView/i;

const lauf = spawnSync(process.execPath, ["--import", SPION, SCRIPT, "--stdout"], { cwd: RACINE, encoding: "utf8", maxBuffer: 64 << 20 });
const DATEI = readFileSync(ZIEL, "utf8");

/** (a) Écarts entre deux textes : vide si identiques à l'octet. */
const gleich = (soll, ist) => (soll === ist ? [] : [`diffère (${soll.length} / ${ist.length} octets)`]);
/** (b) Les entrées de paie d'un texte JSON figé. */
const paieEintraege = (text) => JSON.parse(text).tore.filter((t) => PAIE.test(JSON.stringify(t))).map((t) => t.porte);

describe("I154l — gate-sweep figé sans paie", () => {
  it("le script tourne sans erreur, et sous espion 0 chemin de paie atteint node:fs", () => {
    expect(lauf.status, lauf.stderr.slice(-800)).toBe(0);
    expect(lauf.stderr.trim().split("\n").at(-1)).toBe("PAIE-SPION 0 imports 0");
    expect(lauf.stderr).not.toMatch(/PAIE (LUE|IMPORT)/);
  });
  it("(a) le JSON versionné = la sortie du script, à l'octet", () => {
    expect(gleich(DATEI, lauf.stdout)).toEqual([]);
  });
  it("(b) aucune entrée de paie ; la liste n'est pas vide", () => {
    const j = JSON.parse(DATEI);
    expect(j.tore.length).toBe(j.porten);
    expect(j.porten).toBeGreaterThan(500);
    expect(j.paieRefusee).toBeGreaterThan(0);
    expect(paieEintraege(DATEI)).toEqual([]);
  });
  it("(c) contre-épreuve : une entrée de paie injectée rougit (b), un octet changé rougit (a)", () => {
    const j = JSON.parse(DATEI);
    j.tore.push({ porte: "lohnRepository.buchen", repository: "lohnRepository", modul: "lohn", datei: "src/modules/lohn/repository.js", zeile: 1, schreibend: true, kontrollen: {} });
    const injiziert = JSON.stringify(j);
    expect(paieEintraege(injiziert)).toEqual(["lohnRepository.buchen"]);
    for (const p of ["src/lib/woche.js", "src/modules/zeitbefund/maLohnSicht.js", "src/x/AbwesenheitenView.jsx", "src/x/vertretungQuelle.js"]) {
      const k = JSON.parse(DATEI); k.tore[0] = { ...k.tore[0], datei: p };
      expect(paieEintraege(JSON.stringify(k)), p).toHaveLength(1);
    }
    expect(gleich(DATEI, DATEI.replace("\"porten\": ", "\"porten\":  "))).toHaveLength(1);
    expect(gleich(DATEI, injiziert)).toHaveLength(1);
  });
});
