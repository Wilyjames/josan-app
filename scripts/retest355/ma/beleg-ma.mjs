// Muss VOR tuer355.mjs geladen werden: Belege der Rolle mitarbeiter unter docs/AUTOPILOT/RETEST355/ma/<ziel> (nur VT2609-Testdaten).
import path from "node:path";
import { fileURLToPath } from "node:url";
process.env.RETEST354_BELEG ||= path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../docs/AUTOPILOT/RETEST355/ma", (process.env.RETEST354_ZIEL || "staging").toLowerCase() === "lokal" ? "lokal" : "staging");
