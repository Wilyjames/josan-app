// BOUCHON DU RELECTEUR (jetable) : aucune base. Journalise l'appel ; rend 3 pour la version STUB_FAIL.
import fs from "node:fs";
const [welt, datei, ...rest] = process.argv.slice(2);
fs.appendFileSync(process.env.STUB_LOG, JSON.stringify({ welt, datei: datei.split("/").pop().slice(0, 14), anwenden: rest.includes("--anwenden") }) + "\n");
if (process.env.STUB_FAIL && datei.includes(process.env.STUB_FAIL)) process.exitCode = 3;
