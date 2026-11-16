// ============================================================
//  K3-DOMAENEN (29.10.2026) — PAKET E, STANDARD kv = 3.5.5 :
//  ohne read_from["kvs:lohnsaetze"] (und ohne kvs:dossiers / kvs:praesenz)
//  entscheidet der Client für JEDEN Schlüssel genau wie 3.5.5 (de20c45fb),
//  welcher Weg gelesen wird (leseModusFuer, tabellenSchluessel). Die alten
//  Module kommen aus git (de20c45fb), nicht aus einer Abschrift.
//  Mutationsprobe : mit kvs:lohnsaetze = dual|tables weicht der Weg ab
//  (sonst prüfte die Bank nichts).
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

const BASIS = "de20c45fb";
let alt;
beforeAll(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "e-355-"));
  for (const f of ["kvLeseQuellen.js", "kvTabellenLesen.js"]) {
    fs.writeFileSync(path.join(dir, f), execFileSync("git", ["show", `${BASIS}:src/data/${f}`], { encoding: "utf8" }));
  }
  alt = await import(pathToFileURL(path.join(dir, "kvTabellenLesen.js")).href);
});

const modus = (flags) => (d) => flags[d];
// alle bekannten Schlüssel + die drei E-Schlüssel + eine Woche
const SCHLUESSEL = [...new Set([...Object.keys(ECHTZEIT_KARTE), "state:dossiers", "state:lohnsaetze",
  "plan:praesenz:26.10-01.11.2026", ...Object.values(KV_LESE_QUELLEN).map((q) => (q.praefix ? q.schluessel + "x" : q.schluessel))])];
// Schalterstände, die es auf Staging/Prod gibt oder geben kann, OHNE kvs:lohnsaetze
const STAENDE = [
  {},
  { planung: "tables", lohn: "tables", verwaltung: "tables", notifications: "tables" },
  { "kvs:bestaetigungen": "tables", "kvs:zeitbefunde": "dual", "kvs:lohnkonfig": "tables", dateien_file: "dual" },
  { "kvs:dossiers": "kv", "kvs:praesenz": "kv" },
];

describe("K3-DOMAENEN · Paket E — Standard kv = 3.5.5 (Client)", () => {
  it("ohne kvs:lohnsaetze : leseModusFuer gleich 3.5.5 für jeden Schlüssel und jeden Schalterstand", () => {
    let n = 0;
    for (const flags of STAENDE) for (const k of SCHLUESSEL) {
      expect(neu.leseModusFuer(k, modus(flags)), `${k} ${JSON.stringify(flags)}`).toBe(alt.leseModusFuer(k, modus(flags)));
      n += 1;
    }
    expect(n).toBeGreaterThan(400);
  });
  it("ohne kvs:lohnsaetze : tabellenSchluessel (eine Anfrage, welche Schlüssel über die Tür) gleich 3.5.5", () => {
    const listen = [SCHLUESSEL, ["state:lohnsaetze"], ["state:lohnsaetze", "app:stammdaten"], ["state:dossiers", "state:lohnsaetze"],
      ["state:conf2", "state:lohnsaetze"], ["plan:praesenz:26.10-01.11.2026", "state:dossiers"]];
    for (const flags of STAENDE) for (const l of listen) {
      expect(neu.tabellenSchluessel(l, modus(flags)), `${l.join(",")} ${JSON.stringify(flags)}`).toEqual(alt.tabellenSchluessel(l, modus(flags)));
    }
  });
  it("Mutationsprobe : kvs:lohnsaetze = dual|tables öffnet die Tür (3.5.5 nie) — und nur für diesen Schlüssel", () => {
    for (const m of ["dual", "tables"]) {
      const flags = { "kvs:lohnsaetze": m };
      expect(alt.leseModusFuer("state:lohnsaetze", modus(flags))).toBe("kv");
      expect(neu.leseModusFuer("state:lohnsaetze", modus(flags))).toBe(m);
      for (const k of SCHLUESSEL.filter((x) => x !== "state:lohnsaetze")) {
        expect(neu.leseModusFuer(k, modus(flags)), k).toBe(alt.leseModusFuer(k, modus(flags)));
      }
    }
  });
});
