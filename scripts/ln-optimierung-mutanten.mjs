// 09.11.2026 · LN-OPTIMIERUNG — die Mutanten : je EINE Konstante von src/lib/lnOptimierung.js umgeschaltet,
// der Block « P<n> » des Banks src/modules/lohn/__tests__/ln-optimierung-0911.test.js muss ROT werden (Exit ≠ 0).
// Aufruf : node scripts/ln-optimierung-mutanten.mjs   (stellt die Datei in jedem Fall wieder her)
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const DATEI = "src/lib/lnOptimierung.js";
const BANK = "src/modules/lohn/__tests__/ln-optimierung-0911.test.js";
const MUTANTEN = [
  ["P1", "export const AZK_STANDARD_VORTRAGEN = true;", "export const AZK_STANDARD_VORTRAGEN = false;"],
  ["P2", "export const MINIJOB_REST_INS_AZK = true;", "export const MINIJOB_REST_INS_AZK = false;"],
  ["P3", "export const PAUSE_AUS_SCHICHTMODELL = true;", "export const PAUSE_AUS_SCHICHTMODELL = false;"],
  ["P4", "export const NZ_MAX_6H = true;", "export const NZ_MAX_6H = false;"],
  ["P5", "export const FZ_GANZE_SCHICHT = true;", "export const FZ_GANZE_SCHICHT = false;"],
  ["P6", "export const WERKSTUDENT_OHNE_ZULAGEN = true;", "export const WERKSTUDENT_OHNE_ZULAGEN = false;"],
  ["P7", "export const VMA_AUSSENDIENST_EUR = 25;", "export const VMA_AUSSENDIENST_EUR = 0;"],
];
const original = readFileSync(DATEI, "utf8");
const lauf = (filter) => spawnSync("npx", ["vitest", "run", BANK, "-t", filter], { encoding: "utf8" }).status;
let fehler = 0;
try {
  for (const [p, alt, neu] of MUTANTEN) {
    if (!original.includes(alt)) { console.log(`${p} : Konstante nicht gefunden — ${alt}`); fehler++; continue; }
    const vor = lauf(`${p} `);
    writeFileSync(DATEI, original.replace(alt, neu));
    const mutant = lauf(`${p} `);
    writeFileSync(DATEI, original);
    const getoetet = vor === 0 && mutant !== 0;
    if (!getoetet) fehler++;
    console.log(`${p} ${neu.replace("export const ", "")} : Bank vorher exit=${vor}, Mutant exit=${mutant} → ${getoetet ? "getötet" : "ÜBERLEBT"}`);
  }
} finally {
  writeFileSync(DATEI, original);
}
process.exit(fehler ? 1 : 0);
