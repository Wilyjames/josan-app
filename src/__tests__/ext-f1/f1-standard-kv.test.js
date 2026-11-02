// ============================================================
//  F1 (29.10.2026, K3-KOLLISION-SPUR) — STANDARD kv : ohne
//  read_from["kvs:monatsabschluss"] entscheidet der Client für JEDEN
//  Schlüssel genau wie die Basis f08d036d0 (ext/domaenen-ef), welcher Weg
//  gelesen wird (leseModusFuer, tabellenSchluessel). Die alten Module kommen
//  aus git, nicht aus einer Abschrift. Mutationsprobe : mit
//  kvs:monatsabschluss = dual|tables weicht genau dieser Schlüssel ab.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import * as neu from "../../data/kvTabellenLesen.js";
import { KV_LESE_QUELLEN } from "../../data/kvLeseQuellen.js";
import { ECHTZEIT_KARTE } from "../../lib/echtzeitKarte.js";

const BASIS = "f08d036d0";
const KEY = "state:monatsabschluss";
let alt;
beforeAll(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "f1-kv-"));
  for (const f of ["kvLeseQuellen.js", "kvTabellenLesen.js"]) {
    fs.writeFileSync(path.join(dir, f), execFileSync("git", ["show", `${BASIS}:src/data/${f}`], { encoding: "utf8" }));
  }
  alt = await import(pathToFileURL(path.join(dir, "kvTabellenLesen.js")).href);
});

const modus = (flags) => (d) => flags[d];
const SCHLUESSEL = [...new Set([...Object.keys(ECHTZEIT_KARTE), KEY,
  ...Object.values(KV_LESE_QUELLEN).map((q) => (q.praefix ? q.schluessel + "x" : q.schluessel))])];
const STAENDE = [
  {},
  { planung: "tables", lohn: "tables", verwaltung: "tables", notifications: "tables" },
  { "kvs:bestaetigungen": "tables", "kvs:zeitbefunde": "dual", "kvs:lohnkonfig": "tables", "kvs:lohnsaetze": "tables" },
  { "kvs:dossiers": "dual", "kvs:praesenz": "tables", "kvs:lohnabschluss": "tables" },
];

describe("F1 · Standard kv = Basis (Client)", () => {
  it("ohne kvs:monatsabschluss : leseModusFuer gleich der Basis, jeder Schlüssel, jeder Schalterstand", () => {
    let n = 0;
    for (const flags of STAENDE) for (const k of SCHLUESSEL) {
      expect(neu.leseModusFuer(k, modus(flags)), `${k} ${JSON.stringify(flags)}`).toBe(alt.leseModusFuer(k, modus(flags)));
      n += 1;
    }
    expect(n).toBeGreaterThan(400);
  });
  it("ohne kvs:monatsabschluss : tabellenSchluessel gleich der Basis", () => {
    const listen = [SCHLUESSEL, [KEY], [KEY, "state:lohnsaetze"], [KEY, "state:zeitbefunde", "app:stammdaten"]];
    for (const flags of STAENDE) for (const l of listen) {
      expect(neu.tabellenSchluessel(l, modus(flags)), `${l.length} ${JSON.stringify(flags)}`).toEqual(alt.tabellenSchluessel(l, modus(flags)));
    }
  });
  it("Mutationsprobe : kvs:monatsabschluss = dual|tables öffnet die Tür (Basis nie) — nur für diesen Schlüssel", () => {
    for (const m of ["dual", "tables"]) {
      const flags = { "kvs:monatsabschluss": m };
      expect(alt.leseModusFuer(KEY, modus(flags))).toBe("kv");
      expect(neu.leseModusFuer(KEY, modus(flags))).toBe(m);
      for (const k of SCHLUESSEL.filter((x) => x !== KEY)) expect(neu.leseModusFuer(k, modus(flags)), k).toBe(alt.leseModusFuer(k, modus(flags)));
    }
  });
});
