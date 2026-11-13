// 09.11.2026 · LN-OPTIMIERUNG — die Mutanten : je EINE Konstante umgeschaltet, der Block « P<n> » des Banks muss
// ROT werden (Exit ≠ 0), und er war vorher grün. Nach den Antworten Wilfrids (QCM + Korrektur) : ③ und ④ stehen
// auf false (die App-Regel) — ihr Mutant schaltet sie EIN.
// Aufruf : node scripts/ln-optimierung-mutanten.mjs   (stellt jede Datei in jedem Fall wieder her)
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const OPT = "src/lib/lnOptimierung.js";
const BANK = "src/modules/lohn/__tests__/ln-optimierung-0911.test.js";
const BANK9 = "src/modules/zeitbefund/__tests__/ln-opt-mindest-grund-0911.test.js";
const MUTANTEN = [
  ["P1", OPT, BANK, "export const AZK_STANDARD_VORTRAGEN = true;", "export const AZK_STANDARD_VORTRAGEN = false;"],
  ["P1", OPT, BANK, "export const AZK_MODUS_JE_MA = true;", "export const AZK_MODUS_JE_MA = false;"],
  ["P2", OPT, BANK, "export const MINIJOB_REST_INS_AZK = true;", "export const MINIJOB_REST_INS_AZK = false;"],
  ["P3", OPT, BANK, "export const PAUSE_AUS_SCHICHTMODELL = false;", "export const PAUSE_AUS_SCHICHTMODELL = true;"],
  ["P4", OPT, BANK, "export const NZ_MAX_6H = false;", "export const NZ_MAX_6H = true;"],
  ["P5", OPT, BANK, "export const FZ_GANZE_SCHICHT = true;", "export const FZ_GANZE_SCHICHT = false;"],
  ["P6", OPT, BANK, "export const WERKSTUDENT_OHNE_ZULAGEN = true;", "export const WERKSTUDENT_OHNE_ZULAGEN = false;"],
  ["P7", OPT, BANK, "export const VMA_AUSSENDIENST_EUR = 8;", "export const VMA_AUSSENDIENST_EUR = 0;"],
  ["P8", "src/lib/feiertagListe.js", BANK, "export const FEIERTAG_LISTE_EINSTELLBAR = true;", "export const FEIERTAG_LISTE_EINSTELLBAR = false;"],
  ["P8", "src/lib/feiertagListe.js", BANK, "export const FEIERTAG_START_KALENDER = true;", "export const FEIERTAG_START_KALENDER = false;"],
  ["P9", "src/modules/lohn/mindestGrund.js", BANK9, "export const MINDEST_GRUND_PFLICHT = true;", "export const MINDEST_GRUND_PFLICHT = false;"],
  ["P10", "src/modules/lohn/logic.js", BANK, "export const MINDEST_NUR_BAUSTELLE = true;", "export const MINDEST_NUR_BAUSTELLE = false;"],
  ["P11", OPT, BANK, "export const AUSSENDIENST_MARKIERUNG = true;", "export const AUSSENDIENST_MARKIERUNG = false;"],
];
const lauf = (bank, filter) => spawnSync("node", ["node_modules/vitest/vitest.mjs", "run", bank, "-t", filter], { encoding: "utf8" }).status;
let fehler = 0;
for (const [p, datei, bank, alt, neu] of MUTANTEN) {
  const original = readFileSync(datei, "utf8");
  try {
    if (!original.includes(alt)) { console.log(`${p} : Konstante nicht gefunden — ${alt}`); fehler++; continue; }
    const vor = lauf(bank, `${p} `);
    writeFileSync(datei, original.replace(alt, neu));
    const mutant = lauf(bank, `${p} `);
    writeFileSync(datei, original);
    const getoetet = vor === 0 && mutant !== 0;
    if (!getoetet) fehler++;
    console.log(`${p} ${neu.replace("export const ", "")} : Bank vorher exit=${vor}, Mutant exit=${mutant} → ${getoetet ? "getötet" : "ÜBERLEBT"}`);
  } finally {
    writeFileSync(datei, original);
  }
}
process.exit(fehler ? 1 : 0);
